// Original 24 × 24 drawings. Both the list and the manual picker inherit
// their ink and translucent fills from the surrounding text color.
const deadlineIconArt = new Map([
  // Conference milestones and time states
  ["urgent", `
    <path class="ink" d="M2.3 8.3a4.65 4.65 0 0 1 7-6L2.3 8.3Zm19.4 0a4.65 4.65 0 0 0-7-6l7 6Z"/>
    <path d="m6.7 19.2-1.5 2.3m12.1-2.3 1.5 2.3"/>
    <circle class="tone" cx="12" cy="12.8" r="8.1"/>
    <path d="M12 8.3v4.5l3.1 1.9" stroke-width="1.9"/>
    <circle class="ink" cx="12" cy="12.8" r="1.25"/>`],
  ["abstract_deadline", `
    <path class="tone" d="M7 5.5 3.6 6a1.8 1.8 0 0 0-1.5 2l1.6 12a1.8 1.8 0 0 0 2 1.6l11-1.4 1.2-2"/>
    <rect class="sheet" x="7" y="2.5" width="14" height="16" rx="2.3"/>
    <path class="ink" d="M10.3 5.7h7.4v3.6h-7.4z"/>
    <path d="M10.5 12.1h7m-7 3.2h4.1"/>`],
  ["deadline", `
    <path class="ink" d="M7.7 13.5v6.7q0 1.3 1 .4l4.1-3.5Z"/>
    <path d="M8.5 13.6 2 10.1l19.7-7.4"/>
    <path class="tone" d="M8.5 13.6 21.7 2.7l-5.6 18.6Z"/>`],
  ["rebuttal_deadline", `
    <path class="tone" d="M8.6 3.3h6.8a6.7 6.7 0 0 1 6.7 6.7v1.8a6.7 6.7 0 0 1-6.7 6.7h-4.9l-5.9 3 .8-4.1a6.7 6.7 0 0 1-3.5-5.9V10a6.7 6.7 0 0 1 6.7-6.7Z"/>
    <path class="ink" d="M6.3 10.5 12 6v3c3.6.1 5.5 1.9 5.8 6-1.5-2.2-3.4-3-5.8-2.9v2.8Z"/>`],
  ["decision_deadline", `
    <path d="M2.3 9.5 5.4 7m13.2 0 3.1 2.5M5.4 11.6V4.5A1.7 1.7 0 0 1 7.1 2.8h9.8a1.7 1.7 0 0 1 1.7 1.7v7.1"/>
    <path class="tone" d="m2.3 9.5 8.7 5.8q1 .7 2 0l8.7-5.8v9.2a2.2 2.2 0 0 1-2.2 2.2h-15a2.2 2.2 0 0 1-2.2-2.2Z"/>
    <path class="ink" d="M12 5.1c.6 2.3 1.3 3 3.5 3.6-2.2.6-2.9 1.3-3.5 3.6-.6-2.3-1.3-3-3.5-3.6 2.2-.6 2.9-1.3 3.5-3.6Z"/>`],
  ["pending", `
    <path class="tone" d="M3 9.1V7a2.7 2.7 0 0 1 2.7-2.7h12.6A2.7 2.7 0 0 1 21 7v2.1Z"/>
    <path d="M3 9.1v9.2A2.7 2.7 0 0 0 5.7 21h12.6a2.7 2.7 0 0 0 2.7-2.7V9.1M7.9 2.2v4.2m8.2-4.2v4.2"/>
    <path stroke-width="2.7" d="M7.6 15h.05m4.35 0h.05m4.35 0h.05"/>`],
  ["past", `
    <circle class="tone" cx="12" cy="12" r="9.3"/>
    <path stroke-width="2.2" d="m7.2 12.2 3.2 3.2 6.5-7"/>`],

  // Manual entries. Keys are saved in local storage.
  ["manual", `
    <path class="tone" d="M5 5.1a2.6 2.6 0 0 1 2.6-2.6h8.8A2.6 2.6 0 0 1 19 5.1v16.4l-7-4.6-7 4.6Z"/>
    <path class="ink" d="M12 5.3c.8 2.9 1.7 3.9 4.4 4.6-2.7.7-3.6 1.7-4.4 4.6-.8-2.9-1.7-3.9-4.4-4.6 2.7-.7 3.6-1.7 4.4-4.6Z"/>`],
  ["paper", `
    <path d="M4.1 4.9a2.4 2.4 0 0 1 2.4-2.4h7.2l6.2 6.2v10.4a2.4 2.4 0 0 1-2.4 2.4h-11a2.4 2.4 0 0 1-2.4-2.4Z"/>
    <path class="tone" d="M13.7 2.5v4.6a1.6 1.6 0 0 0 1.6 1.6h4.6Z"/>
    <path stroke-width="2.4" d="M8 7.4h2"/>
    <path d="M8 12.7h8m-8 4h5"/>`],
  ["book", `
    <path class="tone" d="M12 6.2C9 4.1 5.4 3.7 1.9 4.6V19c3.7-.9 7.1-.4 10.1 1.5Z"/>
    <path d="M12 6.2c3-2.1 6.6-2.5 10.1-1.6V19c-3.7-.9-7.1-.4-10.1 1.5"/>
    <path class="ink" d="M15.3 5.2 19 4.5V13l-1.9-1.5-1.8 2.1Z"/>`],
  ["study", `
    <path d="M5.6 11.2v5.6q6.4 5.2 12.8 0v-5.6"/>
    <path class="tone" d="m1.5 9 10.5-5 10.5 5L12 14Z"/>
    <path d="m12.1 8.5 9.4 1v6.2"/>
    <path class="ink" d="M20.1 15.8a1.4 1.4 0 0 1 2.8 0l.2 2.8h-3.2Z"/>`],
  ["work", `
    <rect x="2.1" y="6.6" width="19.8" height="13.9" rx="2.8"/>
    <path d="M8.2 6.5V5A1.9 1.9 0 0 1 10.1 3h3.8a1.9 1.9 0 0 1 1.9 2v1.5"/>
    <path class="tone" d="M2.1 10.8q9.9 5.3 19.8 0V9.4a2.8 2.8 0 0 0-2.8-2.8H4.9a2.8 2.8 0 0 0-2.8 2.8Z"/>
    <rect class="ink" x="10.2" y="11.7" width="3.6" height="4.6" rx="1"/>`],
  ["code", `
    <path d="m6.9 6.9-5 5.1 5 5.1m10.2-10.2 5 5.1-5 5.1" stroke-width="2.3"/>
    <path d="m14.1 3.9-4.2 16.2" stroke-width="2.6"/>`],
  ["meeting", `
    <path class="ink" d="M9.4 1.3h5.2a2.2 2.2 0 0 1 0 4.4h-1.1l-3 2.3V5.7H9.4a2.2 2.2 0 0 1 0-4.4Z"/>
    <circle class="tone" cx="6.8" cy="10.9" r="3"/>
    <circle cx="17.3" cy="11.3" r="2.7"/>
    <path d="M11.8 17.9a6 6 0 0 1 10.6 3.1H13"/>
    <path class="tone" d="M1.5 21c.1-6.9 11.3-6.9 11.5 0Z"/>`],
  ["flag", `
    <path class="tone" d="M5.1 3.5c6-4.1 9.4 4.1 15.2 0v10.7c-5.8 4.1-9.2-4.1-15.2 0Z"/>
    <path stroke-width="1.9" d="M5.1 3.5v17.7"/>
    <path class="ink" d="M5.7 4c2.6-1.7 4.9-.9 7 .1v5.3c-2.2-1.1-4.5-1.8-7-.1Zm7 5.4c2.3 1.1 4.4 1.9 7 .3v4.1c-2.6 1.7-4.7.9-7-.2Z"/>`],
]);

function deadlineIconSvg(name) {
  const art = deadlineIconArt.get(name) || deadlineIconArt.get("deadline");
  return `<svg class="deadline-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${art}</svg>`;
}
