const menuToggle = document.querySelector("[data-menu-toggle]");
const navPanel = document.querySelector("[data-nav-panel]");
const languageToggle = document.querySelector("[data-lang-toggle]");
const previewShowcase = document.querySelector(".preview-showcase");
const previewScroller = document.querySelector("[data-preview-scroller]");
const previewSlides = Array.from(document.querySelectorAll("[data-preview-slide]"));
const previewTabs = Array.from(document.querySelectorAll("[data-preview-target]"));
const pageName = document.body.dataset.page;
const languageStorageKey = "ccf-ddl-tracker-site-lang";
const previewAutoplayDelayMs = 4500;
const previewReducedMotionQuery = typeof window.matchMedia === "function"
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

let previewAutoplayTimer = null;
let previewAutoplayPaused = false;
let previewAutoScrolling = false;

const translations = {
    en: {
        common: {
            "brand.ariaLabel": "CCF DDL Tracker home",
            "brand.logoAlt": "CCF DDL Tracker logo",
            "nav.getIt": "Get it",
            "nav.guide": "Guide",
            "nav.faq": "FAQ",
            "nav.changelog": "Changelog",
            "nav.citationTracker": "Citation Tracker",
            "nav.github": "GitHub",
            "menu.ariaLabel": "Open site navigation",
            "langToggle.ariaLabel": "Switch website language",
            "footer.privacy": "Privacy Policy"
        },
        pages: {
            home: {
                "home.preview.v30.eyebrow": "Version 3.0",
                "home.preview.v30.title": "From abstract to full paper",
                "home.preview.v30.body": "Track each submission stage alongside your own draft dates. The countdown turns yellow with less than a week left and red in the final 24 hours. Open Options to see the list and calendar together. The preview uses sample dates.",
                "home.preview.v30.imageAlt": "CCF DDL Tracker v3.0 showing the deadline list and calendar side by side with sample dates",
                "home.features.news.title": "Conference news",
                "home.features.news.item1": "Headlines rotate every six seconds. Hover to pause or follow a link to the original announcement.",
                "home.features.news.item2": "Click the speaker to pause or resume. Hide the news row in Settings.",
                "home.preview.v28.eyebrow": "Version 2.8",
                "home.preview.v28.title": "Track conferences with TBD dates",
                "home.preview.v28.body": "Search for a conference such as ICCV 2027 and add it while the deadline is still TBD. Once CCFDDL publishes a date, the same card starts counting down at the next refresh. The preview uses example dates.",
                "home.preview.v28.imageAlt": "Example ICCV 2027 card with a TBD deadline and the same card after dates are available",
                "home.preview.v27.eyebrow": "Version 2.7",
                "home.preview.v27.title": "Saved cards follow deadline changes",
                "home.preview.v27.body": "Open the popup or click Refresh to sync official deadline changes without signing in. Background checks run every six hours. The image shows the v2.6 card layout as an interface reference, using example dates.",
                "home.preview.v27.imageAlt": "v2.6 card layout reference for CCF DDL Tracker, with example dates; v2.7 adds official deadline refresh",
                "home.preview.v26.eyebrow": "Version 2.6",
                "home.preview.v26.title": "One conference. Every deadline.",
                "home.preview.v26.body": "Connect CCFDDL stars from the small account icon beside My DDLs. A compact card shows the next deadline; expand it for submission rounds, calendar actions, and individual stages. Light and dark previews use example data.",
                "home.preview.v26.imageAlt": "CCF DDL Tracker v2.6 light and dark previews showing the account icon, a compact conference card and expanded submission stages, using example dates",
                "home.features.sync.title": "Optional website-star sync",
                "home.features.sync.item1": "Click the account icon beside My deadlines and sign in with GitHub on ccfddl.com if needed.",
                "home.features.sync.item2": "Keep the site open for automatic sync. You can disconnect in Settings. Manual entries stay local.",
                "home.preview.tabsLabel": "Choose a release preview",
                "meta.title": "CCF DDL Tracker: Add and manage your deadlines in one click",
                "meta.description": "Track conference deadlines and personal milestones in Chrome with CCF DDL Tracker v3.0. See days left on your toolbar and plan your submissions on a calendar.",
                "home.subtitle": "An open source Chrome extension for tracking CCF deadlines",
                "home.release": "v3.0 · Deadline calendar and color-coded countdowns",
                "home.primaryCta": "Get Started",
                "home.preview.v25.eyebrow": "Version 2.5",
                "home.preview.v25.title": "Familiar appearance, less startup work",
                "home.preview.v25.body": "Keep the original toolbar clock and your Light / Dark settings. v2.5 schedules badges when their display changes, loads conference parsing only when you search, and recovers through independent calendar feeds when the main import source fails.",
                "home.preview.v25.imageAlt": "Illustration of CCF DDL Tracker v2.5 with the familiar light and dark interface, saved deadlines, theme settings, and local-loading retry",
                "home.preview.v24.eyebrow": "Version 2.4",
                "home.preview.v24.title": "Your deadlines, in light or dark",
                "home.preview.v24.body": "Follow your system appearance or choose Light or Dark. v2.4 reduces popup startup work, initializes time-zone settings only when needed, and offers Retry if local data loading fails, without clearing your saved deadlines.",
                "home.preview.v24.imageAlt": "Illustration of CCF DDL Tracker v2.4 light and dark appearance with theme settings and a loading retry option",
                "home.preview.eyebrow": "v2.3 layout preview",
                "home.preview.title": "Conference metadata built into the popup workflow",
                "home.preview.body": "v2.3 surfaces CCF categories and rankings while browsing imports, lets you choose which metadata appears on saved cards and calendar exports, and remembers unfinished manual entries.",
                "home.preview.imageAlt": "Preview of the CCF DDL Tracker v2.3 popup",
                "home.preview.v22.eyebrow": "Version 2.2",
                "home.preview.v22.title": "Right-click calendar actions",
                "home.preview.v22.body": "v2.2 added a right-click context menu for deadline cards, with direct export to Google Calendar and Apple-compatible .ics download.",
                "home.preview.v22.imageAlt": "Preview of the CCF DDL Tracker popup in v2.2",
                "home.preview.v21.eyebrow": "Version 2.1",
                "home.preview.v21.title": "Time zone switching that fits real submission workflows",
                "home.preview.v21.body": "v2.1 added a popup time zone selector, kept imported source time semantics intact, and made manual deadlines save against the zone you selected.",
                "home.preview.v21.imageAlt": "Preview of the CCF DDL Tracker popup in v2.1",
                "home.preview.v20.eyebrow": "Version 2.0",
                "home.preview.v20.title": "A denser popup redesign for faster deadline triage",
                "home.preview.v20.body": "v2.0 reworked the popup into a tighter layout, kept the import panel visible, added homepage links, and introduced display settings for time and date formats.",
                "home.preview.v20.imageAlt": "Preview of the CCF DDL Tracker popup in v2.0",
                "home.intro": "Import a conference once to follow the abstract, full paper and rebuttal deadlines. Add your own draft and review dates alongside them. The Chrome toolbar shows whole days until your next deadline. Open the popup to see the hours and minutes left.",
                "home.features.title": "Features",
                "home.features.focused.title": "Deadline reminders",
                "home.features.focused.item1": "The badge, countdown and calendar dots turn yellow with less than 7 days left. A red 0 on the badge means less than 24 hours remain.",
                "home.features.focused.item2": "Click a card to see every submission round and stage.",
                "home.features.focused.item3": "Use + to group your own deadlines under one title and icon.",
                "home.features.import.title": "Find a conference",
                "home.features.import.item1": "Press / to search by name or browse Most starred and Due soon. Both views use your tag settings.",
                "home.features.import.item2": "Save a conference even when its dates are TBD. The tracker checks for updates in the background every six hours.",
                "home.features.settings.title": "Language and display",
                "home.features.settings.item1": "Switch languages at the top and choose a time zone in the footer.",
                "home.features.settings.item2": "Choose System, Light or Dark and set your preferred time and date formats.",
                "home.features.calendar.title": "Calendar and export",
                "home.features.calendar.item1": "Select a day to check its deadlines. Right-click the extension icon and choose Options for a wider view.",
                "home.features.calendar.item2": "Expand a card to send a stage to Google Calendar or download an ICS file for Apple Calendar.",
                "home.note.title": "Note",
                "home.note.body": "Deadlines and preferences are stored in <code>chrome.storage.local</code>. Website-star sync is optional and uses GitHub sign-in on ccfddl.com. Manual deadlines stay local; the extension does not read or store GitHub tokens.",
                "home.warning.title": "Warning",
                "home.warning.body": "Imported deadlines are a convenience layer, not a replacement for official conference announcements. Submission schedules can change, so always verify important deadlines on the conference website before submitting.",
                "home.install.title": "Installation",
                "home.install.body": "Download v3.0 from GitHub or install the version available on the Chrome Web Store. Store updates go through a separate review.",
                "home.links.chromeWebStore": "Chrome Web Store",
                "home.links.repository": "Repository",
                "home.links.ccfddl": "CCFDDL Official Site",
                "home.install.more": "<a href=\"https://github.com/jaychempan/ccf-ddl-tracker/releases/tag/v3.0\">View the v3.0 release</a> or follow the <a href=\"./get-it/\">installation and upgrade guide</a>.",
                "home.contribution.title": "Contribution",
                "home.contribution.lead": "You are welcome to contribute to this project by:",
                "home.contribution.item1": "contributing code or opening issues on <a href=\"https://github.com/jaychempan/ccf-ddl-tracker\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub</a>",
                "home.contribution.item2": "improving the extension workflow and documentation in <a href=\"https://github.com/jaychempan/ccf-ddl-tracker/tree/main/chrome\" target=\"_blank\" rel=\"noopener noreferrer\">the Chrome extension directory</a>",
                "home.contribution.item3": "helping improve the upstream deadline source at <a href=\"https://github.com/ccfddl/ccf-deadlines\" target=\"_blank\" rel=\"noopener noreferrer\">ccfddl/ccf-deadlines</a>",
                "home.contribution.item4": "sharing feedback from real deadline-tracking workflows"
            },
            getIt: {
                "getIt.upgrade.unpacked": "<strong>Unpacked installation.</strong> Extract the ZIP and copy its contents into the existing extension folder, replacing old files in place. In <code>chrome://extensions/</code>, click Reload on the existing CCF DDL Tracker entry.",
                "getIt.upgrade.store": "<strong>Chrome Web Store.</strong> Wait for the store update to keep your data in the same installation.",
                "getIt.upgrade.check": "Open the popup and look for v3.0 next to the title. Refresh any open ccfddl.com tabs before syncing stars.",
                "getIt.upgrade.title": "Already using the extension?",
                "getIt.upgrade.body": "<strong>Do not uninstall your current extension.</strong> Uninstalling can erase local deadlines and settings. An unpacked copy uses separate storage from the store version.",
                "meta.title": "CCF DDL Tracker｜Get it",
                "meta.description": "Get CCF DDL Tracker v3.0 from GitHub. Install the Chrome extension or upgrade an unpacked copy while retaining your local deadlines.",
                "getIt.title": "Get CCF DDL Tracker",
                "getIt.intro": "Install the extension from the Chrome Web Store or download the ZIP from GitHub and load it unpacked.",
                "getIt.release.title": "Current Version",
                "getIt.release.body": "Get v3.0 as a ZIP from GitHub Releases. Chrome Web Store updates are reviewed separately, so the store may show an earlier version.",
                "getIt.links.chromeWebStore": "Chrome Web Store",
                "getIt.links.zip": "Download v3.0.0 (ZIP)",
                "getIt.note.title": "Note",
                "getIt.note.body": "The primary supported target is Chrome. Other Chromium-based browsers may work if they support Manifest V3 extension loading, but Chrome is the main distribution path.",
                "getIt.unpack.title": "Load Unpacked",
                "getIt.unpack.body": "Extract the ZIP first, or use a local copy of the repository.",
                "getIt.unpack.step1": "Open <code>chrome://extensions/</code>.",
                "getIt.unpack.step2": "Enable <code>Developer mode</code>.",
                "getIt.unpack.step3": "Click <code>Load unpacked</code>.",
                "getIt.unpack.step4": "Select the extracted folder containing <code>manifest.json</code>, or the repository’s <code>chrome/</code> directory.",
                "getIt.unpack.step5": "Pin the extension icon to the toolbar and click it to open the popup.",
                "getIt.resources.title": "Project Resources",
                "getIt.links.repository": "Repository",
                "getIt.links.chromeReadme": "Chrome README",
                "getIt.links.ccfddl": "CCFDDL Official Site",
                "getIt.source.title": "Need the Source?",
                "getIt.source.body": "Browse the repository, open issues, or submit pull requests if you want to help improve the extension or the surrounding documentation."
            },
            guide: {
                "guide.filter.title": "Filter Your Deadlines",
                "guide.filter.body": "Under My deadlines, choose Next 7 days for upcoming cards, TBD for cards awaiting a date or Past for finished cards. All restores the full list. A conference with several stages is grouped by its next deadline. <a href=\"../media/v3/list-en.png\" target=\"_blank\" rel=\"noopener noreferrer\">View screenshot</a>",
                "guide.agenda.title": "Browse the Deadline Calendar",
                "guide.agenda.body": "In the popup, click the calendar icon beside My deadlines. Choose a date to see that day’s deadlines in your display time zone. Select All dates to clear the filter. Today returns to the current month and clears the selection. <a href=\"../media/v3/calendar-en.png\" target=\"_blank\" rel=\"noopener noreferrer\">View screenshot</a>",
                "guide.agenda.dots": "Calendar dots use the same colors as list icons and countdowns. Each dot shows the next deadline on that day. Red means less than 24 hours remain, yellow means at least 24 hours but less than 7 days, and blue means 7 days or more. Gray means all deadlines that day have passed. TBD stages appear once a date is available.",
                "guide.tags": "Search results and saved cards share your conference tag settings. You can search as soon as the catalog loads, even while star counts are loading. The catalog and public star counts each refresh on the next search after 24 hours. If the main source fails, the tracker tries the Chinese and English ICS feeds. Entries without an edition ID stay separate and local.",
                "guide.refresh.title": "Choose What to Refresh",
                "guide.refresh.home": "Click Refresh beside My deadlines to bypass the cache, even before opening search. This updates the catalog, public star counts and rankings, checks imported dates, TBD stages and tags, and refreshes news and personal stars if enabled.",
                "guide.refresh.search": "Click the refresh icon in the search field to bypass the cache and update only the public catalog, tags, star counts and result order.",
                "guide.refresh.account": "Click the connected account icon to sync your personal website stars only.",
                "guide.refresh.status": "The button beside My deadlines briefly shows ✓ when all updates succeed. If a source fails, the tracker shows a notice and keeps the last available data for that source.",
                "guide.customize.news": "When there are multiple headlines, the news below search advances every six seconds by default. Hover to pause, click the speaker to pause or resume, or use the arrow to advance. Click a linked headline to read the source. Turn off Show conference news in Settings to hide the row. <a href=\"../media/v3/dark-en.png\" target=\"_blank\" rel=\"noopener noreferrer\">View screenshot</a>",
                "guide.cards.title": "One Card per Conference Edition",
                "guide.cards.body": "A conference card counts down to the next stage. Expand it to see all stages and submission rounds. Removing a stage hides it locally. Choose Remove at the bottom to delete all saved stages for the edition. <a href=\"../media/v3/stages-en.png\" target=\"_blank\" rel=\"noopener noreferrer\">View screenshot</a>",
                "guide.sync.title": "Connect Your CCFDDL Stars",
                "guide.sync.step1": "Click the account icon beside My deadlines. If a signed-in ccfddl.com tab is already open, the extension connects directly. Otherwise, sign in with GitHub on the site that opens.",
                "guide.sync.step2": "Keep that website tab open. The first sync merges your stars and imports upcoming stages, including those marked TBD. Stars sync every 15 minutes. Opening the tracker triggers a sync only if the interval has elapsed. Opening the CCFDDL website or adding or removing a conference in the tracker triggers an immediate sync.",
                "guide.sync.step3": "Once connected, click the account icon to sync personal stars alone or hover to see status. Uncheck Sync website stars in Settings to disconnect. Refresh the website to see extension changes.",
                "guide.sync.removal": "With sync enabled, removing a conference or its last saved stage removes its website star. Removing a star on the website removes the linked stages in the tracker. Manual deadlines and older imports without an edition ID stay local. Re-add a conference from the current import list to link it.",
                "guide.sync.recovery": "Offline changes are saved for retry. If you switch website accounts, disconnect and reconnect to resume sync. Stars missing from the CCFDDL catalog remain on the website.",
                "meta.title": "CCF DDL Tracker｜Guide",
                "meta.description": "Guide for using the CCF DDL Tracker Chrome extension.",
                "guide.title": "Guide",
                "guide.tbd.title": "Track a TBD Deadline",
                "guide.tbd.body": "Search by name and year with or without a space, such as ICCV2027 or ICCV 2027, then click Add conference. You can track TBD deadlines for this year’s and future editions. A TBD stage has no countdown, does not affect the toolbar badge, and cannot be exported to a calendar. Once CCFDDL publishes dates, the next refresh updates the card and adds new stages for that edition.",
                "guide.deadlineSync.title": "Keep saved deadlines up to date",
                "guide.deadlineSync.body": "Opening the popup checks imported deadlines, including TBD entries, at most once an hour. Background checks run independently every six hours. Click Refresh beside My deadlines to check the public CCFDDL catalog immediately. No sign-in or website tab is required. The extension links older entries when it finds a unique match. It keeps saved dates when the match is ambiguous, the date is unavailable or the network fails. Re-add an unmatched conference to link it. Manual deadlines stay as entered.",
                "guide.intro": "Start with the Chrome popup in CCF DDL Tracker v3.0. Learn how to find a conference, track its stages and plan around other deadlines.",
                "guide.badge.title": "Read the Countdown and Toolbar Badge",
                "guide.badge.body": "The toolbar badge shows whole days until the next confirmed deadline, even when you filter the list. The background is blue for 7 days or more and yellow for 1 to 6 full days. With less than 24 hours left, the badge shows 0 on red. Past and TBD stages are excluded. The badge updates after edits, at day-count changes and when a deadline passes. Browser sleep can delay updates.",
                "guide.openPopup.title": "Open the Popup or a Wider View",
                "guide.openPopup.body": "Pin the extension and click its toolbar icon. For more room, right-click the icon and choose Options. A wide tab shows the list and calendar side by side using the same saved deadlines. <a href=\"../media/v3/wide-en.png\" target=\"_blank\" rel=\"noopener noreferrer\">View screenshot</a>",
                "guide.manual.title": "Add a Deadline Manually",
                "guide.manual.body": "Click + next to the search box, enter a title, date, time and optional link, then pick one of eight icons. Choose Add another stage to enter multiple deadlines at once. To add dates later, choose Add stage on a saved manual deadline or group. Check the time zone before saving. <a href=\"../media/v3/manual-en.png\" target=\"_blank\" rel=\"noopener noreferrer\">View screenshot</a>",
                "guide.import.title": "Import Conferences from CCFDDL",
                "guide.import.body": "Click the search box or press / and enter a conference name or year. Leave the field empty to browse Most starred or Due soon. Expand a result to review the submission rounds, then choose Add conference to save that edition’s stages, source time zones and official links. Press Esc to close search. <a href=\"../media/v3/search-en.png\" target=\"_blank\" rel=\"noopener noreferrer\">View screenshot</a>",
                "guide.calendar.title": "Add a Deadline to Calendar",
                "guide.calendar.body": "Right-click the date on a card to export it. To choose another stage, expand the conference or custom group and click the stage’s calendar icon. Choose Google Calendar, Apple / iCloud Calendar (.ics) or Download ICS file.",
                "guide.tip.title": "Tip",
                "guide.tip.body": "Imported deadlines are helpful for discovery, but you should still confirm the final submission schedule on the official conference website.",
                "guide.customize.title": "Customize the Display",
                "guide.customize.item1": "Switch between Chinese and English in the upper right. The gear next to the language button opens Settings.",
                "guide.customize.item2": "Click the time zone in the footer. Search for Shanghai, Asia/Shanghai or UTC+8 to find the default zone. Choosing a zone updates both the list and calendar immediately and saves your preference. <a href=\"../media/v3/timezone-en.png\" target=\"_blank\" rel=\"noopener noreferrer\">View screenshot</a>",
                "guide.customize.item3": "Choose a 24-hour or 12-hour clock. Enable Show hours and minutes in countdowns for more detail.",
                "guide.customize.item4": "Choose whether the year or month comes first in dates.",
                "guide.customize.item5": "Choose System (default), Light, or Dark appearance. Your saved choice loads asynchronously when the popup opens, so system colors may appear briefly.",
                "guide.links.title": "Open Official Conference Sites",
                "guide.links.body": "Click a conference or custom group card to show or hide its deadlines. A linked title opens the website.",
                "guide.storage.title": "Storage Model",
                "guide.storage.body": "Deadlines and preferences are saved in <code>chrome.storage.local</code>. Optional sync shares conference stars with ccfddl.com. Manual deadlines stay local. Disconnecting keeps local deadlines and website stars and cancels pending sync operations."
            },
            faq: {
                "faq.q17": "How do I update without losing my deadlines?",
                "faq.a17": "Keep the original installation. Store users can wait for the store update. For an unpacked copy, replace the files in the same folder and reload the existing entry. See <a href=\"../get-it/#upgrade\">upgrade instructions</a>.",
                "faq.q15": "Why does the calendar show a different day from the conference website?",
                "faq.a15": "The calendar uses your display time zone. A late-night deadline may fall on the following day in another zone. Click the time zone in the footer to choose a zone or search by city or time zone name. Changing the display time zone keeps the deadline at the same instant.",
                "faq.q16": "How can I view the list and calendar together?",
                "faq.a16": "Right-click the extension icon and choose Options. Widen the tab until both views fit. In the popup, click the calendar icon beside My deadlines and choose a date to filter the list.",
                "faq.q14": "Why does the toolbar badge show a red 0?",
                "faq.a14": "The nearest deadline is less than 24 hours away. The badge counts whole days, so it can show 0 before the deadline passes. Open the popup to check the exact time. The reminder is visual and sends no system notification.",
                "faq.q18": "How often do headlines update, and why does rotation sometimes pause?",
                "faq.a18": "While the list is visible, the tracker fetches news from GitHub and caches it for six hours. It retries failed requests after 30 minutes. Click Refresh beside My deadlines to check now. With multiple active stories, headlines rotate every six seconds by default. Hovering, keyboard focus or a system preference for reduced motion pauses rotation. Use the right arrow to advance manually.",
                "faq.q13": "Can I add a conference if its deadline is TBD?",
                "faq.a13": "Yes. Search at the top of the popup and choose Add conference. Once CCFDDL provides a date, the next refresh adds the stage to the calendar and enables exports. Click Refresh to check now.",
                "faq.q10": "How do I connect my GitHub login and website stars?",
                "faq.a10": "Click the account icon beside My deadlines and sign in with GitHub on ccfddl.com. Keep that tab open. Your conference stars sync every 15 minutes and immediately when you open CCFDDL or add or remove a conference in the extension. No token is required. Disconnect in Settings.",
                "faq.q11": "Why are several deadlines combined into one card?",
                "faq.a11": "Stages from the same conference edition share a card. Expand it to see all rounds and export any stage with a confirmed date. A website star represents the whole edition.",
                "faq.q12": "What if adding or deleting a conference fails after upgrading?",
                "faq.a12": "After an unpacked upgrade, the old background process may still be running. Reload the extension from its recovery button or the browser’s extension manager, then reopen the popup. If you are unsure whether a save succeeded, refresh the list before trying again. Reloading keeps your local data.",
                "meta.title": "CCF DDL Tracker｜FAQ",
                "meta.description": "Frequently asked questions about CCF DDL Tracker.",
                "faq.title": "FAQ",
                "faq.q1": "Where are my deadlines stored?",
                "faq.a1": "Deadlines and preferences are stored in <code>chrome.storage.local</code>. You can sync conference stars through a signed-in ccfddl.com tab. Manual deadlines stay local.",
                "faq.q2": "Where do imported conferences come from?",
                "faq.a2": "Imports use the CCFDDL catalog over HTTPS. The data comes from the <a href=\"https://github.com/ccfddl/ccf-deadlines\" target=\"_blank\" rel=\"noopener noreferrer\">ccfddl/ccf-deadlines</a> project. If the main source fails, the tracker tries the Chinese and English ICS feeds with a 10-second timeout per request.",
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
                "faq.a9": "The tracker recalculates the badge when you change a deadline. It updates again when the whole-day count changes or a deadline passes. Browser sleep can delay updates.",
                "faq.q8": "What if the popup gets stuck or does not open?",
                "faq.a8": "If a local read fails or takes more than 3 seconds, click Retry. If the popup does not open, right-click the extension icon and choose Options to use the tracker in a tab. If this happens repeatedly, record the browser and extension versions and any console errors."
            },
            privacy: {
                "privacy.searchCache": "The extension caches trackable stages from the public catalog and public star counts in <code>chrome.storage.local</code> across browser restarts. Each stays valid for 24 hours after the last successful download. The next search requests an update for any expired data. Manual refresh bypasses the cache. The cache excludes search terms, personal stars, login details and manual entries.",
                "privacy.news": "When Show conference news is on (the default), the extension fetches public headlines from raw.githubusercontent.com while the list is visible. It caches them locally for six hours and retries failed requests after 30 minutes. It sends no saved deadlines, account details or cookies with this request. Turn the option off in Settings to stop news requests.",
                "privacy.site": "This website saves your language choice in local storage in your browser. The website loads fonts from Google Fonts.",
                "privacy.sync.title": "Your Sync Choices",
                "privacy.sync.body": "Sync is off until you connect it. You can disconnect in Settings at any time. Disconnecting retains local deadlines and existing website stars, clears the extension’s sync account/state and cancels pending sync operations. It does not delete your CCFDDL account or sign you out of the website. Website stars and GitHub sign-in are handled by those services under their own policies.",
                "meta.title": "CCF DDL Tracker｜Privacy Policy",
                "meta.description": "Privacy policy for CCF DDL Tracker.",
                "privacy.title": "Privacy Policy",
                "privacy.effectiveDate": "Updated December 16, 2026",
                "privacy.summary": "<strong>Deadline tracking works locally without an account. Optional conference-star sync uses GitHub sign-in on ccfddl.com.</strong>",
                "privacy.local.title": "Local Storage",
                "privacy.local.body": "The extension stores saved deadlines, imported conferences, hidden stages and display preferences in <code>chrome.storage.local</code> in your browser profile. Optional star sync also stores your GitHub login, pending conference IDs and sync status locally.",
                "privacy.sources.title": "External Data Sources",
                "privacy.sources.body": "The extension requests the public CCFDDL catalog over HTTPS to import conferences and check saved dates, including TBD entries. The popup checks at most once an hour. Background checks run every six hours. Clicking Refresh checks immediately. These checks send no login credentials. Imports can also use fallback ICS feeds. Search can reuse the public catalog from deadline checks, so it adds no startup requests. The extension requests sitewide star counts by edition from ccfddl.com/api/bootstrap as needed during search. Clicking Refresh beside My deadlines also requests these counts, even if you haven’t opened search. The anonymous request omits cookies, account details, search terms and saved deadlines. If you enable star sync, the extension uses a signed-in ccfddl.com tab to read your login and conference stars, send star changes and fetch conference dates. It never reads or stores GitHub tokens or uploads manual deadlines.",
                "privacy.analytics.title": "Analytics",
                "privacy.analytics.body": "The extension has no project-hosted analytics or telemetry. Core deadline tracking works without an account. Optional star sync communicates with ccfddl.com using your website session.",
                "privacy.links.title": "Third-Party Links",
                "privacy.links.body": "The extension and this website may link to third-party sites such as conference homepages, GitHub repositories, or the Chrome Web Store. Those services have their own privacy policies and terms.",
                "privacy.changes.title": "Changes",
                "privacy.changes.body": "If this policy changes, the updated version will be published on this page.",
                "privacy.contact.title": "Contact",
                "privacy.contact.body": "For questions about the project, open an issue on <a href=\"https://github.com/jaychempan/ccf-ddl-tracker\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub</a>."
            },
            changelog: {
                "changelog.v30.title": "v3.0",
                "changelog.v30.subtitle": "Submission stages, calendar and countdown reminders · December 16, 2026",
                "changelog.v30.item1": "Search with / and go back with Esc. Most starred and Due soon share a compact layout and tag preferences. Search as soon as the catalog loads, even before public star counts arrive. Search refresh bypasses the 24-hour cache for the catalog and counts.",
                "changelog.v30.item2": "Click a card to see every round and stage. The list now shows counts for All, Next 7 days, TBD and Past.",
                "changelog.v30.item3": "Pick a date on the calendar to see deadlines in your display time zone. Open Options in a wide tab to see the list and calendar side by side.",
                "changelog.v30.item4": "The toolbar badge follows the countdown colors. It turns yellow with less than 7 days left and shows 0 on red with less than 24 hours left. Past and TBD stages do not trigger reminders.",
                "changelog.v30.item5": "Switch languages in the upper right. Click the time zone in the footer to choose a zone or search by city or time zone name. No additional extension permissions are required.",
                "changelog.v30.item6": "Optional headlines rotate every six seconds below search, link to original announcements and expire automatically. While the list is visible, the tracker caches GitHub headlines for six hours and retries failed requests after 30 minutes.",
                "changelog.v30.item7": "Opening the tracker checks imported dates at most once an hour. Background checks still run every six hours. Optional website star sync runs every 15 minutes. Refresh beside My deadlines updates dates, the catalog and public star counts, plus news and personal stars if enabled.",
                "changelog.v30.item8": "Use + to group custom deadlines under one title, icon and link. Choose from eight icons and add stages to existing cards.",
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
                "changelog.v101.item3": "Corrected same-day deadlines to display 0 days."
            }
        }
    },
    zh: {
        common: {
            "brand.ariaLabel": "CCF DDL Tracker 首页",
            "brand.logoAlt": "CCF DDL Tracker 标志",
            "nav.getIt": "获取",
            "nav.guide": "指南",
            "nav.faq": "常见问题",
            "nav.changelog": "更新日志",
            "nav.citationTracker": "Citation Tracker",
            "nav.github": "GitHub",
            "menu.ariaLabel": "打开网站导航",
            "langToggle.ariaLabel": "切换网站语言",
            "footer.privacy": "隐私政策"
        },
        pages: {
            home: {
                "home.preview.v30.eyebrow": "版本 3.0",
                "home.preview.v30.title": "从摘要提交到全文投稿",
                "home.preview.v30.body": "把会议节点和自己的写作计划放在同一张月历上。剩余不足 7 天时倒计时变黄，不足 24 小时变红。右键扩展图标打开「选项」，即可并排查看列表和月历。图中日期为示例。",
                "home.preview.v30.imageAlt": "CCF DDL Tracker v3.0 并排显示截止日期列表与月历，使用示例日期",
                "home.features.news.title": "会议新闻",
                "home.features.news.item1": "多条新闻每 6 秒轮播一次。鼠标悬停暂停，点击带链接的标题查看原文。",
                "home.features.news.item2": "点小喇叭暂停或恢复轮播，也可以在设置里关闭新闻栏。",
                "home.preview.v28.eyebrow": "版本 2.8",
                "home.preview.v28.title": "日期待定也能先添加",
                "home.preview.v28.body": "搜索 ICCV 2027，即使截止时间标为 TBD，也可以先把会议加入列表。CCFDDL 公布日期后，卡片会在下次刷新时显示倒计时。图中日期为示例。",
                "home.preview.v28.imageAlt": "ICCV 2027 示例卡片，左侧显示 TBD，右侧在日期公布后显示倒计时",
                "home.preview.v27.eyebrow": "版本 2.7",
                "home.preview.v27.title": "官网改期，已存卡片同步更新",
                "home.preview.v27.body": "打开插件或点击刷新，即可同步官网最新截止时间，无需登录。后台每 6 小时检查一次。图片保留 v2.6 卡片布局作为界面参考，日期为示例。",
                "home.preview.v27.imageAlt": "CCF DDL Tracker v2.6 卡片布局参考，日期为示例；v2.7 新增官网截止时间更新",
                "home.preview.v26.eyebrow": "版本 2.6",
                "home.preview.v26.title": "一场会议，一张卡片",
                "home.preview.v26.body": "在“我的截止日期”旁点击小账号图标，连接 CCFDDL 收藏。精简卡片展示最近节点，展开即可查看投稿轮次、各阶段日期并添加日历。浅色与深色预览使用示例数据。",
                "home.preview.v26.imageAlt": "CCF DDL Tracker v2.6 浅色与深色预览，展示小账号入口、简约会议卡片和展开后的投稿节点，日期为示例",
                "home.features.sync.title": "可选的网站收藏同步",
                "home.features.sync.item1": "点击“我的截止日期”右侧账号图标，按需在 ccfddl.com 使用 GitHub 登录。",
                "home.features.sync.item2": "保留网站标签页即可自动同步，可在设置中断开。手动添加的项目保存在本地。",
                "home.preview.tabsLabel": "选择版本预览",
                "meta.title": "CCF DDL Tracker: 一键添加和管理你的截止日期",
                "meta.description": "用 CCF DDL Tracker v3.0 在 Chrome 里管理会议投稿和个人计划。工具栏显示剩余天数，月历展示各轮投稿节点。",
                "home.subtitle": "一个用于跟踪 CCF 截稿日期的开源 Chrome 扩展",
                "home.release": "v3.0 · 截止日历与三色倒计时",
                "home.primaryCta": "开始使用",
                "home.preview.v25.eyebrow": "版本 2.5",
                "home.preview.v25.title": "保持熟悉外观，减少启动工作",
                "home.preview.v25.body": "保留原有工具栏时钟和浅色 / 深色设置。v2.5 在角标显示变化时安排更新，搜索会议时才加载解析器；主导入源失败时，可通过独立的日历备用源恢复。",
                "home.preview.v25.imageAlt": "CCF DDL Tracker v2.5 界面示意，展示熟悉的浅色和深色界面、已保存截止日期、外观设置与本地加载重试",
                "home.preview.v24.eyebrow": "2.4 版本",
                "home.preview.v24.title": "白天与夜晚，都能清楚查看截止日期",
                "home.preview.v24.body": "外观可跟随系统，也可固定为浅色或深色。v2.4 减少弹窗启动工作量，时区设置按需加载；本地数据读取失败时提供重试，不会清空已保存的截止日期。",
                "home.preview.v24.imageAlt": "CCF DDL Tracker v2.4 浅色与深色界面示意，展示外观设置和加载失败重试入口",
                "home.preview.eyebrow": "v2.3 布局预览",
                "home.preview.title": "把会议分类和等级放进 popup 工作流",
                "home.preview.body": "v2.3 在浏览导入会议时展示 CCF 分类和等级，可自定义哪些元信息显示在已保存卡片和日历导出中，并能恢复未完成的手动新增草稿。",
                "home.preview.imageAlt": "CCF DDL Tracker v2.3 弹窗预览图",
                "home.preview.v22.eyebrow": "2.2 版本",
                "home.preview.v22.title": "右键日历操作",
                "home.preview.v22.body": "v2.2 新增右键菜单，可直接将截止日期导出到 Google 日历或下载 Apple 兼容的 .ics 文件。",
                "home.preview.v22.imageAlt": "CCF DDL Tracker v2.2 弹窗预览图",
                "home.preview.v21.eyebrow": "2.1 版本",
                "home.preview.v21.title": "时区切换终于更贴近真实投稿工作流",
                "home.preview.v21.body": "v2.1 新增 popup 时区选择器，保留导入会议的原始时区语义，也让手动添加的截止日期按你当前选择的时区保存。",
                "home.preview.v21.imageAlt": "CCF DDL Tracker v2.1 弹窗预览图",
                "home.preview.v20.eyebrow": "2.0 版本",
                "home.preview.v20.title": "更紧凑的 popup 改版，让筛选截止日期更快",
                "home.preview.v20.body": "v2.0 重构了 popup 布局，让导入面板默认常驻，保留会议官网链接，并加入时间格式和日期顺序设置。",
                "home.preview.v20.imageAlt": "CCF DDL Tracker v2.0 弹窗预览图",
                "home.intro": "导入一届会议，就能跟踪摘要、全文和 Rebuttal 等节点，也可以加上初稿、合作者反馈和终稿的时间。Chrome 工具栏显示离最近一次截止还有几天，点开弹窗就能看到剩余的小时和分钟。",
                "home.features.title": "功能特性",
                "home.features.focused.title": "倒计时提醒",
                "home.features.focused.item1": "剩余不足 7 天时，徽标、倒计时和日历圆点变黄。不足 24 小时，徽标显示红底白字的 0。",
                "home.features.focused.item2": "点开会议卡片，查看各轮次和时间节点。",
                "home.features.focused.item3": "点击「＋」，给自己的多个节点设置同一个标题和图标。",
                "home.features.import.title": "搜索和导入会议",
                "home.features.import.item1": "按 / 搜会议，或按「最多收藏」「最近截止」浏览。两种排序共用标签设置。",
                "home.features.import.item2": "日期待定的会议也能先保存。后台每 6 小时检查一次，公布时间后自动补齐。",
                "home.features.settings.title": "语言和显示",
                "home.features.settings.item1": "右上角切换中英文，点底栏时区即可按城市搜索并切换。",
                "home.features.settings.item2": "外观可跟随系统，或选择浅色、深色。日期顺序和时间格式也能调整。",
                "home.features.calendar.title": "截止日历与导出",
                "home.features.calendar.item1": "选择日期查看当天节点。右键扩展图标，选择「选项」可在宽屏下并排看列表和月历。",
                "home.features.calendar.item2": "展开卡片，可将单个节点添加到 Google 日历或导出为 Apple 日历支持的 ICS 文件。",
                "home.note.title": "说明",
                "home.note.body": "截止日期和偏好保存在 <code>chrome.storage.local</code> 中。网站收藏同步可选，通过 ccfddl.com 的 GitHub 登录连接。手动 DDL 保留在本地，扩展不读取或保存 GitHub Token。",
                "home.warning.title": "提醒",
                "home.warning.body": "导入的截止日期只是便捷信息层，不应替代官方会议公告。投稿时间可能变动，因此在正式提交前，请务必到会议官网核实重要截止日期。",
                "home.install.title": "安装方式",
                "home.install.body": "可在 GitHub 下载 v3.0 安装包，或安装 Chrome 应用商店当前提供的版本。商店更新需单独审核。",
                "home.links.chromeWebStore": "Chrome 应用商店",
                "home.links.repository": "代码仓库",
                "home.links.ccfddl": "CCFDDL 官网",
                "home.install.more": "<a href=\"https://github.com/jaychempan/ccf-ddl-tracker/releases/tag/v3.0\">查看 v3.0 发布说明</a>，或阅读<a href=\"./get-it/\">安装与升级指南</a>。",
                "home.contribution.title": "参与贡献",
                "home.contribution.lead": "欢迎通过以下方式参与这个项目：",
                "home.contribution.item1": "在 <a href=\"https://github.com/jaychempan/ccf-ddl-tracker\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub</a> 上提交代码或反馈问题",
                "home.contribution.item2": "完善 <a href=\"https://github.com/jaychempan/ccf-ddl-tracker/tree/main/chrome\" target=\"_blank\" rel=\"noopener noreferrer\">Chrome 扩展目录</a>中的工作流和文档",
                "home.contribution.item3": "帮助改进上游截止日期数据源 <a href=\"https://github.com/ccfddl/ccf-deadlines\" target=\"_blank\" rel=\"noopener noreferrer\">ccfddl/ccf-deadlines</a>",
                "home.contribution.item4": "分享真实使用场景中的截止日期跟踪反馈"
            },
            getIt: {
                "getIt.upgrade.unpacked": "<strong>手动安装</strong>　解压 ZIP，用解压后的文件覆盖原加载目录中的同名文件，在 <code>chrome://extensions/</code> 找到原来的 CCF DDL Tracker，点击“重新加载”。",
                "getIt.upgrade.store": "<strong>商店安装</strong>　等待商店自动更新，即可继续使用原来的数据。",
                "getIt.upgrade.check": "打开弹窗，确认标题旁显示 v3.0。同步收藏前，先刷新已打开的 ccfddl.com 标签页。",
                "getIt.upgrade.title": "已经装过扩展？",
                "getIt.upgrade.body": "<strong>请勿卸载旧版。</strong>卸载可能清除本地截止日期和设置。手动加载的版本与商店版使用各自独立的存储空间。",
                "meta.title": "CCF DDL Tracker｜获取",
                "meta.description": "从 GitHub 下载 CCF DDL Tracker v3.0。在 Chrome 手动安装扩展，或在保留本地数据的情况下升级原有版本。",
                "getIt.title": "获取 CCF DDL Tracker",
                "getIt.intro": "可从 Chrome 应用商店安装扩展，或从 GitHub 下载 ZIP，在浏览器里加载已解压的扩展程序。",
                "getIt.release.title": "当前版本",
                "getIt.release.body": "GitHub Releases 已提供 v3.0 安装包。Chrome 应用商店单独审核，商店可能仍提供上一版本。",
                "getIt.links.chromeWebStore": "Chrome 应用商店",
                "getIt.links.zip": "下载 v3.0.0 (ZIP)",
                "getIt.note.title": "说明",
                "getIt.note.body": "当前主要支持的目标浏览器是 Chrome。只要支持 Manifest V3 扩展加载，其他 Chromium 内核浏览器理论上也可能可用，但 Chrome 仍是主要分发渠道。",
                "getIt.unpack.title": "加载未打包版本",
                "getIt.unpack.body": "请先解压下载的 ZIP 安装包，也可以使用已下载的仓库源码。",
                "getIt.unpack.step1": "打开 <code>chrome://extensions/</code>。",
                "getIt.unpack.step2": "启用 <code>开发者模式</code>。",
                "getIt.unpack.step3": "点击 <code>加载已解压的扩展程序</code>。",
                "getIt.unpack.step4": "选择解压后包含 <code>manifest.json</code> 的文件夹。如果使用仓库源码，选择 <code>chrome/</code> 目录。",
                "getIt.unpack.step5": "将扩展图标固定到工具栏，然后点击图标打开弹窗。",
                "getIt.resources.title": "项目资源",
                "getIt.links.repository": "代码仓库",
                "getIt.links.chromeReadme": "Chrome README",
                "getIt.links.ccfddl": "CCFDDL 官网",
                "getIt.source.title": "想看源码？",
                "getIt.source.body": "如果你想帮助改进扩展或配套文档，可以浏览仓库、提交 issue，或者发起 pull request。"
            },
            guide: {
                "guide.filter.title": "筛选截止日期",
                "guide.filter.body": "在“我的截止日期”下选择“7 天内”“待定”或“已结束”，查看对应的卡片。点击“全部”恢复完整列表。多阶段会议按下一个截止节点归类。 <a href=\"../media/v3/list-zh.png\" target=\"_blank\" rel=\"noopener noreferrer\">查看截图</a>",
                "guide.agenda.title": "查看截止日历",
                "guide.agenda.body": "在弹窗中点击“我的截止日期”旁的日历图标。选择日期，即可按当前显示时区查看当天的截止节点。点击“全部日期”可以清除筛选，点击“今天”可回到本月并清除选择。 <a href=\"../media/v3/calendar-zh.png\" target=\"_blank\" rel=\"noopener noreferrer\">查看截图</a>",
                "guide.agenda.dots": "月历圆点与列表图标、倒计时采用相同配色。圆点按当天最近一个未截止的节点着色。剩余不足 24 小时为红色，满 24 小时但不足 7 天为黄色，满 7 天为蓝色。当天节点全部结束后，圆点变灰。待定节点在日期确定后才会出现在月历上。",
                "guide.tags": "搜索结果和已保存卡片共用设置中的会议标签。目录加载后即可搜索，无需等待收藏数。会议目录和公开收藏数分别缓存 24 小时，过期后在下次搜索时更新。如果主数据源不可用，扩展会尝试中英文 ICS 备用源。没有届次 ID 的 ICS 条目保留为独立的本地条目。",
                "guide.refresh.title": "选择刷新范围",
                "guide.refresh.home": "点击“我的截止日期”旁的刷新按钮，无需先打开搜索框。扩展会绕过缓存，更新会议目录、公开收藏数和排序，检查已导入会议的日期、待定节点和标签。若已开启会议新闻或网站收藏同步，也会一并更新。",
                "guide.refresh.search": "搜索框内的刷新按钮会绕过缓存，只更新公开会议资料、标签、收藏数和排序，不同步个人收藏。",
                "guide.refresh.account": "点击已连接的账号图标，单独同步个人网站收藏。",
                "guide.refresh.status": "全部更新成功后，“我的截止日期”旁的按钮会短暂显示 ✓。部分更新失败时，扩展会提示，并为失败的项目保留上次结果。",
                "guide.customize.news": "有多条会议新闻时，搜索框下方默认每 6 秒切换一条。悬停可暂停，点击小喇叭可暂停或继续，点击箭头可切到下一条。点击带链接的标题查看原文。在设置中关闭“显示会议新闻”即可隐藏整行。 <a href=\"../media/v3/dark-zh.png\" target=\"_blank\" rel=\"noopener noreferrer\">查看截图</a>",
                "guide.cards.title": "同届会议合并显示",
                "guide.cards.body": "会议卡片按下一个节点倒计时。展开可查看各阶段及投稿轮次。移除单个节点会在本地隐藏该阶段，点击底部的“移除”可删除该届所有已保存节点。 <a href=\"../media/v3/stages-zh.png\" target=\"_blank\" rel=\"noopener noreferrer\">查看截图</a>",
                "guide.sync.title": "连接 CCFDDL 收藏",
                "guide.sync.step1": "点击“我的截止日期”旁的账号图标。如果已打开并登录 ccfddl.com，扩展会直接连接。否则，请在打开的网站上使用 GitHub 登录。",
                "guide.sync.step2": "请保留该网站标签页。首次连接会合并双方收藏，导入尚未到期和标为 TBD 的节点。收藏每 15 分钟自动同步一次。打开弹窗时，只有距上次同步已满 15 分钟才会自动同步。打开 CCFDDL 网站或在扩展中增删会议会立即同步。",
                "guide.sync.step3": "连接后点击账号图标可单独同步个人收藏，悬停可查看状态。在设置中取消勾选“同步网站收藏”即可断开。网站可能需要刷新后才显示扩展中的修改。",
                "guide.sync.removal": "开启同步后，移除整届会议或最后一个已保存节点会取消网站收藏。网站取消收藏也会移除关联的本地节点。手动添加的日期和没有届次 ID 的旧导入条目保留在本地。从当前导入列表重新添加会议可建立关联。",
                "guide.sync.recovery": "离线修改会保留，联网后重试。切换网站账号后，需断开并重新连接才能恢复同步。在 CCFDDL 数据中找不到对应届次的收藏会保留在网站上。",
                "meta.title": "CCF DDL Tracker｜使用指南",
                "meta.description": "CCF DDL Tracker Chrome 扩展使用指南。",
                "guide.title": "使用指南",
                "guide.tbd.title": "跟踪待定的截止时间",
                "guide.tbd.body": "在导入区搜索 ICCV2027 或 ICCV 2027，点击“添加会议”。当年及以后的会议可以提前追踪待定日期。标为 TBD 的节点暂不显示倒计时，不影响工具栏角标，也不能导出到日历。CCFDDL 公布日期后，下次刷新时原卡片会自动更新，并补齐同届新节点。",
                "guide.deadlineSync.title": "更新已保存的截止时间",
                "guide.deadlineSync.body": "打开弹窗时，扩展每小时最多检查一次已导入的截止日期（含待定节点）。后台每 6 小时独立检查一次。点击“我的截止日期”旁的刷新按钮可立即检查 CCFDDL 公开数据。无需登录或保留网站标签页。旧版条目能唯一匹配时会自动关联，无法唯一匹配、暂无日期或网络失败时保留原值。无法关联的会议可从最新列表重新添加。手动添加的截止日期保持不变。",
                "guide.intro": "用 CCF DDL Tracker v3.0 找到目标会议，跟踪投稿节点，把自己的任务排进日历。",
                "guide.badge.title": "查看倒计时与工具栏徽标",
                "guide.badge.body": "工具栏徽标显示最近一个截止节点的剩余整天数，不受列表筛选影响。剩余 7 天及以上用蓝底，剩余 1 至 6 个整天用黄底，不足 24 小时用红底显示 0。待定和已结束的节点不参与计算。编辑条目、剩余天数变化或节点到期时会更新徽标，浏览器休眠可能延迟更新。",
                "guide.openPopup.title": "打开弹窗或宽屏视图",
                "guide.openPopup.body": "将扩展固定到工具栏，点击图标即可打开弹窗。右键图标选择“选项”，可在宽屏标签页中并排查看列表和月历。两种视图共用同一份数据。 <a href=\"../media/v3/wide-zh.png\" target=\"_blank\" rel=\"noopener noreferrer\">查看截图</a>",
                "guide.manual.title": "手动添加截止日期",
                "guide.manual.body": "点击搜索框右侧的加号，填写标题、日期、时间和可选链接，从 8 个内置图标中任选一个。点击“添加时间节点”可一次填写多个节点，保存前请确认时区。之后可在已有手动条目或自定义组上点“添加节点”继续补充。 <a href=\"../media/v3/manual-zh.png\" target=\"_blank\" rel=\"noopener noreferrer\">查看截图</a>",
                "guide.import.title": "从 CCFDDL 导入会议",
                "guide.import.body": "点击搜索框或按 / 键，输入会议简称或年份。留空时，选择“最多收藏”按收藏数浏览，或选择“最近截止”按时间排序。展开搜索结果查看各轮次，点击“添加会议”即可保存这一届的各个节点、源时区和官网链接。按 Esc 关闭搜索。 <a href=\"../media/v3/search-zh.png\" target=\"_blank\" rel=\"noopener noreferrer\">查看截图</a>",
                "guide.calendar.title": "添加到日历",
                "guide.calendar.body": "右键点击卡片上的日期即可导出。要选择其他节点，请展开会议或自定义组，点击对应节点的日历图标。可添加到 Google Calendar 或 Apple / iCloud 日历（.ics），也可下载 ICS 文件。",
                "guide.tip.title": "提示",
                "guide.tip.body": "导入的截止日期适合用于发现和初筛，但正式投稿前仍应到会议官网确认最终投稿时间。",
                "guide.customize.title": "自定义显示",
                "guide.customize.item1": "在右上角切换中英文。点击旁边的齿轮图标打开设置。",
                "guide.customize.item2": "点击底栏时区，搜索“上海”、Asia/Shanghai 或 UTC+8 即可找到“中国 - 上海”。选择时区后，列表和月历会立即更新。扩展会记住你的选择。 <a href=\"../media/v3/timezone-zh.png\" target=\"_blank\" rel=\"noopener noreferrer\">查看截图</a>",
                "guide.customize.item3": "选择 24 小时制或 12 小时制。开启“倒计时显示小时和分钟”可查看更精确的剩余时间。",
                "guide.customize.item4": "按自己的习惯选择年在前或月在前的日期格式。",
                "guide.customize.item5": "可选择跟随系统（默认）、浅色或深色外观。打开弹窗时会异步应用已保存的选择，因此可能短暂显示系统外观。",
                "guide.links.title": "打开会议官网",
                "guide.links.body": "点击会议或自定义组的卡片可展开或收起时间节点。点击带链接的标题可打开对应网站。",
                "guide.storage.title": "存储方式",
                "guide.storage.body": "截止日期和偏好保存在 <code>chrome.storage.local</code>。开启同步后，扩展会与 ccfddl.com 同步会议收藏。手动添加的日期始终保存在本地。断开连接后，已有记录会保留，尚未同步的操作会取消。"
            },
            faq: {
                "faq.q17": "如何升级才能保留本地数据？",
                "faq.a17": "请勿卸载原来的扩展。商店版可等待自动更新，手动加载的版本请覆盖原目录中的文件并重新加载原扩展。详见<a href=\"../get-it/#upgrade\">升级指南</a>。",
                "faq.q15": "为什么截止日历上的日期和会议官网不一样？",
                "faq.a15": "月历按当前显示时区归类。会议所在地深夜截止的节点，换算到另一个时区可能已是次日。点击底栏时区即可直接选择，也可按城市或时区名称搜索。切换显示时区不会改变实际截止时刻。",
                "faq.q16": "怎样同时查看列表和月历？",
                "faq.a16": "右键扩展图标，选择“选项”，将标签页拉宽即可并排查看。在弹窗中，点击“我的截止日期”旁的日历图标，再选一天即可筛选列表。",
                "faq.q14": "工具栏徽标为什么会显示红底的 0？",
                "faq.a14": "最近的截止时间已不足 24 小时。徽标按剩余整天数计算，显示 0 时仍可能有几个小时。打开弹窗即可查看准确的截止时间。这是颜色提醒，不会发送系统通知。",
                "faq.q18": "会议新闻多久更新一次？为什么有时不会轮播？",
                "faq.a18": "列表可见时，扩展从 GitHub 获取新闻，成功后缓存 6 小时，失败后等 30 分钟再试。点击“我的截止日期”旁的刷新按钮可立即检查。有多条有效新闻时，默认每 6 秒轮播一次。鼠标悬停、键盘焦点停在新闻栏或系统开启减少动态效果时，自动轮播会暂停。点击右侧箭头可手动切换。",
                "faq.q13": "截止时间是 TBD 的会议能添加吗？",
                "faq.a13": "可以。在弹窗顶部搜索会议，点击“添加会议”。CCFDDL 公布日期后，下次刷新时该节点会出现在月历上，也可以导出到日历。点击刷新可立即检查。",
                "faq.q10": "如何通过 GitHub 登录同步网站收藏？",
                "faq.a10": "点击“我的截止日期”旁的账号图标，在 ccfddl.com 使用 GitHub 登录并保留该标签页。连接后每 15 分钟自动同步会议收藏。打开 CCFDDL 网站或在扩展中增删会议时会立即同步。无需填写令牌，可在设置中断开。",
                "faq.q11": "为什么多个截止日期合并成了一张卡片？",
                "faq.a11": "同届会议的各阶段共用一张卡片。展开后可以查看各轮次，并将已确定日期的节点单独添加到日历。网站的一颗星对应整届会议。",
                "faq.q12": "升级后添加或删除会议失败怎么办？",
                "faq.a12": "升级已解压扩展后，旧后台可能仍在运行。点击恢复提示中的“重新加载扩展”，或在扩展管理页重新加载，再打开弹窗。若不确定是否已保存，请先刷新列表再重试。重新加载会保留本地数据。",
                "meta.title": "CCF DDL Tracker｜常见问题",
                "meta.description": "关于 CCF DDL Tracker 的常见问题。",
                "faq.title": "常见问题",
                "faq.q1": "我的截止日期数据存在哪里？",
                "faq.a1": "截止日期和偏好保存在 <code>chrome.storage.local</code> 中。你可以通过已登录的 ccfddl.com 标签页同步会议收藏，手动添加的截止日期仅保存在本地。",
                "faq.q2": "导入的会议信息来自哪里？",
                "faq.a2": "会议数据来自 <a href=\"https://github.com/ccfddl/ccf-deadlines\" target=\"_blank\" rel=\"noopener noreferrer\">ccfddl/ccf-deadlines</a> 项目。扩展通过 HTTPS 读取 CCFDDL 目录。主数据源不可用时，扩展会尝试中英文 ICS 备用源，每次请求最多等待 10 秒。",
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
                "faq.q9": "工具栏徽标多久更新一次？",
                "faq.a9": "修改截止日期后，扩展会立即重算徽标。之后每当剩余整天数变化或节点到期时，徽标会自动更新。浏览器休眠可能延迟更新。",
                "faq.q8": "弹窗卡住或无法打开时怎么办？",
                "faq.a8": "本地读取失败或超过 3 秒时可点击“重试”。若弹窗没有出现，右键扩展图标选择“选项”，先在标签页中使用。若反复出现此问题，请记录浏览器和扩展版本，以及控制台报错。"
            },
            privacy: {
                "privacy.searchCache": "扩展将公开会议目录中的可追踪节点和公开收藏数缓存在 <code>chrome.storage.local</code> 中，重启浏览器后仍可使用。每项数据的有效期为 24 小时，从上次成功获取时算起。下次搜索时，扩展会更新已过期的数据。手动刷新可绕过缓存。缓存不含搜索词、个人收藏、登录信息或手动条目。",
                "privacy.news": "“显示会议新闻”默认开启。列表可见时，扩展从 raw.githubusercontent.com 读取公开新闻，成功后在本地缓存 6 小时，失败后等 30 分钟再试。请求不含已保存的截止日期、账号信息或 Cookie。可在设置中关闭该选项以停止新闻请求。",
                "privacy.site": "本网站使用浏览器的本地存储记住你选择的界面语言。网站通过 Google Fonts 加载字体。",
                "privacy.sync.title": "同步控制",
                "privacy.sync.body": "同步默认关闭，连接后才启用。可随时在设置中断开。断开保留本地截止日期和已有网站收藏，清除扩展保存的同步账号及状态，并取消待同步操作。此操作不会删除 CCFDDL 账号或退出网站登录。网站收藏和 GitHub 登录由对应服务按各自政策处理。",
                "meta.title": "CCF DDL Tracker｜隐私政策",
                "meta.description": "CCF DDL Tracker 的隐私政策。",
                "privacy.title": "隐私政策",
                "privacy.effectiveDate": "更新于 2026 年 12 月 16 日",
                "privacy.summary": "<strong>截止日期管理无需账号，可在本地使用。可选的会议收藏同步使用 ccfddl.com 上的 GitHub 登录。</strong>",
                "privacy.local.title": "本地存储",
                "privacy.local.body": "扩展将已保存的截止日期、导入的会议、隐藏的阶段和显示偏好存储在当前浏览器配置的 <code>chrome.storage.local</code> 中。启用收藏同步后，还会在本地保存 GitHub 登录名、待同步会议 ID 和同步状态。",
                "privacy.sources.title": "外部数据源",
                "privacy.sources.body": "扩展通过 HTTPS 请求 CCFDDL 公开会议列表，用于导入会议及检查已保存卡片的日期，包括待定节点。打开弹窗时每小时最多检查一次，后台每 6 小时独立检查一次。点击刷新可立即检查。这些检查不携带登录凭据。导入会议时也可能使用备用 ICS 数据源。搜索可直接使用检查截止日期时获取的公开会议目录，启动时无需额外请求。搜索时，扩展按需向 ccfddl.com/api/bootstrap 匿名请求各届会议的全站收藏总数。即使未打开搜索框，点击“我的截止日期”旁的刷新按钮也会发起该请求。请求不携带 Cookie、账号信息、搜索词或已保存的截止日期。启用收藏同步后，扩展通过已登录的 ccfddl.com 标签页读取登录名和会议收藏、发送收藏变更并获取日期，不读取或存储 GitHub Token，不上传手动 DDL。",
                "privacy.analytics.title": "统计与分析",
                "privacy.analytics.body": "扩展不包含项目自托管的统计或遥测。基本截止日期管理无需账号。可选收藏同步使用你在 ccfddl.com 的网站登录会话。",
                "privacy.links.title": "第三方链接",
                "privacy.links.body": "扩展和本网站可能会链接到第三方站点，例如会议主页、GitHub 仓库或 Chrome Web Store。这些服务各自拥有独立的隐私政策和条款。",
                "privacy.changes.title": "政策变更",
                "privacy.changes.body": "如果本政策发生更新，最新版本会发布在本页面。",
                "privacy.contact.title": "联系",
                "privacy.contact.body": "如果你对项目有问题，请在 <a href=\"https://github.com/jaychempan/ccf-ddl-tracker\" target=\"_blank\" rel=\"noopener noreferrer\">GitHub</a> 上提交 issue。"
            },
            changelog: {
                "changelog.v30.title": "v3.0",
                "changelog.v30.subtitle": "多节点管理、截止日历与倒计时提醒 · 2026 年 12 月 16 日",
                "changelog.v30.item1": "按 / 搜索会议，按 Esc 返回。“最多收藏”和“最近截止”统一为紧凑布局，共用标签设置。目录加载完即可搜索，无需等待收藏数。在搜索框里刷新可以跳过 24 小时缓存，重新获取公开目录和收藏数。",
                "changelog.v30.item2": "点击卡片即可展开各轮次与节点，列表顶部显示“全部”“7 天内”“待定”和“已结束”的数量。",
                "changelog.v30.item3": "在月历上选择日期，按当前显示时区查看当天的截止节点。通过“选项”打开宽屏标签页，可并排查看列表和月历。",
                "changelog.v30.item4": "工具栏徽标底色跟随倒计时变化。剩余不足 7 天时变为黄底，不足 24 小时时用红底显示 0。已结束和待定节点不会触发提醒。",
                "changelog.v30.item5": "在右上角切换中英文。点击底栏时区即可直接选择，也可按城市或时区名称搜索。本次更新无需新增扩展权限。",
                "changelog.v30.item6": "新增会议新闻，每 6 秒轮播一条，可打开原文，过期自动隐藏。列表可见时，扩展从 GitHub 获取新闻，成功后缓存 6 小时，失败后等 30 分钟再试。可在设置中关闭。",
                "changelog.v30.item7": "打开弹窗时，每小时最多检查一次已导入的日期，后台仍每 6 小时检查一次。启用网站收藏同步后，每 15 分钟自动同步一次。“我的截止日期”旁的刷新按钮会立即更新日期、会议目录、公开收藏数及已启用的新闻和个人收藏。",
                "changelog.v30.item8": "点加号可让多个自定义节点共用标题、图标和链接。从 8 个内置图标中任选一个，也可随时给已有任务补充节点。",
                "changelog.v28.title": "v2.8",
                "changelog.v28.subtitle": "跟踪截止时间待定的会议 · 2026 年 12 月 13 日",
                "changelog.v28.item1": "当年及以后的会议即使截止时间为 TBD，也能搜索、添加，或通过网站收藏同步导入。",
                "changelog.v28.item2": "待定节点不影响工具栏角标，暂不提供日历导出。CCFDDL 公布日期后，原卡片在下次刷新时自动更新，显示倒计时并提供日历操作。",
                "changelog.v28.item3": "打开弹窗或点击刷新即可检查日期，后台也会每 6 小时检查一次，无需登录。",
                "changelog.v28.item4": "手动添加截止日期时，日历跟随插件语言切换，日期输入遵循设置中的日期顺序。",
                "changelog.v27.title": "v2.7",
                "changelog.v27.subtitle": "已保存卡片同步官网最新截止时间 · 2026 年 10 月 25 日",
                "changelog.v27.item1": "已保存卡片会在打开插件、点击刷新及后台每 6 小时检查时同步 CCFDDL 官网最新截止时间和时区，无需登录或打开网站标签页。",
                "changelog.v27.item2": "旧版导入及 ICS 条目在能唯一匹配时自动补上会议届次和阶段 ID；无法唯一匹配或官网暂无日期时保留原值。",
                "changelog.v27.item3": "网络失败保留本地数据，同步过程中新增和删除的卡片不会丢失，也不会恢复已删除节点；重新添加已关联会议会更新原卡片时间。",
                "changelog.v27.item4": "同步静默进行，刷新推荐列表缓存，并增加改期、时区、旧卡片关联、离线恢复和真实 Chrome 验证。",
                "changelog.v26.title": "v2.6",
                "changelog.v26.subtitle": "网站收藏同步、简约会议卡片与保存恢复 · 2026 年 10 月 8 日",
                "changelog.v26.item1": "新增通过网站 GitHub 登录连接的可选 CCFDDL 会议收藏同步。在“我的截止日期”旁点击小账号图标即可连接，此后自动同步，原有刷新按钮也会刷新收藏。",
                "changelog.v26.item2": "按会议届次合并截止日期，卡片默认展示最近节点，展开查看阶段和轮次；一条导入结果即可添加该届可用日期。",
                "changelog.v26.item3": "各阶段支持单独添加日历和移除，也可移除整届会议。开启同步后，删除最后一个已保存节点或整届会议会取消网站收藏。",
                "changelog.v26.item4": "解析会议时保留源时区及阶段信息，正确处理位于时间线之后的时区与地点字段。",
                "changelog.v26.item5": "本地写入与同步提交排队执行，保留离线操作，防止切换账号和过时响应覆盖数据；手动 DDL 保留在本地，无需填写 GitHub Token 或增加扩展权限。",
                "changelog.v26.item6": "修复将保存失败和后台连接失败误报为本地读取失败的问题。后台未连接时可重新加载扩展；保存结果不确定时先刷新列表再重试。",
                "changelog.v26.item7": "同步更新中英文网站、指南、隐私说明和版本预览，补充弹窗与同步回归测试，并在浏览器中验证升级恢复及数据保留。",
                "meta.title": "CCF DDL Tracker｜更新日志",
                "meta.description": "CCF DDL Tracker 的发布记录与更新历史。",
                "changelog.title": "更新日志",
                "changelog.intro": "本页记录网站与扩展版本中的主要产品更新和界面变化。",
                "changelog.v25.title": "v2.5",
                "changelog.v25.subtitle": "角标按需调度、首屏资源精简与会议导入恢复。",
                "changelog.v25.item1": "角标取消每分钟轮询，改为在下一次剩余天数变化或到期时设置单次 alarm，截止日期变化后仍立即重算。",
                "changelog.v25.item2": "后台本地读取超过 3 秒会判为失败，并安排 5 分钟后的单次重试；过时读取和错误不会覆盖较新的角标更新。",
                "changelog.v25.item3": "延后主题初始化，移除同步 Web Storage 访问。异步加载已保存主题时，可能短暂显示系统外观。",
                "changelog.v25.item4": "保留原有工具栏时钟；获取会议时才加载本地 YAML/ICS 解析器，并为弹窗顶部添加 84 px logo 资源。首屏文件从约 203 KB 降至 109 KB（减少约 46%）；该统计表示文件体积，不代表启动耗时。",
                "changelog.v25.item5": "主会议数据改用直接 HTTPS 地址；中文和英文 ICS 备用源可独立恢复，每次请求和响应读取最多等待 10 秒。",
                "changelog.v25.item6": "备用工具标签页隐藏时跳过分钟刷新读取，重新显示时立即刷新。",
                "changelog.v25.item7": "增加启动计时诊断和恢复检查；这些优化尚不能证明浏览器长时间运行后的弹窗故障已解决。",
                "changelog.v24.title": "v2.4",
                "changelog.v24.subtitle": "外观设置、启动优化与弹窗恢复。",
                "changelog.v24.item1": "新增跟随系统（默认）、浅色和深色外观设置，并保存在本机。",
                "changelog.v24.item2": "卡片、表单、设置、导入结果和日历菜单适配深色。",
                "changelog.v24.item3": "时区设置按需初始化，日期格式器复用，偏好和截止日期合并为一次启动读取。",
                "changelog.v24.item4": "本地读取失败或超时时显示错误提示和重试，不会自动清空已保存的数据。",
                "changelog.v24.item5": "新增“选项”标签页备用入口，使用同一工具，并补充 Chrome 和 Edge 排查指南。",
                "changelog.v24.item6": "新增 11 项弹窗回归测试和初始化计时；启动优化不能保证解决浏览器层面的弹窗故障。",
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
                "changelog.v101.item3": "修正当天截止任务显示为 0 天。"
            }
        }
    }
};

function setMenuOpen(isOpen) {
    if (!menuToggle) {
        return;
    }

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("menu-open", isOpen);
}

function readSavedLanguage() {
    try {
        const savedLanguage = window.localStorage.getItem(languageStorageKey);
        if (savedLanguage === "en" || savedLanguage === "zh") {
            return savedLanguage;
        }
    } catch (error) {
        return null;
    }

    return null;
}

function getPreferredLanguage() {
    const requested = new URLSearchParams(window.location.search).get("lang");
    if (requested === "zh" || requested === "en") return requested;

    const savedLanguage = readSavedLanguage();
    if (savedLanguage) {
        return savedLanguage;
    }

    return navigator.language.toLowerCase().startsWith("zh") ? "zh" : "en";
}

function persistLanguage(language) {
    try {
        window.localStorage.setItem(languageStorageKey, language);
    } catch (error) {
        return;
    }
}

function getMessages(language) {
    const locale = translations[language] || translations.en;
    return {
        ...locale.common,
        ...(locale.pages[pageName] || {})
    };
}

function applyTextTranslations(messages) {
    document.querySelectorAll("[data-i18n]").forEach((element) => {
        const key = element.dataset.i18n;
        if (messages[key]) {
            element.textContent = messages[key];
        }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((element) => {
        const key = element.dataset.i18nHtml;
        if (messages[key]) {
            element.innerHTML = messages[key];
        }
    });

    document.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
        const key = element.dataset.i18nAriaLabel;
        if (messages[key]) {
            element.setAttribute("aria-label", messages[key]);
        }
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((element) => {
        const key = element.dataset.i18nAlt;
        if (messages[key]) {
            element.setAttribute("alt", messages[key]);
        }
    });

    document.querySelectorAll("[data-i18n-content]").forEach((element) => {
        const key = element.dataset.i18nContent;
        if (messages[key]) {
            element.setAttribute("content", messages[key]);
        }
    });
}

function applyLanguage(language) {
    const messages = getMessages(language);
    applyTextTranslations(messages);

    const preview = document.querySelector("#preview-v30 img");
    if (preview) {
        preview.src = `./media/v3/wide-${language}.png`;
        preview.closest("a").href = preview.src;
    }

    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    document.body.dataset.language = language;

    if (messages["meta.title"]) {
        document.title = messages["meta.title"];
    }

    if (languageToggle) {
        languageToggle.setAttribute("aria-pressed", String(language === "zh"));
    }
}

function toggleLanguage() {
    const currentLanguage = document.body.dataset.language || getPreferredLanguage();
    const nextLanguage = currentLanguage === "zh" ? "en" : "zh";
    const url = new URL(window.location.href);
    if (url.searchParams.has("lang")) {
        url.searchParams.set("lang", nextLanguage);
        window.history.replaceState(null, "", url);
    }
    persistLanguage(nextLanguage);
    applyLanguage(nextLanguage);
}

function setActivePreviewTab(activeIndex) {
    previewTabs.forEach((tab, index) => {
        const isActive = index === activeIndex;
        tab.classList.toggle("is-active", isActive);
        tab.setAttribute("aria-pressed", String(isActive));
    });
}

function scrollPreviewToIndex(index, behavior = "smooth") {
    const targetSlide = previewSlides[index];
    if (!targetSlide) {
        return;
    }

    previewScroller.scrollTo({
        behavior,
        left: targetSlide.offsetLeft - previewSlides[0].offsetLeft
    });

    setActivePreviewTab(index);
}

function getNearestPreviewIndex() {
    if (!previewScroller || previewSlides.length === 0) {
        return 0;
    }

    const currentScrollLeft = previewScroller.scrollLeft + previewSlides[0].offsetLeft;
    let activeIndex = 0;
    let smallestDistance = Number.POSITIVE_INFINITY;

    previewSlides.forEach((slide, index) => {
        const distance = Math.abs(slide.offsetLeft - currentScrollLeft);
        if (distance < smallestDistance) {
            smallestDistance = distance;
            activeIndex = index;
        }
    });

    return activeIndex;
}

function clearPreviewAutoplayTimer() {
    if (previewAutoplayTimer !== null) {
        window.clearTimeout(previewAutoplayTimer);
        previewAutoplayTimer = null;
    }
}

function canPreviewAutoplay() {
    return Boolean(
        previewScroller
        && previewSlides.length > 1
        && previewTabs.length > 0
        && !previewAutoplayPaused
        && !document.hidden
        && !(previewReducedMotionQuery && previewReducedMotionQuery.matches)
    );
}

function schedulePreviewAutoplay(delay = previewAutoplayDelayMs) {
    clearPreviewAutoplayTimer();

    if (!canPreviewAutoplay()) {
        return;
    }

    previewAutoplayTimer = window.setTimeout(() => {
        const nextIndex = (getNearestPreviewIndex() + 1) % previewSlides.length;

        previewAutoScrolling = true;
        scrollPreviewToIndex(nextIndex);

        window.setTimeout(() => {
            previewAutoScrolling = false;
        }, 500);

        schedulePreviewAutoplay();
    }, delay);
}

function setPreviewAutoplayPaused(isPaused) {
    previewAutoplayPaused = isPaused;

    if (isPaused) {
        clearPreviewAutoplayTimer();
        return;
    }

    schedulePreviewAutoplay();
}

function initPreviewScroller() {
    if (!previewScroller || previewSlides.length === 0 || previewTabs.length === 0) {
        return;
    }

    previewTabs.forEach((tab, index) => {
        tab.addEventListener("click", () => {
            scrollPreviewToIndex(index);
            schedulePreviewAutoplay();
        });
    });

    previewScroller.addEventListener("scroll", () => {
        setActivePreviewTab(getNearestPreviewIndex());

        if (!previewAutoScrolling) {
            schedulePreviewAutoplay();
        }
    }, { passive: true });

    if (previewShowcase) {
        previewShowcase.addEventListener("pointerenter", () => {
            setPreviewAutoplayPaused(true);
        });

        previewShowcase.addEventListener("pointerleave", () => {
            setPreviewAutoplayPaused(false);
        });

        previewShowcase.addEventListener("focusin", () => {
            setPreviewAutoplayPaused(true);
        });

        previewShowcase.addEventListener("focusout", (event) => {
            if (event.relatedTarget && previewShowcase.contains(event.relatedTarget)) {
                return;
            }

            setPreviewAutoplayPaused(false);
        });
    }

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) {
            clearPreviewAutoplayTimer();
            return;
        }

        schedulePreviewAutoplay();
    });

    if (previewReducedMotionQuery) {
        const handlePreviewMotionChange = () => {
            if (previewReducedMotionQuery.matches) {
                clearPreviewAutoplayTimer();
                return;
            }

            schedulePreviewAutoplay();
        };

        if (typeof previewReducedMotionQuery.addEventListener === "function") {
            previewReducedMotionQuery.addEventListener("change", handlePreviewMotionChange);
        } else if (typeof previewReducedMotionQuery.addListener === "function") {
            previewReducedMotionQuery.addListener(handlePreviewMotionChange);
        }
    }

    setActivePreviewTab(getNearestPreviewIndex());
    schedulePreviewAutoplay();
}

if (menuToggle && navPanel) {
    menuToggle.addEventListener("click", () => {
        const expanded = menuToggle.getAttribute("aria-expanded") === "true";
        setMenuOpen(!expanded);
    });

    navPanel.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            setMenuOpen(false);
        });
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 720) {
            setMenuOpen(false);
        }
    });
}

if (languageToggle) {
    languageToggle.addEventListener("click", () => {
        toggleLanguage();
        setMenuOpen(false);
    });
}

initPreviewScroller();
applyLanguage(getPreferredLanguage());
