<div align="center">
  <img src="chrome/icons/icon128.png" width="64" alt="CCFDDL" />

# CCF DDL Tracker

**Version:** `v3.0` · [简体中文](README.zh-CN.md)

[Download v3.0 ZIP](https://github.com/jaychempan/ccf-ddl-tracker/releases/download/v3.0/ccf-ddl-tracker-v3.0.0.zip) · [Release notes](https://github.com/jaychempan/ccf-ddl-tracker/releases/tag/v3.0) · [Website](https://jianchengpan.space/ccf-ddl-tracker/) · [Chrome Web Store](https://chromewebstore.google.com/detail/fnnpcnlkehcbickmdmepjpjimgcleidd)

</div>

**The abstract is in. How long until the full paper is due?** Add a conference in Chrome to track its abstract, paper and rebuttal deadlines on one card. When a deadline passes, the card counts down to the next stage. Add your own draft and review dates to see the whole submission schedule on one calendar.

![The v3.0 Options page with deadline cards and the monthly calendar side by side](website/media/v3/wide-en.png)

*Right-click the extension icon and choose **Options** for this wide view. Screenshots use sample data. Check each conference website for official dates.*

## Install or upgrade

- **First install** — [Download and extract the ZIP](https://github.com/jaychempan/ccf-ddl-tracker/releases/download/v3.0/ccf-ddl-tracker-v3.0.0.zip). Open `chrome://extensions/`, enable **Developer mode**, choose **Load unpacked** and select the folder containing `manifest.json`. In Edge, use `edge://extensions/`. Pin the extension to see the countdown in your toolbar.
- **Already using an unpacked build?** Update the files in the original folder and reload the existing extension to keep local deadlines and preferences. Look for **v3.0** beside the title. If you sync stars, refresh any open CCFDDL tabs.
- **Installed from the Chrome Web Store?** Wait for your existing installation to update after the separate store review. Loading the ZIP creates a second installation with its own local data.

## From choosing a venue to the final draft

<p align="center">
  <img src="website/media/v3/search-en.png" width="32%" alt="Conference search showing star counts, tags and upcoming deadlines" />
  <img src="website/media/v3/stages-en.png" width="32%" alt="Expanded conference card showing stages and calendar export controls" />
  <img src="website/media/v3/manual-en.png" width="32%" alt="Adding a custom group of deadlines and choosing an icon" />
</p>

1. **Find a conference.** Press `/` to search. Browse **Most starred** or **Due soon**, or type an acronym. Expand a result to check the submission rounds, then choose **Add conference** to save its available stages. Save a TBD edition now and the tracker will fill in dates when CCFDDL publishes them. Search and saved cards share your conference tag settings.
2. **Follow each stage.** Click a card to expand it. Use the calendar icon beside a stage to add it to Google Calendar, export it to Apple / iCloud Calendar or download an ICS file. Remove one stage at a time or choose **Remove** at the bottom to delete the entire card.
3. **Plan your own work.** Click **＋** beside search, choose one of eight icons and use **Add another stage** to keep your draft, coauthor feedback and final revision together. Choose **Add stage** to extend that schedule later. Cards with identical titles stay separate.

## Why does the toolbar show 0?

**A white `0` on red means less than 24 hours remain.** The badge on the orange CCFDDL toolbar icon shows whole days until your next confirmed deadline in white digits. It skips past and TBD stages. Open the popup to check the hours and minutes remaining.

| Time remaining | Badge background, list icons, countdowns and calendar dots | Badge example |
| --- | --- | --- |
| Less than 24 hours | Red | 9 hours → `0` |
| At least 24 hours but less than 7 days | Dark yellow | 2 days 6 hours → `2` |
| 7 days or more | Selected accent (classic blue by default) | 12 days → `12` |

Click the time zone in the footer (default `Asia/Shanghai`) and search by city or zone. The list and calendar show your chosen local time while the saved instant stays the same. Filter by **All**, **Next 7 days**, **TBD** or **Past**, or click the calendar icon beside **My deadlines** and select a day. Choose **All dates** to clear the date filter.

In **Settings → Accent**, choose Classic blue, Ocean, Teal, Iris, Berry or Graphite. The color applies immediately and is saved on this device. Each accent works with System, Light and Dark appearance.

Use the top-right controls to switch languages and adjust the date order, 12/24-hour clock and countdown precision. Press `Esc` to close a menu or go back.

## What updates automatically?

Click **Refresh** beside **My deadlines** to check all enabled sources immediately. A brief ✓ confirms success. If a source fails, the tracker shows a notice and keeps its last available data. The refresh button inside search updates only the public catalog and star counts.

| Data | Automatic updates |
| --- | --- |
| Saved conference dates and TBD stages | At most once an hour when opening the popup, plus an independent background check every 6 hours |
| Search catalog and public star counts | Cached separately for 24 hours, then refreshed on the next search. Search works as soon as the catalog loads, even while counts are pending |
| Conference news | Checked while the list is visible, cached for 6 hours on success and retried after 30 minutes on failure |
| Personal website stars (optional) | Every 15 minutes, plus when you open CCFDDL or add or remove a conference in the extension |

**Conference news** appears below search. When several headlines are available, they rotate every 6 seconds. Hover to pause, click the speaker to pause or resume, or use the arrow to advance. With reduced motion enabled, advance manually. Click a linked headline for the source. Turning news off in Settings stops news requests.

## Star sync and privacy

Search and tracking work without signing in. Conference data comes from [CCFDDL](https://github.com/ccfddl/ccf-deadlines). Public star counts are fetched anonymously without your search terms or saved deadlines. Deadlines and preferences live in local browser storage. Manual entries stay out of website sync.

For two-way sync, click the account icon beside **My deadlines**, sign in to [CCFDDL](https://ccfddl.com/) with GitHub and keep the signed-in tab open. The first sync merges both lists. **While connected, removing an edition or its last stage also unstars it on the website.** Turn off **Sync website stars** in Settings to disconnect and keep both lists.

[User guide](https://jianchengpan.space/ccf-ddl-tracker/guide/) · [Privacy](https://jianchengpan.space/ccf-ddl-tracker/privacy/) · [Troubleshooting](chrome/POPUP-TROUBLESHOOTING.md#english) · [Development, testing and packaging](chrome/README.md)

Maintainers can use the [news editor](https://jianchengpan.space/ccf-ddl-tracker/news/), review the output and commit [chrome/news.json](chrome/news.json) to `main` to publish new headlines. [Publishing guide](chrome/README.md#conference-news)

## Changelog

<details open>
  <summary><strong>v3.0</strong> · Submission timelines, calendar filters and color-coded countdowns</summary>

  - Browse by star count or deadline, use the same conference tags in search and saved cards, and refresh public data on demand.
  - Group personal deadlines on a card, filter the list by calendar date and see consistent urgency colors across the toolbar, countdowns and calendar.
  - Switch time zones from the footer and browse conference news below search.
  - Pick one of six accent colors for light or dark mode. Manual refresh identifies failed sources and reports pending personal sync separately.

  [Full release notes](releases/v3.0.0.md)
</details>

<details>
  <summary><strong>v2.8</strong> - Track conferences with TBD deadlines</summary>

  - Search for and save `TBD` editions for the current year and later, or import them through optional website star sync.
  - Pending stages have no countdown, badge or calendar export. When CCFDDL publishes dates, the saved card picks up new stages for the same edition. Refresh keeps known dates if the feed reverts to `TBD` and skips stages you removed.
  - The date picker for manual deadlines follows the extension language and your preferred date order.
</details>

<details>
  <summary><strong>v2.7</strong> - Official deadline refresh for saved cards</summary>

  - Saved cards now refresh deadline dates and time zones from the official CCFDDL catalog when the popup opens, on Refresh, and every six hours in the background. No login or website tab is required.
  - Legacy imports and ICS entries acquire edition/stage IDs when they uniquely match the catalog. Ambiguous or unavailable dates retain their saved values.
  - Offline requests keep saved data. Concurrent additions and removals survive refresh; deleted stages are not restored. Re-adding a linked conference updates its saved dates.
  - Kept deadline sync silent, refreshed recommendation caching, and regression coverage for rescheduling, time zones, legacy migration, offline recovery and real Chrome behavior.
</details>

<details>
  <summary><strong>v2.6</strong> - Website-star sync, compact conference cards, and save recovery</summary>

  - Added opt-in CCFDDL conference-star sync through the website’s GitHub login. Connect from the small account icon beside My DDLs; subsequent sync is automatic and the existing refresh button also refreshes stars.
  - Merged deadlines by conference edition into compact cards. Show the next deadline first, expand stages and rounds, and add all available dates from one import result.
  - Added calendar and removal actions per stage, plus whole-conference removal. With sync enabled, removing the final saved stage or the whole conference also removes its website star.
  - Preserved source time zones and stage metadata when parsing conference editions, including fields declared after the timeline.
  - Serialized local writes and sync commits, retained offline changes, guarded account switches and stale responses, and kept manual deadlines local. No GitHub token entry or additional extension permissions are required.
  - Fixed save and background-connection errors being reported as local-read failures. Added extension reload for an unavailable background and list refresh before retrying an uncertain save.
  - Updated the bilingual website, guides, privacy policy and release preview. Expanded popup and sync regression coverage, including browser checks for upgrade recovery and retained data.
</details>

<details>
  <summary><strong>v2.5</strong> - Badge scheduling, smaller first view, and conference search recovery</summary>

  - Replaced one-minute badge polling with one-shot updates at day-count changes or deadline expiration, while deadline edits update immediately
  - Added alarm recovery, a 3-second background-read timeout, 5-minute failure retries, and protection against stale asynchronous updates
  - Preserved the original toolbar clock assets and drawing style
  - Deferred the theme script and removed synchronous Web Storage caching; saved themes load asynchronously using system colors while pending
  - Loaded YAML/ICS parsers on demand and resized the popup header image for its 28-pixel display, reducing first-view files by about 46% (203 KB to 109 KB)
  - Fixed conference imports to use direct HTTPS, recover from either calendar feed, and time out stalled requests and response bodies after 10 seconds
  - Skipped periodic local reads in hidden pages and expanded startup diagnostics; long-running browser popup failures still need validation
  - Expanded regression coverage to 26 popup, 24 background, and 4 theme scenarios, plus release consistency checks
</details>

<details>
  <summary><strong>v2.4</strong> - Appearance settings, faster startup, and popup troubleshooting</summary>

  - Added System (default), Light, and Dark appearance settings with local persistence
  - Applied dark colors to cards, forms, settings, search results, and calendar menus
  - Deferred full time-zone validation and settings options, reused date formatters, and combined preferences/deadlines into one startup read
  - Added a 3-second local-read timeout with error feedback and retry; malformed saved data is never automatically cleared
  - Documented the Chrome popup delay issue and a temporary browser launch option; this is not an extension-side fix
  - Added a regular-tab fallback via extension Options and Edge-specific troubleshooting steps
  - Updated Chrome/macOS recovery guidance to prioritize the official browser fix and recorded local update verification
  - Added 11 dependency-free popup regression tests and initialization timing marks for troubleshooting
  - Synced v2.4 copy across the website and bilingual docs, with release-version, translation, and local-link checks
</details>

<details>
  <summary><strong>v2.3</strong> - Manual links, remembered input, and footer shortcuts</summary>

  - Added optional card links when manually creating deadlines
  - Remembered the last opened add/import panel and unfinished add-form draft between popup opens
  - Changed the default countdown display to include hours and minutes
  - Refined footer shortcuts for GitHub, the extension home, and CCFDDL
  - Added CCF category and ranking metadata to imported conference browsing
  - Added optional settings to choose which conference metadata appears on saved cards
  - Included the selected conference metadata in Google Calendar and ICS exports
</details>

<details>
  <summary><strong>v2.2</strong> - Right-click calendar actions</summary>

  - Added a right-click context menu for deadline cards in the popup
  - Added direct export to Google Calendar from saved or imported deadline items
  - Added Apple / iCloud compatible `.ics` export and a generic ICS download action
  - Fixed list deletion so removing an item still targets the correct deadline after sorting
</details>

<details>
  <summary><strong>v2.1</strong> - Time zone switching and import time handling</summary>

  - Added a popup time zone selector with `Asia/Shanghai` as the default display zone
  - Manual deadlines are now saved using the currently selected time zone instead of the browser's local zone
  - Imported CCFDDL deadlines continue to respect their source time zone metadata when displayed
  - Improved ICS fallback parsing so `TZID` based timestamps are handled correctly when GitHub-hosted YAML is unavailable
</details>

<details>
  <summary><strong>v2.0</strong> - UI overhaul, import improvements, settings, and versioning</summary>

  - Reworked the popup into a denser layout with two entry cards and a bottom utility bar
  - Kept the import panel visible by default while moving recommendations into a floating search picker
  - Imported conferences now keep homepage links and added cards can open the official conference site
  - Added display settings for `24-hour / 12-hour` time and `year-month-day / month-day-year` date order
  - Added a `v2.0` version label in the popup header and bumped the extension version
</details>

<details>
  <summary><strong>v1.0.1</strong> - Refresh and day-count fixes</summary>

  - Fixed automatic date refresh issues
  - Added a manual refresh button
  - Corrected same-day deadlines to display `0 days`
</details>

---

## License

MIT License
