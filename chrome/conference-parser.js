// Loaded only when conference recommendations are requested. Shared URL and
// timezone helpers remain in popup.js for saved deadlines and manual entry.

function normalizeIcsTimeZoneHint(timeZoneHint) {
  return (timeZoneHint || "").trim().replace(/^"(.*)"$/, "$1");
}

function parseFixedOffsetTimeZone(timeZoneHint) {
  const normalized = normalizeIcsTimeZoneHint(timeZoneHint);
  if (!normalized) return "";
  if (normalized.toUpperCase() === "UTC" || normalized === "Z") return "Z";

  const utcOffsetMatch = normalized.match(/^UTC([+-])(\d{1,2})(?::?(\d{2}))?$/i);
  if (utcOffsetMatch) {
    const [, sign, hourDigits, minuteDigits = "00"] = utcOffsetMatch;
    return `${sign}${hourDigits.padStart(2, "0")}:${minuteDigits}`;
  }

  const offsetMatch = normalized.match(/^([+-])(\d{2}):?(\d{2})$/);
  if (offsetMatch) {
    const [, sign, hourDigits, minuteDigits] = offsetMatch;
    return `${sign}${hourDigits}:${minuteDigits}`;
  }

  return "";
}

function parseIcsProperty(rawKey) {
  const [name, ...parameterEntries] = rawKey.split(";");
  const parameters = {};

  parameterEntries.forEach((entry) => {
    const [parameterName, ...parameterValueParts] = entry.split("=");
    if (!parameterName || parameterValueParts.length === 0) return;
    parameters[parameterName.toUpperCase()] = normalizeIcsTimeZoneHint(
      parameterValueParts.join("=")
    );
  });

  return { name, parameters };
}

function splitIcsLine(line) {
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === ":" && !inQuotes) {
      return [line.slice(0, index), line.slice(index + 1)];
    }
  }

  return [line, ""];
}

function parseIcsDate(value, timeZoneHint = "") {
  if (!value) return null;
  const sanitized = value.trim();
  const dateTimeMatch =
    sanitized.match(
      /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z|[+-]\d{4})?$/
    );
  if (dateTimeMatch) {
    const [, year, month, day, hour, minute, second, tz] = dateTimeMatch;
    const embeddedOffset = tz && tz !== "Z" ? `${tz.slice(0, 3)}:${tz.slice(3)}` : "";
    const fixedOffset = parseFixedOffsetTimeZone(timeZoneHint);
    const suffix = tz === "Z" ? "Z" : embeddedOffset || fixedOffset;
    if (suffix) {
      const iso = `${year}-${month}-${day}T${hour}:${minute}:${second}${suffix}`;
      const date = new Date(iso);
      return Number.isNaN(date.getTime()) ? null : date;
    }

    const normalizedTimeZone = normalizeIcsTimeZoneHint(timeZoneHint);
    if (normalizedTimeZone) {
      const iso = buildIsoFromTimeZoneParts(
        {
          year: Number(year),
          month: Number(month),
          day: Number(day),
          hour: Number(hour),
          minute: Number(minute),
          second: Number(second),
        },
        normalizedTimeZone
      );
      if (iso) {
        const date = new Date(iso);
        return Number.isNaN(date.getTime()) ? null : date;
      }
    }

    const localDate = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}`);
    return Number.isNaN(localDate.getTime()) ? null : localDate;
  }

  const dateOnlyMatch = sanitized.match(/^(\d{4})(\d{2})(\d{2})$/);
  if (dateOnlyMatch) {
    const [, year, month, day] = dateOnlyMatch;
    const date = new Date(`${year}-${month}-${day}T23:59:59`);
    return Number.isNaN(date.getTime()) ? null : date;
  }

  const parsed = new Date(sanitized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function parseIcs(text) {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const unfolded = [];
  lines.forEach((line) => {
    if (line.startsWith(" ") || line.startsWith("\t")) {
      const previous = unfolded.pop() ?? "";
      unfolded.push(previous + line.trim());
    } else {
      unfolded.push(line);
    }
  });

  const events = [];
  let current = null;
  unfolded.forEach((line) => {
    if (line === "BEGIN:VEVENT") {
      current = {};
      return;
    }
    if (line === "END:VEVENT") {
      if (current) events.push(current);
      current = null;
      return;
    }
    if (!current) return;

    const [rawKey, value] = splitIcsLine(line);
    const { name: key, parameters } = parseIcsProperty(rawKey);
    if (key === "SUMMARY") current.summary = value;
    if (key === "DTSTART") {
      current.start = value;
      current.startTimeZone = parameters.TZID || "";
    }
    if (key === "URL") current.url = value;
  });

  return events
    .map((event) => {
      const date = parseIcsDate(event.start, event.startTimeZone);
      if (!event.summary || !date) return null;
      return {
        source: "ccfddl",
        title: event.summary,
        datetime: date.toISOString(),
        url: event.url || "",
      };
    })
    .filter(Boolean);
}

function parseDeadlineWithTimezone(deadline, timezone) {
  const match = deadline?.match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (!match) return null;
  const [, year, month, day, hour, minute, second = "00"] = match;
  const zone = timezone?.trim().toUpperCase() === "AOE" ? "UTC-12" : timezone || "UTC";
  const offset = parseFixedOffsetTimeZone(zone);
  if (!offset) return null;
  const value = new Date(`${year}-${month}-${day}T${hour}:${minute}:${second}${offset}`);
  return Number.isFinite(value.getTime()) ? value.toISOString() : null;
}

function isConferenceId(id) {
  return typeof id === "string" && /^[A-Za-z0-9][A-Za-z0-9._&+'-]{0,99}$/.test(id);
}

// The catalog retains TBDs from past editions. Use a recognizable conference
// end date only to exclude finished events, never as a submission deadline.
function canTrackTbd(edition, now) {
  if (!isConferenceId(edition.id) || !/^\d{4}$/.test(edition.year) || Number(edition.year) < new Date(now).getUTCFullYear()) return false;
  const range = edition.date?.match(/^([a-z]+) \d{1,2}\s*[-–]\s*(?:([a-z]+) )?(\d{1,2}), (\d{4})$/i);
  if (!range) return true;
  const end = Date.parse([range[2] || range[1], range[3], range[4], "23:59:59 GMT-1200"].join(" "));
  return !Number.isFinite(end) || end >= now;
}

// Parse the generated allconf.yml subset by collecting an entire edition first.
// Its timezone/place usually follow timeline entries; emitting on each line would
// apply the previous edition's timezone. Star keys are edition IDs, not series keys.
function parseAllConfYaml(text) {
  const conferences = [];
  const stages = ["abstract_deadline", "deadline", "rebuttal_deadline", "decision_deadline"];
  const now = Date.now();
  let conference, edition, round;
  const scalar = (value) => value.trim().replace(/^['"]|['"]$/g, "");
  for (const line of text.split(/\r?\n/)) {
    const match = line.trim().match(/^(?:-\s+)?([a-z_]+):\s*(.*)$/);
    if (!match) continue;
    const [, key, raw] = match;
    const value = scalar(raw);
    if (key === "title") {
      conference = { title: value, rank: {}, editions: [] };
      conferences.push(conference);
      edition = round = null;
    } else if (!conference) continue;
    else if (key === "year") {
      edition = { year: value, rounds: [] };
      conference.editions.push(edition);
      round = null;
    } else if (["description", "sub"].includes(key)) conference[key] = value;
    else if (["ccf", "core", "thcpl"].includes(key)) conference.rank[key] = value;
    else if (edition && ["id", "link", "timezone", "place", "date"].includes(key)) edition[key] = value;
    else if (edition && stages.includes(key)) {
      if (line.trim().startsWith("- ") || !round) {
        round = {};
        edition.rounds.push(round);
      }
      round[key] = value;
      if (/^TBD$/i.test(value)) edition.hasTbd = true;
    } else if (round && key === "comment") round.comment = value;
  }
  const items = [];
  for (const conf of conferences) for (const ed of conf.editions) {
    // Keep following this edition after its first date is published. Other
    // rounds or stages may be announced in a later catalog revision.
    const followEdition = ed.hasTbd && canTrackTbd(ed, now);
    for (const [roundIndex, entry] of ed.rounds.entries()) {
      for (const stage of stages) {
        const pending = followEdition && /^TBD$/i.test(entry[stage]);
        const datetime = pending ? "TBD" : parseDeadlineWithTimezone(entry[stage], ed.timezone);
        if (!datetime) continue;
        const suffix = [entry.comment, stage === "deadline" ? "" : stage.replace("_deadline", "")].filter(Boolean).join(" · ");
        let url = "";
        try { const parsed = new URL(ed.link); if (["http:", "https:"].includes(parsed.protocol)) url = parsed.href; } catch {}
        items.push({
          source: "ccfddl",
          title: `${conf.title} ${ed.year}${suffix ? ` (${suffix})` : ""}`,
          datetime, url, description: conf.description || "", sub: conf.sub || "",
          rank: conf.rank, place: ed.place || "",
          ...(followEdition ? { followEdition: true } : {}),
          ...(ed.id ? {
            conferenceId: ed.id, conferenceDeadlineId: `${ed.id}:${roundIndex}:${stage}`,
            conferenceTitle: `${conf.title} ${ed.year}`, deadlineStage: stage,
            deadlineRound: roundIndex, deadlineRoundLabel: entry.comment || "",
          } : {}),
        });
      }
    }
  }
  return items;
}

// Dates are values, never matching keys: an extension of a deadline must still
// resolve to the same edition/stage. Legacy imports need a unique title AND URL.
function reconcileConferenceDeadlines(saved, catalog) {
  const normalize = (value) => typeof value === "string" ? value.replace(/\s+/g, " ").trim().toLowerCase() : "";
  const withoutYear = (value) => normalize(normalize(value).replace(/\b(?:19|20|21)\d{2}\b/g, ""));
  const urlKey = (value) => {
    try { const url = new URL(value); return `${url.hostname}${url.pathname.replace(/\/$/, "")}${url.search}`; }
    catch { return ""; }
  };
  let updated = 0, unmatched = 0;
  const deadlines = saved.map((item) => {
    if (item.source === "manual") return item;
    let matches;
    if (item.conferenceDeadlineId) {
      matches = catalog.filter((entry) => entry.conferenceDeadlineId === item.conferenceDeadlineId);
    } else if (item.conferenceId) {
      matches = catalog.filter((entry) => entry.conferenceId === item.conferenceId && normalize(entry.title) === normalize(item.title));
    } else {
      const url = urlKey(item.url);
      if (!url || typeof item.title !== "string") {
        if (item.source === "ccfddl") unmatched++;
        return item;
      }
      const hasYear = /\b(?:19|20|21)\d{2}\b/.test(item.title);
      matches = catalog.filter((entry) => urlKey(entry.url) === url &&
        (hasYear ? normalize(entry.title) === normalize(item.title) : withoutYear(entry.title) === normalize(item.title)));
      if (!matches.length) {
        // Older parsers used just "(abstract)" and omitted round comments.
        // A bare stage can be recovered only if it is unique in that edition.
        const parts = item.title.match(/^(.*?)(?:\s+\((abstract|rebuttal|decision)\))?$/i);
        const stage = parts[2] ? `${parts[2].toLowerCase()}_deadline` : "deadline";
        matches = catalog.filter((entry) => urlKey(entry.url) === url && entry.deadlineStage === stage &&
          (hasYear ? normalize(entry.conferenceTitle) : withoutYear(entry.conferenceTitle)) === normalize(parts[1]));
      }
      // Without a year in old ICS titles, a reused series URL cannot identify
      // an edition. Never pick the nearest date or silently switch years.
    }
    if (matches.length !== 1) { unmatched++; return item; }
    const latest = matches[0];
    // A missing or provisional source value must never erase a known date.
    const stillPending = item.datetime === "TBD" && latest.datetime === "TBD";
    if (!latest.conferenceDeadlineId || (!stillPending && !Number.isFinite(Date.parse(latest.datetime)))) {
      unmatched++;
      return item;
    }
    const merged = { ...item, ...latest };
    if (JSON.stringify(merged) !== JSON.stringify(item)) updated++;
    return merged;
  });
  return { deadlines, updated, unmatched };
}

globalThis.CcfddlConferenceParser = { isConferenceId, parseAllConfYaml, reconcileConferenceDeadlines };
