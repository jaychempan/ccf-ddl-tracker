const translations = {
    "en": {
        "common": {
            "brand.ariaLabel": "CCF DDL Tracker home",
            "nav.getIt": "Installation",
            "nav.guide": "Guide",
            "nav.faq": "FAQ",
            "nav.changelog": "Changelog",
            "nav.citationTracker": "Citation Tracker",
            "menu.ariaLabel": "Navigation menu",
            "langToggle.ariaLabel": "Switch to Chinese",
            "footer.privacy": "Privacy Policy",
            "nav.main": "Main navigation",
            "footer.issues": "Report an issue",
            "footer.source": "Conference data",
            "common.download": "Download v3.0",
            "common.install": "Install or upgrade",
            "common.release": "Release notes",
            "common.preview": "View screenshot",
            "common.skip": "Skip to content"
        },
        "pages": {
            "home": {
                "meta.title": "CCF DDL Tracker v3.0 · Conference deadlines for Chrome",
                "meta.description": "Track every conference deadline in Chrome. Import CCFDDL dates, follow each submission stage, and see days left on your toolbar. Download CCF DDL Tracker v3.0.",
                "home.release": "New in v3.0",
                "home.title": "When’s your<br>next deadline?",
                "home.intro": "See the days left on your Chrome toolbar. Import a conference from CCFDDL to track each deadline from abstract to rebuttal.",
                "home.list.alt": "The v3.0 popup shows under a day left for ICML, a custom paper draft and later deadlines.",
                "home.badge.title": "Toolbar badge · full days remaining",
                "home.badge.blue": "7+ days",
                "home.badge.yellow": "1–6 days",
                "home.badge.red": "Under 24 hours",
                "home.demo.title": "From search to submission",
                "home.demo.label": "Explore v3.0",
                "home.demo.caption": "Screenshots use sample data. Confirm dates on the conference website before submitting.",
                "home.wide.title": "Plan a month of submissions",
                "home.wide.body": "Right-click the toolbar icon and choose Options. Select a day on the calendar to see its deadlines alongside your list, in your chosen time zone.",
                "home.wide.alt": "The full tab places a deadline list next to a monthly calendar with color-coded dates.",
                "home.end.title": "What’s your next submission?",
                "home.end.body": "Start locally without an account. Connect CCFDDL if you want to sync your starred conferences.",
                "home.search.tab": "Search",
                "home.search.title": "Pick a conference",
                "home.search.body": "Press / to search by name, or browse by star count or the nearest deadline. Keep the tags you care about visible in Settings.",
                "home.search.note": "Add an edition even if the date is still TBD. When CCFDDL publishes it, the next refresh fills it in.",
                "home.search.alt": "Search results with public star counts and deadlines.",
                "home.stages.tab": "Stages",
                "home.stages.title": "One conference, one card",
                "home.stages.body": "Open a card to see the submission rounds and stages for that edition. The next active deadline drives the countdown.",
                "home.stages.note": "Use the calendar icon next to a stage to add it to Google Calendar, open it in Apple Calendar or download an ICS file.",
                "home.stages.alt": "Expanded conference card with a timeline of individual stages.",
                "home.manual.tab": "Custom dates",
                "home.manual.title": "Set your own milestones",
                "home.manual.body": "Click + to add a draft, a lab review and a final revision under one title. Pick one of eight icons and add a shared link to the manuscript.",
                "home.manual.note": "Add or remove individual dates as plans change. Your custom deadlines stay in this browser, even if you sync conference stars.",
                "home.manual.alt": "Custom deadline form with a choice of icons and multiple stages.",
                "home.calendar.tab": "Calendar",
                "home.calendar.title": "See which days are busy",
                "home.calendar.body": "Open the calendar in the popup and select a date to filter your list. Each dot shows the urgency of the next deadline on that day.",
                "home.calendar.note": "Just like the toolbar badge, blue means at least a week, yellow means one to six full days, and red means under 24 hours.",
                "home.calendar.alt": "Popup calendar with blue, yellow and red deadline indicators.",
                "home.timezone.tab": "Time zones",
                "home.timezone.title": "Check a coauthor’s local time",
                "home.timezone.body": "Click the time zone at the bottom of the popup. Search by city or time zone and switch the whole list in one step.",
                "home.timezone.note": "The default is Shanghai. Your choice is saved for your next visit. Switch between Chinese and English in the top right.",
                "home.timezone.alt": "City and time zone selector in the popup.",
                "home.dark.tab": "News & theme",
                "home.dark.title": "Catch conference updates",
                "home.dark.body": "Important conference headlines rotate every six seconds. Hover to pause, click the speaker to stop or resume, or follow a headline to its source.",
                "home.dark.note": "Hide the news row in Settings when you want to focus. Choose light mode, dark mode or your system theme.",
                "home.dark.alt": "Dark theme with a conference news strip above the deadline list."
            },
            "getIt": {
                "meta.title": "Install or upgrade · CCF DDL Tracker v3.0",
                "meta.description": "Get CCF DDL Tracker v3.0 from GitHub. Install the Chrome extension or upgrade an unpacked copy while retaining your local deadlines.",
                "getIt.title": "Install or upgrade",
                "getIt.release.body": "Get v3.0 as a ZIP from GitHub Releases. Chrome Web Store updates are reviewed separately, so the store may show an earlier version.",
                "getIt.upgrade.title": "Already using the extension?",
                "getIt.upgrade.body": "<strong>Do not uninstall your current extension.</strong> Uninstalling can erase local deadlines and settings. An unpacked copy uses separate storage from the store version.",
                "getIt.upgrade.store": "<strong>Chrome Web Store.</strong> Wait for the store update to keep your data in the same installation.",
                "getIt.upgrade.unpacked": "<strong>Unpacked installation.</strong> Extract the ZIP and copy its contents into the existing extension folder, replacing old files in place. In <code>chrome://extensions/</code>, click Reload on the existing CCF DDL Tracker entry.",
                "getIt.upgrade.check": "Open the popup and look for v3.0 next to the title. Refresh any open ccfddl.com tabs before syncing stars.",
                "getIt.unpack.title": "First time installing from GitHub?",
                "getIt.unpack.step1": "Download <code>ccf-ddl-tracker-v3.0.0.zip</code> and extract it to a folder you can keep in place.",
                "getIt.unpack.step2": "Open <code>chrome://extensions/</code> in Chrome and enable <strong>Developer mode</strong>. In Edge, go to <code>edge://extensions/</code>.",
                "getIt.unpack.step3": "Click <strong>Load unpacked</strong>. Choose the extracted folder containing <code>manifest.json</code>. For a source checkout, choose its <code>chrome/</code> folder.",
                "getIt.unpack.step4": "Pin the extension to your toolbar. Open the popup and press / to find your first conference.",
                "getIt.links.chromeWebStore": "Chrome Web Store",
                "getIt.links.releases": "View v3.0 on GitHub"
            },
            "guide": {
                "guide.cards.title": "One Card per Conference Edition",
                "guide.cards.body": "A conference card counts down to the next stage. Expand it to see all stages and submission rounds. Removing a stage hides it locally. Choose Remove at the bottom to delete all saved stages for the edition.",
                "guide.sync.title": "Connect Your CCFDDL Stars",
                "guide.sync.step1": "Click the account icon beside My deadlines. If a signed-in ccfddl.com tab is already open, the extension connects directly. Otherwise, sign in with GitHub on the site that opens.",
                "guide.sync.step2": "Keep that website tab open. The first sync merges your stars and imports upcoming stages, including those marked TBD. Stars sync every 15 minutes. Opening the tracker triggers a sync only if the interval has elapsed. Opening the CCFDDL website or adding or removing a conference in the tracker triggers an immediate sync.",
                "guide.sync.step3": "Once connected, click the account icon to sync personal stars alone or hover to see status. Uncheck Sync website stars in Settings to disconnect. Refresh the website to see extension changes.",
                "guide.sync.removal": "With sync enabled, removing a conference or its last saved stage removes its website star. Website unstars remove linked local stages. Manual deadlines and older imports without an edition ID stay local; re-add a conference from the current import list to link it.",
                "guide.sync.recovery": "Offline changes are saved for retry. If you switch website accounts, disconnect and reconnect to resume sync. Stars missing from the CCFDDL catalog remain on the website.",
                "meta.title": "CCF DDL Tracker｜Guide",
                "meta.description": "Use CCF DDL Tracker v3.0 to import conferences, filter deadlines, browse the calendar and read countdown reminders.",
                "guide.title": "Guide",
                "guide.tbd.title": "Track a TBD Deadline",
                "guide.tbd.body": "Search by name and year with or without a space, such as ICCV2027 or ICCV 2027, then click Add conference. You can track TBD deadlines for this year’s and future editions. A TBD stage has no countdown, does not affect the toolbar badge, and cannot be exported to a calendar. Once CCFDDL publishes dates, the next refresh updates the card and adds new stages for that edition.",
                "guide.deadlineSync.title": "Keep saved deadlines up to date",
                "guide.deadlineSync.body": "Opening the popup checks imported deadlines, including TBD entries, at most once an hour. Background checks run independently every six hours. Click Refresh beside My deadlines to check the public CCFDDL catalog immediately. No sign-in or website tab is required. The extension links older entries when it finds a unique match. It keeps saved dates when the match is ambiguous, the date is unavailable or the network fails. Re-add an unmatched conference to link it. Manual deadlines stay as entered.",
                "guide.intro": "Start with the Chrome popup in CCF DDL Tracker v3.0. Learn how to find a conference, track its stages and plan around other deadlines.",
                "guide.filter.title": "Filter Your Deadlines",
                "guide.filter.body": "Under My deadlines, choose Next 7 days for upcoming cards, TBD for cards awaiting a date or Past for finished cards. All restores the full list. A conference with several stages is grouped by its next deadline.",
                "guide.agenda.title": "Browse the Deadline Calendar",
                "guide.agenda.body": "In the popup, click the calendar icon beside My deadlines. Choose a date to see that day’s deadlines in your display time zone. Select All dates to clear the filter. Today returns to the current month and clears the selection.",
                "guide.agenda.dots": "Calendar dots use the same colors as list icons and countdowns. Each dot shows the next deadline on that day. Red means less than 24 hours remain, yellow means at least 24 hours but less than 7 days, and blue means 7 days or more. Gray means all deadlines that day have passed. TBD stages appear once a date is available.",
                "guide.badge.title": "Read the Countdown and Toolbar Badge",
                "guide.badge.body": "The toolbar badge shows whole days until the next confirmed deadline, even when you filter the list. The background is blue for 7 days or more and yellow for 1 to 6 full days. With less than 24 hours left, the badge shows 0 on red. Past and TBD stages are excluded. The badge updates after edits, at day-count changes and when a deadline passes. Browser sleep can delay updates.",
                "guide.openPopup.title": "Open the Popup or a Wider View",
                "guide.openPopup.body": "Pin the extension and click its toolbar icon. For more room, right-click the icon and choose Options. A wide tab shows the list and calendar side by side using the same saved deadlines.",
                "guide.manual.title": "Add a Deadline Manually",
                "guide.manual.body": "Click + next to the search box, enter a title, date, time and optional link, then pick one of eight icons. Choose Add another stage to enter multiple deadlines at once. To add dates later, choose Add stage on a saved manual deadline or group. Check the time zone before saving.",
                "guide.import.title": "Import Conferences from CCFDDL",
                "guide.import.body": "Press / or click the search field. With no query, Most starred lists all trackable editions by star count, highest first. Editions without counts appear last. Choose Due soon to sort by deadline. This order also applies if no counts are available. Search the full catalog as soon as it loads. Star counts can appear later. Search reuses the catalog and star counts across browser restarts. When either is 24 hours old, the next search requests an update. Choose Add conference to save the edition’s available dates, source time zones and official links. Press Esc to close search. If the main dataset fails, the extension tries Chinese and English ICS feeds with a 10-second timeout per request. ICS entries without an edition ID remain separate local entries.",
                "guide.refresh.title": "Choose What to Refresh",
                "guide.refresh.home": "Click Refresh beside My deadlines to bypass the cache, even before opening search. This updates the catalog, public star counts and rankings, checks imported dates, TBD stages and tags, and refreshes news and personal stars if enabled.",
                "guide.refresh.search": "Click the refresh icon in the search field to bypass the cache and update only the public catalog, tags, star counts and result order.",
                "guide.refresh.account": "Click the connected account icon to sync your personal website stars only.",
                "guide.refresh.status": "The button beside My deadlines briefly shows ✓ when all updates succeed. If a source fails, the tracker shows a notice and keeps the last available data for that source.",
                "guide.calendar.title": "Add a Deadline to Calendar",
                "guide.calendar.body": "Right-click the date on a card to export it. To choose another stage, expand the conference or custom group and click the stage’s calendar icon. Choose Google Calendar, Apple / iCloud Calendar (.ics) or Download ICS file.",
                "guide.tip.title": "Tip",
                "guide.tip.body": "Imported deadlines are helpful for discovery, but you should still confirm the final submission schedule on the official conference website.",
                "guide.customize.title": "Customize the Display",
                "guide.customize.item1": "Switch between Chinese and English in the upper right. The gear next to the language button opens Settings.",
                "guide.customize.item2": "Click the time zone in the footer to choose a zone or search by city or time zone name. Your selection takes effect immediately and is saved automatically. The default is Asia/Shanghai.",
                "guide.customize.item3": "Choose a 24-hour or 12-hour clock. Enable Show hours and minutes in countdowns for more detail.",
                "guide.customize.item4": "Change date order between year-first and month-first formats.",
                "guide.customize.item5": "Choose System (default), Light, or Dark appearance. Your saved choice loads asynchronously when the popup opens, so system colors may appear briefly.",
                "guide.customize.news": "Headlines below search rotate every six seconds. While the list is visible, the tracker caches GitHub headlines for six hours and retries failed requests after 30 minutes. Click Refresh beside My deadlines to check sooner. Hover to pause, click the speaker to pause or resume, or use the arrow to advance. Click a linked headline to open its source. Turn off Show conference news to hide the row.",
                "guide.links.title": "Open Official Conference Sites",
                "guide.links.body": "Click a conference or custom group card to show or hide its deadlines. A linked title opens the website.",
                "guide.storage.title": "Storage Model",
                "guide.storage.body": "Deadlines and preferences are saved in <code>chrome.storage.local</code>. Optional sync shares conference edition stars with ccfddl.com; manual deadlines stay local. Disconnecting keeps local deadlines and website stars, while cancelling pending sync operations.",
                "guide.tags": "Your tag preferences in Settings apply to both Most starred and Due soon."
            },
            "faq": {
                "faq.q14": "Why does the toolbar badge show a red 0?",
                "faq.a14": "The nearest deadline is less than 24 hours away. The badge counts whole days, so it can show 0 before the deadline passes. Open the popup to check the exact time. The reminder is visual and sends no system notification.",
                "faq.q15": "Why does the calendar show a different day from the conference website?",
                "faq.a15": "The calendar uses your display time zone. A late-night deadline may fall on the following day in another zone. Click the time zone in the footer to choose a zone or search by city or time zone name. Changing the display time zone keeps the deadline at the same instant.",
                "faq.q16": "How can I view the list and calendar together?",
                "faq.a16": "Right-click the extension icon and choose Options. Widen the tab until both views fit. In the popup, click the calendar icon beside My deadlines and choose a date to filter the list.",
                "faq.q13": "Can I add a conference if its deadline is TBD?",
                "faq.a13": "Yes. Search at the top of the popup and choose Add conference. Once CCFDDL provides a date, the next refresh adds the stage to the calendar and enables exports. Click Refresh to check now.",
                "faq.q10": "How do I connect my GitHub login and website stars?",
                "faq.a10": "Click the account icon beside My deadlines and sign in with GitHub on ccfddl.com if needed. Keep that tab open for automatic sync of your CCFDDL conference stars. No token entry is required. Disconnect in Settings.",
                "faq.q11": "Why are several deadlines combined into one card?",
                "faq.a11": "Stages from the same conference edition share a card. Expand it to see all rounds and export any stage with a confirmed date. A website star represents the whole edition.",
                "faq.q12": "What if adding or deleting a conference fails after upgrading?",
                "faq.a12": "After an unpacked upgrade, the old background process may still be running. Reload the extension from its recovery button or the browser’s extension manager, then reopen the popup. If you are unsure whether a save succeeded, refresh the list before trying again. Reloading keeps your local data.",
                "meta.title": "CCF DDL Tracker｜FAQ",
                "meta.description": "Answers about CCF DDL Tracker v3.0 countdowns, calendar dates, saved conferences, imports and optional sync.",
                "faq.title": "FAQ",
                "faq.q1": "Where are my deadlines stored?",
                "faq.a1": "Deadlines and preferences are stored in <code>chrome.storage.local</code>. You can sync conference stars through a signed-in ccfddl.com tab. Manual deadlines stay local.",
                "faq.q2": "Where do imported conferences come from?",
                "faq.a2": "Imports use the CCFDDL dataset served over direct HTTPS. The data comes from the upstream <a href=\"https://github.com/ccfddl/ccf-deadlines\" target=\"_blank\" rel=\"noopener noreferrer\">ccfddl/ccf-deadlines</a> project. If that source fails, the Chinese and English ICS feeds can recover independently; each request and response read is limited to 10 seconds.",
                "faq.q3": "Should I trust imported deadlines without checking?",
                "faq.a3": "No. Imported dates are a convenience feature. For any real submission, always confirm the current CFP and official deadline on the conference website.",
                "faq.q4": "Does the extension collect analytics or telemetry?",
                "faq.a4": "No project-hosted telemetry is built into the extension. The workflow is designed to be local-first and does not require logging in.",
                "faq.q5": "Can I open the official conference homepage from a card?",
                "faq.a5": "Yes. Click a linked title to open the conference site. Click the card itself to show or hide its stages.",
                "faq.q6": "Can I use my own custom deadlines?",
                "faq.a6": "Yes. Click + next to the search box, then choose Add another stage to group deadlines under one title, link and icon. The card counts down to the next stage. Expand it to remove one stage or choose Remove at the bottom to delete the whole card. Cards with the same title stay separate.",
                "faq.q7": "How do I add a deadline to my calendar?",
                "faq.a7": "Right-click the date on a card, or click a stage’s calendar icon after expanding a conference or custom group. Choose Google Calendar, Apple / iCloud Calendar (.ics) or Download ICS file.",
                "faq.q9": "How often does the toolbar badge update?",
                "faq.a9": "The badge recalculates after saved deadlines change and schedules its next update when the day count changes or a deadline expires. Optional website star sync runs separately every 15 minutes. Reopening the popup respects that interval. Opening the website or adding or removing a conference syncs stars immediately.",
                "faq.q8": "What if the popup gets stuck or does not open?",
                "faq.a8": "If a local read fails or takes more than 3 seconds, click Retry. If the popup does not open, right-click the extension icon and choose Options to use the tracker in a tab. If this happens repeatedly, record the browser and extension versions and any console errors.",
                "faq.q17": "How do I update without losing my deadlines?",
                "faq.a17": "Keep the original installation. Store users can wait for the store update. For an unpacked copy, replace the files in the same folder and reload the existing entry. See <a href=\"../get-it/#upgrade\">upgrade instructions</a>."
            },
            "privacy": {
                "privacy.sync.title": "Your Sync Choices",
                "privacy.sync.body": "Sync is off until you connect it. You can disconnect in Settings at any time. Disconnecting retains local deadlines and existing website stars, clears the extension’s sync account/state and cancels pending sync operations. It does not delete your CCFDDL account or sign you out of the website. Website stars and GitHub sign-in are handled by those services under their own policies.",
                "meta.title": "CCF DDL Tracker｜Privacy Policy",
                "meta.description": "Privacy policy for CCF DDL Tracker.",
                "privacy.title": "Privacy Policy",
                "privacy.effectiveDate": "Updated December 16, 2026",
                "privacy.summary": "<strong>Deadline tracking works locally without an account. Optional conference-star sync uses GitHub sign-in on ccfddl.com.</strong>",
                "privacy.local.title": "Local Storage",
                "privacy.local.body": "The extension stores saved deadlines, imported conferences, hidden stages and display preferences in <code>chrome.storage.local</code> in your browser profile. Optional star sync also stores your GitHub login, pending conference IDs and sync status locally.",
                "privacy.searchCache": "The extension caches trackable stages from the public catalog and public star counts in <code>chrome.storage.local</code> across browser restarts. Each stays valid for 24 hours after the last successful download. The next search requests an update for any expired data. Manual refresh bypasses the cache. The cache excludes search terms, personal stars, login details and manual entries.",
                "privacy.sources.title": "External Data Sources",
                "privacy.sources.body": "The extension requests the public CCFDDL catalog over HTTPS to import conferences and check saved dates, including TBD entries. The popup checks at most once an hour. Background checks run every six hours. Clicking Refresh checks immediately. These checks send no login credentials. Imports can also use fallback ICS feeds. Search can reuse the public catalog from deadline checks, so it adds no startup requests. The extension requests sitewide star counts by edition from ccfddl.com/api/bootstrap as needed during search. Clicking Refresh beside My deadlines also requests these counts, even if you haven’t opened search. The anonymous request omits cookies, account details, search terms and saved deadlines. If you enable star sync, the extension uses a signed-in ccfddl.com tab to read your login and conference stars, send star changes and fetch conference dates. It never reads or stores GitHub tokens or uploads manual deadlines.",
                "privacy.news": "When Show conference news is on (the default), the extension fetches public headlines from raw.githubusercontent.com while the list is visible. It caches them locally for six hours and retries failed requests after 30 minutes. It sends no saved deadlines, account details or cookies with this request. Turn the option off in Settings to stop news requests.",
                "privacy.analytics.title": "Analytics",
                "privacy.analytics.body": "The extension has no project-hosted analytics or telemetry. Core deadline tracking works without an account. Optional star sync communicates with ccfddl.com using your website session.",
                "privacy.links.title": "Third-Party Links",
                "privacy.links.body": "The extension and this website may link to third-party sites such as conference homepages, GitHub repositories, or the Chrome Web Store. Those services have their own privacy policies and terms.",
                "privacy.changes.title": "Changes",
                "privacy.changes.body": "If this policy changes, the updated version will be published on this page.",
                "privacy.contact.title": "Contact",
                "privacy.contact.body": "For questions about the project, open an issue on <a href=\"https://github.com/jaychempan/ccf-ddl-tracker\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub</a>.",
                "privacy.site": "This website saves your language choice in local storage in your browser."
            },
            "changelog": {
                "changelog.v30.title": "v3.0",
                "changelog.v30.subtitle": "Submission stages, calendar and countdown reminders · December 16, 2026",
                "changelog.v30.item1": "Search with / and go back with Esc. Most starred and Due soon share a compact layout and tag preferences. Search as soon as the catalog loads, even before public star counts arrive. Search refresh bypasses the 24-hour cache for the catalog and counts.",
                "changelog.v30.item2": "Click a card to see every round and stage. The list now shows counts for All, Next 7 days, TBD and Past.",
                "changelog.v30.item3": "Pick a date on the calendar to see deadlines in your display time zone. Open Options in a wide tab to see the list and calendar side by side.",
                "changelog.v30.item4": "The toolbar badge follows the countdown colors. It turns yellow with less than 7 days left and shows 0 on red with less than 24 hours left. Past and TBD stages do not trigger reminders.",
                "changelog.v30.item5": "Switch languages in the upper right. Click the time zone in the footer to choose a zone or search by city or time zone name. No additional extension permissions are required.",
                "changelog.v30.item6": "Optional headlines rotate every six seconds below search, link to original announcements and expire automatically. While the list is visible, the tracker caches GitHub headlines for six hours and retries failed requests after 30 minutes.",
                "changelog.v30.item7": "Opening the tracker checks imported dates at most once an hour. Background checks still run every six hours. Optional website star sync runs every 15 minutes. Refresh beside My deadlines updates dates, the catalog and public star counts, plus news and personal stars if enabled.",
                "changelog.v28.title": "v2.8",
                "changelog.v28.subtitle": "Track conferences with TBD deadlines · December 13, 2026",
                "changelog.v28.item1": "Search for and save conferences with TBD deadlines for the current year and later. Optional website star sync also imports these conferences.",
                "changelog.v28.item2": "TBD stages stay off the toolbar badge and calendar until CCFDDL provides a date. The next refresh updates the existing card and enables the countdown and calendar actions.",
                "changelog.v28.item3": "Check for dates when you open the popup, click Refresh, or let the six-hour background check run. No account is required.",
                "changelog.v28.item4": "The date picker for manual deadlines follows the extension language and your preferred date order.",
                "changelog.v27.title": "v2.7",
                "changelog.v27.subtitle": "Official deadline refresh for saved cards · October 25, 2026",
                "changelog.v27.item1": "Saved cards now refresh deadline dates and time zones from the official CCFDDL catalog when the popup opens, on Refresh, and every six hours in the background. No login or website tab is required.",
                "changelog.v27.item2": "Legacy imports and ICS entries acquire edition/stage IDs when they uniquely match the catalog. Ambiguous or unavailable dates retain their saved values.",
                "changelog.v27.item3": "Offline requests keep saved data. Concurrent additions and removals survive refresh; deleted stages are not restored. Re-adding a linked conference updates its saved dates.",
                "changelog.v27.item4": "Kept deadline sync silent, refreshed recommendation caching, and regression coverage for rescheduling, time zones, legacy migration, offline recovery and real Chrome behavior.",
                "changelog.v26.title": "v2.6",
                "changelog.v26.subtitle": "Website-star sync, compact conference cards, and reliable save recovery · October 8, 2026",
                "changelog.v26.item1": "Added opt-in CCFDDL conference-star sync through the website’s GitHub login. Connect from the small account icon beside My DDLs; subsequent sync is automatic and the existing refresh button also refreshes stars.",
                "changelog.v26.item2": "Merged deadlines by conference edition into compact cards. Show the next deadline first, expand stages and rounds, and add all available dates from one import result.",
                "changelog.v26.item3": "Added calendar and removal actions per stage, plus whole-conference removal. With sync enabled, removing the final saved stage or the whole conference also removes its website star.",
                "changelog.v26.item4": "Preserved source time zones and stage metadata when parsing conference editions, including fields declared after the timeline.",
                "changelog.v26.item5": "Serialized local writes and sync commits, retained offline changes, guarded account switches and stale responses, and kept manual deadlines local. No GitHub token entry or additional extension permissions are required.",
                "changelog.v26.item6": "Fixed save and background-connection errors being reported as local-read failures. Added extension reload for an unavailable background and list refresh before retrying an uncertain save.",
                "changelog.v26.item7": "Updated the bilingual website, guides, privacy policy and release preview. Expanded popup and sync regression coverage, including browser checks for upgrade recovery and retained data.",
                "meta.title": "CCF DDL Tracker｜Changelog",
                "meta.description": "Release notes and update history for CCF DDL Tracker.",
                "changelog.title": "Changelog",
                "changelog.intro": "This page records major product and interface changes across website and extension releases.",
                "changelog.v25.title": "v2.5",
                "changelog.v25.subtitle": "Badge scheduling, lighter first-view resources, and more resilient imports.",
                "changelog.v25.item1": "Replaced minute-by-minute badge polling with one-shot alarms at the next day-count change or expiration, while recalculating immediately after deadline changes.",
                "changelog.v25.item2": "Bound background local-data reads to 3 seconds and scheduled a single retry after 5 minutes on failure; stale reads and errors cannot overwrite newer badge updates.",
                "changelog.v25.item3": "Deferred theme initialization and removed synchronous Web Storage access. Saved themes load asynchronously, so system colors may appear briefly.",
                "changelog.v25.item4": "Preserved the original toolbar clock. Loaded the local YAML/ICS parser only when fetching conferences and added an 84 px popup-header logo asset. First-view files fell from about 203 KB to 109 KB (about 46%); this measures file size, not startup time.",
                "changelog.v25.item5": "Requested the main conference dataset through direct HTTPS, with independent Chinese and English ICS fallbacks and a 10 second timeout covering each request and response read.",
                "changelog.v25.item6": "Skipped minute refresh reads while a fallback tracker tab is hidden and refreshed it when visible again.",
                "changelog.v25.item7": "Added startup timing diagnostics and recovery checks. These improvements do not establish that the long-running browser popup failure is fixed.",
                "changelog.v24.title": "v2.4",
                "changelog.v24.subtitle": "Appearance settings, lighter startup, and popup recovery.",
                "changelog.v24.item1": "Added System (default), Light, and Dark appearance settings, saved locally.",
                "changelog.v24.item2": "Applied dark colors to cards, forms, settings, import results, and calendar menus.",
                "changelog.v24.item3": "Initialized time-zone settings on demand, reused date formatters, and combined preferences and deadlines into one startup read.",
                "changelog.v24.item4": "Added error feedback and Retry for failed or timed-out local reads, without automatically clearing saved data.",
                "changelog.v24.item5": "Added an Options entry to use the same tracker in a regular tab, plus Chrome and Edge troubleshooting guidance.",
                "changelog.v24.item6": "Added 11 popup regression tests and initialization timing marks. Startup improvements do not guarantee a fix for browser-level popup failures.",
                "changelog.v23.title": "v2.3",
                "changelog.v23.subtitle": "Manual links, remembered input, and footer shortcuts.",
                "changelog.v23.item1": "Added an optional card link field when manually creating a deadline.",
                "changelog.v23.item2": "Remembered the last opened add/import panel and unfinished add-form draft between popup opens.",
                "changelog.v23.item3": "Changed the default countdown display to include hours and minutes.",
                "changelog.v23.item4": "Refined footer shortcuts for GitHub, the extension home, and CCFDDL.",
                "changelog.v23.item5": "Added CCF category and ranking metadata to the import list for easier conference browsing.",
                "changelog.v23.item6": "Added optional settings to choose which conference metadata appears on saved cards.",
                "changelog.v23.item7": "Included the selected conference metadata in Google Calendar and ICS exports.",
                "changelog.v22.title": "v2.2",
                "changelog.v22.subtitle": "Right-click calendar actions.",
                "changelog.v22.item1": "Added a right-click context menu for deadline cards in the popup.",
                "changelog.v22.item2": "Added direct export to Google Calendar from saved or imported deadline items.",
                "changelog.v22.item3": "Added Apple / iCloud compatible .ics export and a generic ICS download action.",
                "changelog.v22.item4": "Fixed list deletion so removing an item still targets the correct deadline after sorting.",
                "changelog.v21.title": "v2.1",
                "changelog.v21.subtitle": "Time zone switching and import time handling.",
                "changelog.v21.item1": "Added a popup time zone selector with Asia/Shanghai as the default display zone.",
                "changelog.v21.item2": "Manual deadlines now save against the currently selected time zone instead of the browser local zone.",
                "changelog.v21.item3": "Imported CCFDDL deadlines keep their source time zone semantics when displayed.",
                "changelog.v21.item4": "Improved ICS fallback parsing so TZID-based timestamps are handled correctly.",
                "changelog.v2.title": "v2.0",
                "changelog.v2.subtitle": "UI overhaul, import improvements, settings, and versioning.",
                "changelog.v2.item1": "Reworked the popup into a denser layout with two entry cards and a bottom utility bar.",
                "changelog.v2.item2": "Kept the import panel visible by default while moving recommendations into a floating search picker.",
                "changelog.v2.item3": "Imported conferences now keep homepage links and added cards can open the official conference site.",
                "changelog.v2.item4": "Added display settings for 24-hour or 12-hour time and year-first or month-first date order.",
                "changelog.v2.item5": "Added a v2.0 version label in the popup header and bumped the extension version.",
                "changelog.v101.title": "v1.0.1",
                "changelog.v101.subtitle": "Refresh and remaining-day fixes.",
                "changelog.v101.item1": "Fixed automatic date refresh issues.",
                "changelog.v101.item2": "Added a manual refresh button.",
                "changelog.v101.item3": "Corrected same-day deadlines to display 0 days.",
                "changelog.v30.item8": "Use + to group custom deadlines under one title, icon and link. Choose from eight icons and add stages to existing cards."
            }
        }
    },
    "zh": {
        "common": {
            "brand.ariaLabel": "CCF DDL Tracker 首页",
            "nav.getIt": "安装与升级",
            "nav.guide": "指南",
            "nav.faq": "常见问题",
            "nav.changelog": "更新日志",
            "nav.citationTracker": "Citation Tracker",
            "menu.ariaLabel": "网站菜单",
            "langToggle.ariaLabel": "切换至英文",
            "footer.privacy": "隐私政策",
            "nav.main": "主导航",
            "footer.issues": "反馈问题",
            "footer.source": "会议数据",
            "common.download": "下载 v3.0",
            "common.install": "安装与升级指南",
            "common.release": "发布说明",
            "common.preview": "查看截图",
            "common.skip": "跳至正文"
        },
        "pages": {
            "home": {
                "meta.title": "CCF DDL Tracker v3.0｜浏览器里的会议截止倒计时",
                "meta.description": "在 Chrome 工具栏看离截止还剩几天。用 CCF DDL Tracker v3.0 一键导入 CCFDDL 会议、追踪多个投稿节点，也可以给自己的任务加倒计时。",
                "home.release": "v3.0 更新亮点",
                "home.title": "下一次截稿，<br>还有多久？",
                "home.intro": "一键导入 CCFDDL 会议，跟踪摘要、全文和回复。Chrome 工具栏会显示下个节点的剩余天数。",
                "home.list.alt": "v3.0 弹窗显示不足一天的 ICML 摘要截止时间、手动添加的论文终稿和后续会议。",
                "home.badge.title": "工具栏徽标 · 剩余整天数",
                "home.badge.blue": "7 天及以上",
                "home.badge.yellow": "1 至 6 天",
                "home.badge.red": "不足 24 小时",
                "home.demo.title": "从选会到投稿",
                "home.demo.label": "看看 v3.0 能做什么",
                "home.demo.caption": "截图为示例，正式投稿前请在会议官网核对截止时间。",
                "home.wide.title": "把一个月的投稿排在一起",
                "home.wide.body": "右键点击工具栏图标，选择“选项”，在新标签页并排查看月历和列表。点选日期，就能看到当前时区下当天要交的任务。",
                "home.wide.alt": "宽屏视图将截止日期列表与带彩色圆点的月历并排显示。",
                "home.end.title": "下一篇论文，准备投哪里？",
                "home.end.body": "无需登录即可在本地使用。想同步网站收藏时，再连接 CCFDDL。",
                "home.search.tab": "搜索会议",
                "home.search.title": "找到你想投的那一届",
                "home.search.body": "按 / 输入会议名，也可以看“最多收藏”和“最近截止”。想看哪些标签，直接在设置里选。",
                "home.search.note": "日期待定也可以先加到列表。CCFDDL 公布日期后，下次刷新就会补上。",
                "home.search.alt": "搜索结果中的公开收藏数、标签和截止时间。",
                "home.stages.tab": "会议节点",
                "home.stages.title": "一张卡片，跟到最后一轮",
                "home.stages.body": "点开卡片查看同一届会议的各个阶段和投稿轮次。上一个节点结束后，倒计时自动切到下一个。",
                "home.stages.note": "点击节点旁的日历图标，可以添加到 Google 日历、用 Apple 日历打开，或下载 ICS 文件。",
                "home.stages.alt": "展开会议卡片后，按时间排列的投稿节点和日历按钮。",
                "home.manual.tab": "手动添加",
                "home.manual.title": "给初稿和终稿各留一个节点",
                "home.manual.body": "点击加号，在同一张卡片里安排初稿、组内审阅和定稿。从 8 个图标中选一个，再附上共享文档的链接。",
                "home.manual.note": "计划变化时，展开卡片就能添加或移除节点。即使开启会议收藏同步，手动任务也只保存在本地。",
                "home.manual.alt": "手动添加表单支持选择图标、填写链接与多个时间节点。",
                "home.calendar.tab": "截止日历",
                "home.calendar.title": "哪天最忙，点一下就知道",
                "home.calendar.body": "打开弹窗里的日历，点击日期筛选当天的任务。每个圆点的颜色取决于当天最近一个还没结束的节点。",
                "home.calendar.note": "圆点、列表图标、倒计时和工具栏徽标用同一套颜色。满 7 天是蓝色，剩 1 至 6 个整天是黄色，不足 24 小时是红色。",
                "home.calendar.alt": "弹窗月历中用蓝、黄、红圆点标记的截止日期。",
                "home.timezone.tab": "时区",
                "home.timezone.title": "看看合作者那边是几点",
                "home.timezone.body": "点弹窗底部的时区，用城市名或时区名搜索。选中后，整张列表会立即换算到当地时间。",
                "home.timezone.note": "默认时区为中国上海，切换后会记住你的选择。右上角还可以直接切换中英文。",
                "home.timezone.alt": "在弹窗底部按城市或时区名搜索。",
                "home.dark.tab": "新闻与外观",
                "home.dark.title": "顺手看看会议动态",
                "home.dark.body": "重要会议新闻每 6 秒切换一条。悬停可暂停，点小喇叭能暂停或继续，点击带链接的标题就能读原文。",
                "home.dark.note": "想专心赶稿时，可以在设置中关闭新闻。外观可选浅色、深色或跟随系统。",
                "home.dark.alt": "深色界面中，会议新闻显示在截止列表上方。"
            },
            "getIt": {
                "meta.title": "安装与升级｜CCF DDL Tracker v3.0",
                "meta.description": "从 GitHub 下载 CCF DDL Tracker v3.0。在 Chrome 手动安装扩展，或在保留本地数据的情况下升级原有版本。",
                "getIt.title": "安装与升级",
                "getIt.release.body": "GitHub Releases 已提供 v3.0 安装包。Chrome 应用商店单独审核，商店可能仍提供上一版本。",
                "getIt.upgrade.title": "已经装过扩展？",
                "getIt.upgrade.body": "<strong>请勿卸载旧版。</strong>卸载可能清除本地截止日期和设置。手动加载的版本与商店版使用各自独立的存储空间。",
                "getIt.upgrade.store": "<strong>商店安装</strong>　等待商店自动更新，即可继续使用原来的数据。",
                "getIt.upgrade.unpacked": "<strong>手动安装</strong>　解压 ZIP，用解压后的文件覆盖原加载目录中的同名文件，在 <code>chrome://extensions/</code> 找到原来的 CCF DDL Tracker，点击“重新加载”。",
                "getIt.upgrade.check": "打开弹窗，确认标题旁显示 v3.0。同步收藏前，先刷新已打开的 ccfddl.com 标签页。",
                "getIt.unpack.title": "首次从 GitHub 安装",
                "getIt.unpack.step1": "下载 <code>ccf-ddl-tracker-v3.0.0.zip</code>，解压到一个能长期保留的文件夹。",
                "getIt.unpack.step2": "在 Chrome 地址栏打开 <code>chrome://extensions/</code>，启用“开发者模式”。Edge 用户可打开 <code>edge://extensions/</code>。",
                "getIt.unpack.step3": "点击“加载已解压的扩展程序”，选择解压后包含 <code>manifest.json</code> 的目录。如果下载的是仓库源码，请选择其中的 <code>chrome/</code> 目录。",
                "getIt.unpack.step4": "把扩展固定在工具栏，打开弹窗，按 / 搜索第一场会议。",
                "getIt.links.chromeWebStore": "Chrome 应用商店",
                "getIt.links.releases": "在 GitHub 查看 v3.0"
            },
            "guide": {
                "guide.cards.title": "同届会议合并显示",
                "guide.cards.body": "会议卡片按下一个节点倒计时。展开可查看各阶段及投稿轮次。移除单个节点会在本地隐藏该阶段，点击底部的“移除”可删除该届所有已保存节点。",
                "guide.sync.title": "连接 CCFDDL 收藏",
                "guide.sync.step1": "点击“我的截止日期”旁的账号图标。如果已打开并登录 ccfddl.com，扩展会直接连接。否则，请在打开的网站上使用 GitHub 登录。",
                "guide.sync.step2": "请保留该网站标签页。首次连接会合并双方收藏，导入尚未到期和标为 TBD 的节点。收藏每 15 分钟自动同步一次。打开弹窗时，只有距上次同步已满 15 分钟才会自动同步。打开 CCFDDL 网站或在扩展中增删会议会立即同步。",
                "guide.sync.step3": "连接后点击账号图标可单独同步个人收藏，悬停可查看状态。在设置中取消勾选“同步网站收藏”即可断开。网站可能需要刷新后才显示扩展中的修改。",
                "guide.sync.removal": "开启同步后，移除整届会议或最后一个已保存节点会取消网站收藏。网站取消收藏也会移除关联的本地节点。手动 DDL 和没有届次 ID 的旧导入保留在本地。从当前导入列表重新添加会议可建立关联。",
                "guide.sync.recovery": "离线修改会保留，联网后重试。切换网站账号后，需断开并重新连接才能恢复同步。在 CCFDDL 数据中找不到对应届次的收藏会保留在网站上。",
                "meta.title": "CCF DDL Tracker｜使用指南",
                "meta.description": "了解如何在 CCF DDL Tracker v3.0 导入会议、筛选截止日期、浏览月历和查看倒计时提醒。",
                "guide.title": "使用指南",
                "guide.tbd.title": "跟踪待定的截止时间",
                "guide.tbd.body": "在导入区搜索 ICCV2027 或 ICCV 2027，点击“添加会议”。当年及以后的会议可以提前追踪待定日期。标为 TBD 的节点暂不显示倒计时，不影响工具栏角标，也不能导出到日历。CCFDDL 公布日期后，下次刷新时原卡片会自动更新，并补齐同届新节点。",
                "guide.deadlineSync.title": "更新已保存的截止时间",
                "guide.deadlineSync.body": "打开弹窗时，扩展每小时最多检查一次已导入的截止日期（含待定节点）。后台每 6 小时独立检查一次。点击“我的截止日期”旁的刷新按钮可立即检查 CCFDDL 公开数据。无需登录或保留网站标签页。旧版条目能唯一匹配时会自动关联，无法唯一匹配、暂无日期或网络失败时保留原值。无法关联的会议可从最新列表重新添加。手动添加的截止日期保持不变。",
                "guide.intro": "用 CCF DDL Tracker v3.0 找到目标会议，跟踪投稿节点，把自己的任务排进日历。",
                "guide.filter.title": "筛选截止日期",
                "guide.filter.body": "在“我的截止日期”下选择“7 天内”“待定”或“已结束”，查看对应的卡片。点击“全部”恢复完整列表。多阶段会议按下一个截止节点归类。",
                "guide.agenda.title": "查看截止日历",
                "guide.agenda.body": "在弹窗中点击“我的截止日期”旁的日历图标。选择日期，即可按当前显示时区查看当天的截止节点。点击“全部日期”可以清除筛选，点击“今天”可回到本月并清除选择。",
                "guide.agenda.dots": "月历圆点与列表图标、倒计时采用相同配色。圆点按当天最近一个未截止的节点着色。剩余不足 24 小时为红色，满 24 小时但不足 7 天为黄色，满 7 天为蓝色。当天节点全部结束后，圆点变灰。待定节点在日期确定后才会出现在月历上。",
                "guide.badge.title": "查看倒计时与工具栏徽标",
                "guide.badge.body": "工具栏徽标显示最近一个截止节点的剩余整天数，不受列表筛选影响。剩余 7 天及以上用蓝底，剩余 1 至 6 个整天用黄底，不足 24 小时用红底显示 0。待定和已结束的节点不参与计算。编辑条目、剩余天数变化或节点到期时会更新徽标，浏览器休眠可能延迟更新。",
                "guide.openPopup.title": "打开弹窗或宽屏视图",
                "guide.openPopup.body": "将扩展固定到工具栏，点击图标即可打开弹窗。右键图标选择“选项”，可在宽屏标签页中并排查看列表和月历。两种视图共用同一份数据。",
                "guide.manual.title": "手动添加截止日期",
                "guide.manual.body": "点击搜索框右侧的加号，填写标题、日期、时间和可选链接，从 8 个内置图标中任选一个。点击“添加时间节点”可一次填写多个节点，保存前请确认时区。之后可在已有手动条目或自定义组上点“添加节点”继续补充。",
                "guide.import.title": "从 CCFDDL 导入会议",
                "guide.import.body": "点击顶部搜索框或按 / 键。留空时，“最多收藏”按收藏数从高到低列出所有可追踪的会议，缺少统计的排在末尾。选择“最近截止”可按截止时间排序。没有任何统计时也按截止时间排列。目录加载后即可搜索全库，无需等待收藏数。会议目录和收藏数分别缓存 24 小时，重启浏览器后仍可使用。下次搜索时，扩展会更新已过期的数据。点击“添加会议”可保存该届可用的日期、源时区和官网链接。按 Esc 关闭搜索。主数据源不可用时，扩展会尝试中文和英文 ICS，每次请求最多等待 10 秒。没有届次 ID 的 ICS 条目保留为独立的本地条目。",
                "guide.refresh.title": "选择刷新范围",
                "guide.refresh.home": "点击“我的截止日期”旁的刷新按钮，无需先打开搜索框。扩展会绕过缓存，更新会议目录、公开收藏数和排序，检查已导入会议的日期、待定节点和标签。若已开启会议新闻或网站收藏同步，也会一并更新。",
                "guide.refresh.search": "搜索框内的刷新按钮会绕过缓存，只更新公开会议资料、标签、收藏数和排序，不同步个人收藏。",
                "guide.refresh.account": "点击已连接的账号图标，单独同步个人网站收藏。",
                "guide.refresh.status": "全部更新成功后，“我的截止日期”旁的按钮会短暂显示 ✓。部分更新失败时，扩展会提示，并为失败的项目保留上次结果。",
                "guide.calendar.title": "添加到日历",
                "guide.calendar.body": "右键点击卡片上的日期即可导出。要选择其他节点，请展开会议或自定义组，点击对应节点的日历图标。可添加到 Google Calendar 或 Apple / iCloud 日历（.ics），也可下载 ICS 文件。",
                "guide.tip.title": "提示",
                "guide.tip.body": "导入的截止日期适合用于发现和初筛，但正式投稿前仍应到会议官网确认最终投稿时间。",
                "guide.customize.title": "自定义显示",
                "guide.customize.item1": "在右上角切换中英文。点击旁边的齿轮图标打开设置。",
                "guide.customize.item2": "点击底栏时区即可直接选择，也可按城市或时区名称搜索。选中后立即生效并自动保存。默认时区为“中国 - 上海”。",
                "guide.customize.item3": "选择 24 小时制或 12 小时制。开启“倒计时显示小时和分钟”可查看更精确的剩余时间。",
                "guide.customize.item4": "可在年在前和月在前之间切换日期格式。",
                "guide.customize.item5": "可选择跟随系统（默认）、浅色或深色外观。打开弹窗时会异步应用已保存的选择，因此可能短暂显示系统外观。",
                "guide.customize.news": "搜索框下方的新闻每 6 秒切换一条。列表可见时，扩展从 GitHub 获取新闻，成功后缓存 6 小时，失败后等 30 分钟再试。点击“我的截止日期”旁的刷新按钮可提前检查。悬停可暂时停住，点击小喇叭可暂停或继续，点击箭头可切到下一条。有链接的标题可点击查看原文。关闭“显示会议新闻”即可隐藏整行。",
                "guide.links.title": "打开会议官网",
                "guide.links.body": "点击会议或自定义组的卡片可展开或收起时间节点。点击带链接的标题可打开对应网站。",
                "guide.storage.title": "存储方式",
                "guide.storage.body": "截止日期和偏好保存在 <code>chrome.storage.local</code>。可选同步与 ccfddl.com 共享会议届次收藏，手动 DDL 保留在本地。断开连接保留本地截止日期和网站收藏，并取消待同步操作。",
                "guide.tags": "在设置中选择需要显示的标签，“最多收藏”和“最近截止”会一起更新。"
            },
            "faq": {
                "faq.q14": "工具栏徽标为什么会显示红底的 0？",
                "faq.a14": "最近的截止时间已不足 24 小时。徽标按剩余整天数计算，显示 0 时仍可能有几个小时。打开弹窗即可查看准确的截止时间。这是颜色提醒，不会发送系统通知。",
                "faq.q15": "为什么截止日历上的日期和会议官网不一样？",
                "faq.a15": "月历按当前显示时区归类。会议所在地深夜截止的节点，换算到另一个时区可能已是次日。点击底栏时区即可直接选择，也可按城市或时区名称搜索。切换显示时区不会改变实际截止时刻。",
                "faq.q16": "怎样同时查看列表和月历？",
                "faq.a16": "右键扩展图标，选择“选项”，将标签页拉宽即可并排查看。在弹窗中，点击“我的截止日期”旁的日历图标，再选一天即可筛选列表。",
                "faq.q13": "截止时间是 TBD 的会议能添加吗？",
                "faq.a13": "可以。在弹窗顶部搜索会议，点击“添加会议”。CCFDDL 公布日期后，下次刷新时该节点会出现在月历上，也可以导出到日历。点击刷新可立即检查。",
                "faq.q10": "如何通过 GitHub 登录同步网站收藏？",
                "faq.a10": "点击“我的截止日期”旁的账号图标，按需在 ccfddl.com 使用 GitHub 登录。保留网站标签页即可自动同步 CCFDDL 会议收藏。无需填写令牌，可在设置中断开。",
                "faq.q11": "为什么多个截止日期合并成了一张卡片？",
                "faq.a11": "同届会议的各阶段共用一张卡片。展开后可以查看各轮次，并将已确定日期的节点单独添加到日历。网站的一颗星对应整届会议。",
                "faq.q12": "升级后添加或删除会议失败怎么办？",
                "faq.a12": "升级已解压扩展后，旧后台可能仍在运行。点击恢复提示中的“重新加载扩展”，或在扩展管理页重新加载，再打开弹窗。若不确定是否已保存，请先刷新列表再重试。重新加载会保留本地数据。",
                "meta.title": "CCF DDL Tracker｜常见问题",
                "meta.description": "解答 CCF DDL Tracker v3.0 倒计时、截止日历、会议保存、导入与可选同步的常见问题。",
                "faq.title": "常见问题",
                "faq.q1": "我的截止日期数据存在哪里？",
                "faq.a1": "截止日期和偏好保存在 <code>chrome.storage.local</code> 中。你可以通过已登录的 ccfddl.com 标签页同步会议收藏，手动添加的截止日期仅保存在本地。",
                "faq.q2": "导入的会议信息来自哪里？",
                "faq.a2": "导入通过直接 HTTPS 地址获取 CCFDDL 数据集，数据来自上游 <a href=\"https://github.com/ccfddl/ccf-deadlines\" target=\"_blank\" rel=\"noopener noreferrer\">ccfddl/ccf-deadlines</a> 项目。主源失败时，中文和英文 ICS 备用源可独立恢复。每次请求和响应读取最多等待 10 秒。",
                "faq.q3": "可以不核实就直接相信导入的截止日期吗？",
                "faq.a3": "不建议。导入日期只是便捷功能。对于真实投稿，请始终到会议官网确认最新 CFP 和官方 deadline。",
                "faq.q4": "扩展会收集统计数据或遥测吗？",
                "faq.a4": "扩展没有内置项目自托管遥测。整个工作流以本地优先为原则，也不要求登录。",
                "faq.q5": "我能从卡片直接打开会议官网吗？",
                "faq.a5": "可以。点击带链接的标题打开官网，点击卡片即可展开或收起时间节点。",
                "faq.q6": "我能管理自己的自定义截止日期吗？",
                "faq.a6": "可以。点击搜索框右侧的加号，再点“添加时间节点”，让多个节点共用标题、链接和图标。卡片按下一节点倒计时。展开可单独移除节点，或点底部的“移除”删除整张卡片。同名条目不会自动合并。",
                "faq.q7": "我怎么把截止日期加到日历里？",
                "faq.a7": "右键点击卡片上的日期。也可展开会议或自定义组，点击节点旁的日历图标，选择 Google Calendar、Apple / iCloud 日历（.ics）或下载 ICS 文件。",
                "faq.q9": "工具栏角标多久更新一次？",
                "faq.a9": "角标在保存的截止日期变化后重算，并在下一次天数变化或到期时更新。开启网站收藏同步后，收藏每 15 分钟自动同步一次。打开弹窗时，只有距上次同步已满 15 分钟才会自动同步。打开 CCFDDL 网站或在扩展中增删会议会立即同步。",
                "faq.q8": "弹窗卡住或无法打开时怎么办？",
                "faq.a8": "本地读取失败或超过 3 秒时可点击“重试”。若弹窗没有出现，右键扩展图标选择“选项”，先在标签页中使用。若反复出现此问题，请记录浏览器和扩展版本，以及控制台报错。",
                "faq.q17": "如何升级才能保留本地数据？",
                "faq.a17": "请勿卸载原来的扩展。商店版可等待自动更新，手动加载的版本请覆盖原目录中的文件并重新加载原扩展。详见<a href=\"../get-it/#upgrade\">升级指南</a>。"
            },
            "privacy": {
                "privacy.sync.title": "同步控制",
                "privacy.sync.body": "同步默认关闭，连接后才启用。可随时在设置中断开。断开保留本地截止日期和已有网站收藏，清除扩展保存的同步账号及状态，并取消待同步操作。此操作不会删除 CCFDDL 账号或退出网站登录。网站收藏和 GitHub 登录由对应服务按各自政策处理。",
                "meta.title": "CCF DDL Tracker｜隐私政策",
                "meta.description": "CCF DDL Tracker 的隐私政策。",
                "privacy.title": "隐私政策",
                "privacy.effectiveDate": "更新于 2026 年 12 月 16 日",
                "privacy.summary": "<strong>截止日期管理无需账号，可在本地使用。可选的会议收藏同步使用 ccfddl.com 上的 GitHub 登录。</strong>",
                "privacy.local.title": "本地存储",
                "privacy.local.body": "扩展将已保存的截止日期、导入的会议、隐藏的阶段和显示偏好存储在当前浏览器配置的 <code>chrome.storage.local</code> 中。启用收藏同步后，还会在本地保存 GitHub 登录名、待同步会议 ID 和同步状态。",
                "privacy.searchCache": "扩展将公开会议目录中的可追踪节点和公开收藏数缓存在 <code>chrome.storage.local</code> 中，重启浏览器后仍可使用。每项数据的有效期为 24 小时，从上次成功获取时算起。下次搜索时，扩展会更新已过期的数据。手动刷新可绕过缓存。缓存不含搜索词、个人收藏、登录信息或手动条目。",
                "privacy.sources.title": "外部数据源",
                "privacy.sources.body": "扩展通过 HTTPS 请求 CCFDDL 公开会议列表，用于导入会议及检查已保存卡片的日期，包括待定节点。打开弹窗时每小时最多检查一次，后台每 6 小时独立检查一次。点击刷新可立即检查。这些检查不携带登录凭据。导入会议时也可能使用备用 ICS 数据源。搜索可直接使用检查截止日期时获取的公开会议目录，启动时无需额外请求。搜索时，扩展按需向 ccfddl.com/api/bootstrap 匿名请求各届会议的全站收藏总数。即使未打开搜索框，点击“我的截止日期”旁的刷新按钮也会发起该请求。请求不携带 Cookie、账号信息、搜索词或已保存的截止日期。启用收藏同步后，扩展通过已登录的 ccfddl.com 标签页读取登录名和会议收藏、发送收藏变更并获取日期，不读取或存储 GitHub Token，不上传手动 DDL。",
                "privacy.news": "“显示会议新闻”默认开启。列表可见时，扩展从 raw.githubusercontent.com 读取公开新闻，成功后在本地缓存 6 小时，失败后等 30 分钟再试。请求不含已保存的截止日期、账号信息或 Cookie。可在设置中关闭该选项以停止新闻请求。",
                "privacy.analytics.title": "统计与分析",
                "privacy.analytics.body": "扩展不包含项目自托管的统计或遥测。基本截止日期管理无需账号。可选收藏同步使用你在 ccfddl.com 的网站登录会话。",
                "privacy.links.title": "第三方链接",
                "privacy.links.body": "扩展和本网站可能会链接到第三方站点，例如会议主页、GitHub 仓库或 Chrome Web Store。这些服务各自拥有独立的隐私政策和条款。",
                "privacy.changes.title": "政策变更",
                "privacy.changes.body": "如果本政策发生更新，最新版本会发布在本页面。",
                "privacy.contact.title": "联系",
                "privacy.contact.body": "如果你对项目有问题，请在 <a href=\"https://github.com/jaychempan/ccf-ddl-tracker\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub</a> 上提交 issue。",
                "privacy.site": "本网站使用浏览器的本地存储记住你选择的界面语言。"
            },
            "changelog": {
                "changelog.v30.title": "v3.0",
                "changelog.v30.subtitle": "多节点管理、截止日历与倒计时提醒 · 2026 年 12 月 16 日",
                "changelog.v30.item1": "按 / 搜索会议，按 Esc 返回。“最多收藏”和“最近截止”统一为紧凑布局，共用标签设置。目录加载完即可搜索，无需等待收藏数。在搜索框里刷新可以跳过 24 小时缓存，重新获取公开目录和收藏数。",
                "changelog.v30.item2": "点击卡片即可展开各轮次与节点，列表顶部显示“全部”“7 天内”“待定”和“已结束”的数量。",
                "changelog.v30.item3": "在月历上选择日期，按当前显示时区查看当天的截止节点。通过“选项”打开宽屏标签页，可并排查看列表和月历。",
                "changelog.v30.item4": "工具栏徽标底色跟随倒计时变化。剩余不足 7 天时变为黄底，不足 24 小时时用红底显示 0。已结束和待定节点不会触发提醒。",
                "changelog.v30.item5": "在右上角切换中英文。点击底栏时区即可直接选择，也可按城市或时区名称搜索。本次更新无需新增扩展权限。",
                "changelog.v30.item6": "新增会议新闻，每 6 秒轮播一条，可打开原文，过期自动隐藏。列表可见时，扩展从 GitHub 获取新闻，成功后缓存 6 小时，失败后等 30 分钟再试。可在设置中关闭。",
                "changelog.v30.item7": "打开弹窗时，每小时最多检查一次已导入的日期，后台仍每 6 小时检查一次。启用网站收藏同步后，每 15 分钟自动同步一次。“我的截止日期”旁的刷新按钮会立即更新日期、会议目录、公开收藏数及已启用的新闻和个人收藏。",
                "changelog.v28.title": "v2.8",
                "changelog.v28.subtitle": "跟踪截止时间待定的会议 · 2026 年 12 月 13 日",
                "changelog.v28.item1": "当年及以后的会议即使截止时间为 TBD，也能搜索、添加，或通过网站收藏同步导入。",
                "changelog.v28.item2": "待定节点不影响工具栏角标，暂不提供日历导出。CCFDDL 公布日期后，原卡片在下次刷新时自动更新，显示倒计时并提供日历操作。",
                "changelog.v28.item3": "打开弹窗或点击刷新即可检查日期，后台也会每 6 小时检查一次，无需登录。",
                "changelog.v28.item4": "手动添加截止日期时，日历跟随插件语言切换，日期输入遵循设置中的日期顺序。",
                "changelog.v27.title": "v2.7",
                "changelog.v27.subtitle": "已保存卡片同步官网最新截止时间 · 2026 年 10 月 25 日",
                "changelog.v27.item1": "已保存卡片会在打开插件、点击刷新及后台每 6 小时检查时同步 CCFDDL 官网最新截止时间和时区，无需登录或打开网站标签页。",
                "changelog.v27.item2": "旧版导入及 ICS 条目在能唯一匹配时自动补上会议届次和阶段 ID。无法唯一匹配或官网暂无日期时保留原值。",
                "changelog.v27.item3": "网络失败保留本地数据，同步过程中新增和删除的卡片不会丢失，也不会恢复已删除节点。重新添加已关联会议会更新原卡片时间。",
                "changelog.v27.item4": "同步静默进行，刷新推荐列表缓存，并增加改期、时区、旧卡片关联、离线恢复和真实 Chrome 验证。",
                "changelog.v26.title": "v2.6",
                "changelog.v26.subtitle": "网站收藏同步、简约会议卡片与保存恢复 · 2026 年 10 月 8 日",
                "changelog.v26.item1": "新增通过网站 GitHub 登录连接的可选 CCFDDL 会议收藏同步。在“我的截止日期”旁点击小账号图标即可连接，此后自动同步，原有刷新按钮也会刷新收藏。",
                "changelog.v26.item2": "按会议届次合并截止日期，卡片默认展示最近节点，展开查看阶段和轮次。一条导入结果即可添加该届可用日期。",
                "changelog.v26.item3": "各阶段支持单独添加日历和移除，也可移除整届会议。开启同步后，删除最后一个已保存节点或整届会议会取消网站收藏。",
                "changelog.v26.item4": "解析会议时保留源时区及阶段信息，正确处理位于时间线之后的时区与地点字段。",
                "changelog.v26.item5": "本地写入与同步提交排队执行，保留离线操作，防止切换账号和过时响应覆盖数据。手动 DDL 保留在本地，无需填写 GitHub Token 或增加扩展权限。",
                "changelog.v26.item6": "修复将保存失败和后台连接失败误报为本地读取失败的问题。后台未连接时可重新加载扩展。保存结果不确定时先刷新列表再重试。",
                "changelog.v26.item7": "同步更新中英文网站、指南、隐私说明和版本预览，补充弹窗与同步回归测试，并在浏览器中验证升级恢复及数据保留。",
                "meta.title": "CCF DDL Tracker｜更新日志",
                "meta.description": "CCF DDL Tracker 的发布记录与更新历史。",
                "changelog.title": "更新日志",
                "changelog.intro": "本页记录网站与扩展版本中的主要产品更新和界面变化。",
                "changelog.v25.title": "v2.5",
                "changelog.v25.subtitle": "角标按需调度、首屏资源精简与会议导入恢复。",
                "changelog.v25.item1": "角标取消每分钟轮询，改为在下一次剩余天数变化或到期时设置单次 alarm，截止日期变化后仍立即重算。",
                "changelog.v25.item2": "后台本地读取超过 3 秒会判为失败，并安排 5 分钟后的单次重试。过时读取和错误不会覆盖较新的角标更新。",
                "changelog.v25.item3": "延后主题初始化，移除同步 Web Storage 访问。异步加载已保存主题时，可能短暂显示系统外观。",
                "changelog.v25.item4": "保留原有工具栏时钟。获取会议时才加载本地 YAML/ICS 解析器，并为弹窗顶部添加 84 px logo 资源。首屏文件从约 203 KB 降至 109 KB（减少约 46%）。该统计表示文件体积，不代表启动耗时。",
                "changelog.v25.item5": "主会议数据改用直接 HTTPS 地址。中文和英文 ICS 备用源可独立恢复，每次请求和响应读取最多等待 10 秒。",
                "changelog.v25.item6": "备用工具标签页隐藏时跳过分钟刷新读取，重新显示时立即刷新。",
                "changelog.v25.item7": "增加启动计时诊断和恢复检查。这些优化尚不能证明浏览器长时间运行后的弹窗故障已解决。",
                "changelog.v24.title": "v2.4",
                "changelog.v24.subtitle": "外观设置、启动优化与弹窗恢复。",
                "changelog.v24.item1": "新增跟随系统（默认）、浅色和深色外观设置，并保存在本机。",
                "changelog.v24.item2": "卡片、表单、设置、导入结果和日历菜单适配深色。",
                "changelog.v24.item3": "时区设置按需初始化，日期格式器复用，偏好和截止日期合并为一次启动读取。",
                "changelog.v24.item4": "本地读取失败或超时时显示错误提示和重试，不会自动清空已保存的数据。",
                "changelog.v24.item5": "新增“选项”标签页备用入口，使用同一工具，并补充 Chrome 和 Edge 排查指南。",
                "changelog.v24.item6": "新增 11 项弹窗回归测试和初始化计时。启动优化不能保证解决浏览器层面的弹窗故障。",
                "changelog.v23.title": "v2.3",
                "changelog.v23.subtitle": "手动链接、输入记忆与底部入口优化。",
                "changelog.v23.item1": "手动新增截止日期时，可填写一个可选卡片链接。",
                "changelog.v23.item2": "记住上次打开的新增 / 导入面板，并在下次打开 popup 时恢复未完成的新增表单草稿。",
                "changelog.v23.item3": "默认倒计时显示改为包含小时和分钟。",
                "changelog.v23.item4": "优化底部快捷入口，区分 GitHub、插件主页和 CCFDDL。",
                "changelog.v23.item5": "导入列表新增 CCF 分类和等级信息，方便浏览和筛选会议。",
                "changelog.v23.item6": "新增可选设置，可选择哪些会议元信息显示在已保存卡片中。",
                "changelog.v23.item7": "导出到 Google Calendar 或 ICS 时会带上已选择的会议元信息。",
                "changelog.v22.title": "v2.2",
                "changelog.v22.subtitle": "右键日历菜单。",
                "changelog.v22.item1": "为 popup 中的截止日期卡片新增右键上下文菜单。",
                "changelog.v22.item2": "支持把保存或导入的条目直接添加到 Google Calendar。",
                "changelog.v22.item3": "支持导出适用于 Apple / iCloud 的 .ics 文件，并提供通用 ICS 下载。",
                "changelog.v22.item4": "修复列表排序后删除条目可能删错目标的问题。",
                "changelog.v21.title": "v2.1",
                "changelog.v21.subtitle": "时区切换与导入时间处理增强。",
                "changelog.v21.item1": "新增 popup 时区选择器，默认显示时区为 Asia/Shanghai。",
                "changelog.v21.item2": "手动添加截止日期时，会按当前选中的时区保存，而不是依赖浏览器本地时区。",
                "changelog.v21.item3": "从 CCFDDL 导入的截止日期会继续保留原始时区语义，再按当前显示时区渲染。",
                "changelog.v21.item4": "增强 ICS 回退数据源解析，能够正确处理基于 TZID 的时间戳。",
                "changelog.v2.title": "v2.0",
                "changelog.v2.subtitle": "界面重构、导入优化、设置增强与版本标识。",
                "changelog.v2.item1": "重构 popup 布局，改为更紧凑的双入口卡片和底部工具栏。",
                "changelog.v2.item2": "导入面板默认常驻，推荐会议改为悬浮搜索选择器。",
                "changelog.v2.item3": "导入会议支持保留官网链接，加入卡片后可直接打开官方会议网站。",
                "changelog.v2.item4": "新增显示设置，支持 24 小时或 12 小时时间制，以及年在前或月在前的日期顺序。",
                "changelog.v2.item5": "在弹窗头部新增 v2.0 版本标识，并同步升级扩展版本号。",
                "changelog.v101.title": "v1.0.1",
                "changelog.v101.subtitle": "刷新与剩余天数修复。",
                "changelog.v101.item1": "修复日期无法自动更新的问题。",
                "changelog.v101.item2": "新增手动刷新按钮。",
                "changelog.v101.item3": "修正当天截止任务显示为 0 天。",
                "changelog.v30.item8": "点加号可让多个自定义节点共用标题、图标和链接。从 8 个内置图标中任选一个，也可随时给已有任务补充节点。"
            }
        }
    }
};

function setMenuOpen(open) {
    menuToggle.setAttribute("aria-expanded", String(open));
    navigation.classList.toggle("open", open);
    if (open) navigation.querySelector("a").focus();
}

const menuToggle = document.querySelector("[data-menu-toggle]");
const navigation = document.querySelector("[data-nav-panel]");
menuToggle.addEventListener("click", () => setMenuOpen(!navigation.classList.contains("open")));
document.addEventListener("click", (event) => {
    if (!menuToggle.contains(event.target)) setMenuOpen(false);
});
document.addEventListener("focusin", (event) => {
    if (!navigation.contains(event.target) && !menuToggle.contains(event.target)) setMenuOpen(false);
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("open")) {
        setMenuOpen(false);
        menuToggle.focus();
    }
});

const languageStorageKey = "ccf-ddl-tracker-site-lang";
const languageButton = document.querySelector("[data-language-toggle]");
const url = new URL(window.location.href);

function preferredLanguage() {
    const forced = url.searchParams.get("lang");
    if (forced === "zh" || forced === "en") return forced;
    try {
        const saved = localStorage.getItem(languageStorageKey);
        if (saved === "zh" || saved === "en") return saved;
    } catch {
        // Storage may be unavailable in private browsing.
    }
    return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

function setLanguage(language) {
    const { common, pages } = translations[language];
    const strings = { ...common, ...pages[document.body.dataset.page] };
    const isChinese = language === "zh";
    document.documentElement.lang = isChinese ? "zh-CN" : "en";
    document.title = strings["meta.title"];
    languageButton.querySelector("span").textContent = isChinese ? "EN" : "中文";
    document.querySelectorAll("[data-i18n]").forEach((node) => {
        node.textContent = strings[node.dataset.i18n];
    });
    // Only local translations containing intentional markup use this attribute.
    document.querySelectorAll("[data-i18n-html]").forEach((node) => {
        node.innerHTML = strings[node.dataset.i18nHtml];
    });
    for (const name of ["aria-label", "content", "alt"]) {
        const key = "data-i18n-" + name;
        document.querySelectorAll("[" + key + "]").forEach((node) => {
            node.setAttribute(name, strings[node.getAttribute(key)]);
        });
    }
    document.querySelectorAll("[data-shot]").forEach((link) => {
        const path = "./media/v3/" + link.dataset.shot + "-" + language + ".png";
        if (link.getAttribute("href") === path) return;
        link.href = path;
        link.querySelector("img").src = path;
    });
    // Keep a shared ?lang= URL in the selected language on linked pages.
    if (url.searchParams.has("lang")) {
        for (const link of document.links) {
            if (link.origin !== location.origin || !link.pathname.endsWith("/")) continue;
            if (link.getAttribute("href").startsWith("#")) continue;
            const target = new URL(link.href);
            target.searchParams.set("lang", language);
            link.href = target;
        }
    }
}

setLanguage(preferredLanguage());
languageButton.addEventListener("click", () => {
    const language = document.documentElement.lang === "en" ? "zh" : "en";
    setLanguage(language);
    if (url.searchParams.has("lang")) {
        const current = new URL(window.location.href);
        current.searchParams.set("lang", language);
        history.replaceState(null, "", current);
    }
    try {
        localStorage.setItem(languageStorageKey, language);
    } catch {
        // Switching language still works for this page.
    }
});

const tabs = Array.from(document.querySelectorAll("[data-preview-target]"));
function showPreview(index) {
    tabs.forEach((tab, position) => {
        const selected = position === index;
        tab.setAttribute("aria-selected", String(selected));
        tab.tabIndex = selected ? 0 : -1;
        document.getElementById(tab.getAttribute("aria-controls")).hidden = !selected;
    });
}

tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => showPreview(index));
    tab.addEventListener("keydown", (event) => {
        const target = {
            ArrowRight: (index + 1) % tabs.length,
            ArrowLeft: (index - 1 + tabs.length) % tabs.length,
            Home: 0,
            End: tabs.length - 1
        }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        showPreview(target);
        tabs[target].focus();
    });
});
