// =================================================================
// --- UPDATE LOG SYSTEM (Glassoring Design GLASS STYLE) ---
// =================================================================

const changeLogData = [
    {version:"4.9.0",date:"2026-12-21",title:"Polish and accessibility",titleCs:"Doladění a přístupnost",description:"Clearer phone layout and accessibility fixes.",descriptionCs:"Přehlednější zobrazení v mobilu a opravy přístupnosti.",changes:[{type:"fix",title:"Changes",titleCs:"Změny",items:["One message at a time.","A bottom bar for your plan on phones.","Accessibility and contrast fixes."],itemsCs:["Vždy jen jedno upozornění.","Spodní lišta plánu v mobilu.","Opravy přístupnosti a kontrastu."]}]},
    {version:"4.8.0",date:"2026-12-21",title:"Motion",titleCs:"Animace",description:"An animated 3D view of your plan.",descriptionCs:"Animované 3D zobrazení vašeho plánu.",changes:[{type:"improvement",title:"Changes",titleCs:"Změny",items:["A 3D orbit shows your plan.","Animations when adding items."],itemsCs:["3D orbit zobrazuje váš plán.","Animace při přidání položky."]}]},
    {version:"4.7.0",date:"2026-12-21",title:"Content first",titleCs:"Obsah na prvním místě",description:"Smaller header, compact mobile cards and a privacy page.",descriptionCs:"Menší záhlaví, kompaktní karty v mobilu a stránka o soukromí.",changes:[{type:"improvement",title:"Changes",titleCs:"Změny",items:["The catalogue starts higher on the screen.","Privacy and terms page."],itemsCs:["Katalog začíná výš na obrazovce.","Stránka o soukromí a podmínkách."]}]},
    {version:"4.6.4",date:"2026-12-21",title:"Interface and backups",titleCs:"Rozhraní a zálohy",description:"Simpler catalogue, stack navigation and working display settings.",descriptionCs:"Přehlednější katalog, návrat ke stacku a funkční nastavení zobrazení.",changes:[{type:"fix",title:"Changes",titleCs:"Změny",items:["Return to your stack from the catalogue.","Adjust density and text size.","Export and restore local backups from Settings."],itemsCs:["Návrat ke stacku z katalogu.","Funkční velikost textu a hustota rozhraní.","Export a obnova místní zálohy z Nastavení."]}]},
    {
        version: "4.6.3", date: "2026-12-21", title: "V4.6.3 — Settings and installation", badge: "FIX",
        description: "Installation is now in Settings. Mobile controls and offline status are clearer.",
        changes: [{ type: "fix", icon: "✓", title: "Changes", items: ["Install from Settings when supported, or view browser instructions.", "Keep the settings close button visible when scrolling.", "Translate mobile stack controls after changing language.", "Hide inactive status and installation controls correctly."] }]
    },
    {
        version: "4.6.2", date: "2026-12-21", title: "V4.6.2 — Routine and offline fixes", badge: "FIX",
        description: "Fixes for daily records, offline updates and unreviewed catalogue content.",
        changes: [{ type: "fix", icon: "✓", title: "Changes", items: ["Refresh the daily checklist after midnight.", "Do not offer unreviewed preset plans or search by unreviewed claims.", "Use one cached app version and reload open tabs when an update takes control."] }]
    },
    {
        version: "4.6.1",
        date: "2026-12-21",
        title: "V4.6.1 — Public Release Hardening",
        badge: "RELIABILITY",
        description: "Release candidate with safer evidence display, locale defaults and consistent offline updates.",
        changes: [
            { type: "fix", icon: "✓", title: "Safety and privacy", items: ["Hide unreviewed dosage and timing; keep manual routine choices.", "Share only stack parameters; suppress outbound referrer."] },
            { type: "fix", icon: "✓", title: "Global and offline support", items: ["Choose Czech for Czech browser locales and English otherwise.", "Keep cached HTML and assets on the same release; add PNG app icons."] }
        ]
    },
    {
        version: "4.6.0",
        date: "2026-12-20",
        title: "V4.6.0 — Personal Daily Routine & Adherence",
        badge: "ROUTINE",
        description: "Turns the selected stack into an editable personal routine with daily check-offs and a privacy-first history.",
        changes: [
            { type: "new", icon: "✓", title: "A Routine You Can Actually Use", items: [
                "Replaced the static schedule with an editable routine for selected ingredients and products.",
                "Keep catalogue timing as an ingredient default or assign a personal time slot; products remain unassigned until you choose.",
                "Mark items complete, see daily progress at a glance and reset today's marks without touching previous days."
            ]},
            { type: "new", icon: "▥", title: "Seven-Day History & Print", items: [
                "Added a seven-day overview based only on recorded days; days without a record are not counted as missed.",
                "Added a clean print / Save as PDF layout for the current routine."
            ]},
            { type: "fix", icon: "⌂", title: "Privacy, Backups & Offline Reliability", items: [
                "Routine settings and up to 30 days of completion history stay in local browser storage.",
                "JSON backups now include routine data; share links intentionally exclude timing and adherence history.",
                "Added the new routine module and stylesheet to the versioned offline PWA cache without changing catalogue records or evidence status."
            ]}
        ]
    },
    {
        version: "4.5.0",
        date: "2026-12-20",
        title: "V4.5.0 — Library Experience Redesign",
        badge: "LIBRARY",
        description: "A full interface pass focused on making the ingredient and product libraries easier to explore, understand and use.",
        changes: [
            { type: "design", icon: "▦", title: "A More Professional Library", items: [
                "Introduced a clear library header with live ingredient, product and brand counts.",
                "Moved the personal stack to the right on desktop so the library becomes the primary workspace.",
                "Refined the page hierarchy, card system, surfaces, spacing and responsive behavior in both light and dark themes."
            ]},
            { type: "new", icon: "⌕", title: "Better Discovery & Navigation", items: [
                "Unified search, sorting, category filters, brand filters and ingredient/product switching.",
                "Added persistent Grid and List layouts, clear-search and reset-filter actions.",
                "Product filtering now supports category, brand and broader search across variant, facts and manufacturer notes.",
                "Added the / keyboard shortcut alongside Ctrl/Cmd + K."
            ]},
            { type: "design", icon: "◈", title: "Cleaner, More Useful Cards", items: [
                "Rebuilt ingredient cards with clear review status and accessible detail, compare and plan actions.",
                "Simplified product cards around manufacturer serving information and key facts.",
                "Moved provenance, source notes, manufacturer classification and regulatory caveats into expandable details.",
                "Kept unresolved variants and source conflicts visible; no new scientific or legal verification claims were introduced."
            ]},
            { type: "fix", icon: "♿", title: "Accessibility & Preservation", items: [
                "Added accessible pressed states, clearer focus styles and keyboard-friendly controls.",
                "Preserved the existing 57 ingredient records, 60 product records, stack data, saved profiles, import/export and share links.",
                "Added the new visual stylesheet to the offline PWA application shell."
            ]}
        ]
    },
    {
        version: "4.4.1",
        date: "2026-12-20",
        title: "V4.4.1 — Interface, Themes & Personal Settings",
        badge: "DESIGN",
        description: "A focused interface release that improves both light and dark appearance, adds a dedicated settings dialog, and makes display preferences personal and persistent.",
        changes: [
            { type: "design", icon: "🎨", title: "A More Cohesive Interface", items: [
                "Refined the light palette with clearer surfaces, calmer borders, more readable secondary text and consistent card depth.",
                "Refined dark mode with layered charcoal-green surfaces, improved contrast and fewer harsh pure-black areas.",
                "Improved the header, catalogue cards, stack sidebar, filters, controls and dialogs across desktop and mobile."
            ]},
            { type: "new", icon: "⚙️", title: "Personal Settings", items: [
                "Added a settings button in the top-right corner and an accessible settings dialog.",
                "Choose System, Light or Dark appearance; System follows operating-system changes automatically.",
                "Choose Comfortable or Compact layout density and Standard or Larger text.",
                "Appearance preferences stay in local browser storage and do not alter supplement data or backups."
            ]},
            { type: "fix", icon: "♿", title: "Accessibility & Consistency", items: [
                "Added keyboard focus management, Escape-to-close and focus trapping for settings.",
                "Updated theme metadata and first-paint theme restoration to prevent avoidable theme flashes.",
                "Removed duplicate language refresh operations and aligned PWA cache assets with the release version."
            ]}
        ]
    },
    {
        version: "4.4.0",
        date: "2026-12-19",
        title: "V4.4.0 — Modern App Foundation & Offline Support",
        badge: "MAJOR",
        description: "A major platform refresh focused on a calmer interface, installable offline access, native browser modules, and more accessible interactions. The catalogue now contains 60 source-backed products: 30 GymBeam and 30 Vilgain.",
        changes: [
            { type: "new", icon: "📲", title: "Installable App & Offline Access", items: [
                "Added a web app manifest and a service worker that caches the complete first-party application shell for offline use.",
                "Added a user-controlled update prompt so an app update does not reload the page unexpectedly.",
                "Added native device sharing for stack links, with clipboard fallback where the Web Share API is unavailable.",
                "Expanded the curated product catalogue to 60 products: 30 GymBeam and 30 Vilgain, with official product-page provenance and variant-specific serving data.",
                "Raised the selectable product-stack limit to 60 so it matches the expanded catalogue.",
                "Added install support where the browser exposes the native install prompt, plus a clear offline status."
            ]},
            { type: "refactor", icon: "🧩", title: "Modern Loading & Privacy", items: [
                "Replaced sequential script injection with native JavaScript modules while keeping the existing module boundaries and global compatibility API.",
                "Removed eager Google Fonts loading and the always-loaded PDF CDN dependency.",
                "PDF export now falls back to the browser's native print-to-PDF flow, including offline use."
            ]},
            { type: "design", icon: "🌿", title: "Calmer Visual System", items: [
                "Introduced a neutral, sage-green design palette with more restrained surfaces and shadows.",
                "Reduced card motion and added reduced-motion and keyboard focus-visible support.",
                "New visitors inherit their operating-system light/dark preference unless they have chosen a theme."
            ]},
            { type: "fix", icon: "⌨️", title: "Keyboard & Dialog Accessibility", items: [
                "Added Ctrl+K / Cmd+K to jump directly to catalogue search.",
                "Ingredient and confirmation dialogs move focus inside, keep keyboard focus contained, and restore focus when closed."
            ]}
        ]
    },
    {
        version: "4.3.0",
        date: "2026-12-13",
        title: "V4.3.0 — Reliability, Mobile & Safer Reference Guidance",
        badge: "QUALITY",
        description: "A focused quality release that activates the maintained modular source, improves local persistence and imports, fixes mobile stack state, and removes misleading dosage and stack-score behavior.",
        changes: [
            {
                type: "fix",
                icon: "🛠",
                title: "Reliability & Data Handling",
                items: [
                    "The app now loads its maintained JavaScript modules in a deterministic order; script.js is a small compatibility loader.",
                    "Local storage failures no longer prevent the app from starting. Invalid, duplicate and out-of-range saved values are normalized.",
                    "JSON and shared-stack imports now enforce size and structure limits, validate supplement IDs and preserve unrelated URL parameters.",
                    "File downloads keep their object URLs alive long enough for browsers to finish the download."
                ]
            },
            {
                type: "fix",
                icon: "📱",
                title: "Mobile Stack",
                items: [
                    "The mobile panel now moves the original stack element instead of cloning it, avoiding stale content, duplicate IDs and detached event handlers.",
                    "Keyboard focus, Escape-to-close and focus restoration are supported."
                ]
            },
            {
                type: "design",
                icon: "🧭",
                title: "More Careful Supplement Guidance",
                items: [
                    "Removed the automatic whey-protein dose calculation based on body weight and the caffeine override that replaced the catalogue value.",
                    "The stack widget now shows descriptive counts instead of an invented 0–100 quality score.",
                    "Catalogue pairings, possible conflicts and evidence labels use more cautious wording. The app explicitly states that its interaction list is incomplete and is not a medical assessment."
                ]
            }
        ]
    },

    {
        version: "4.2.3",
        date: "2026-04-23",
        title: "V4.2.3 — Tribulus Terrestris Catalog Update",
        badge: "PATCH",
        description: "A focused catalog update that adds Tribulus Terrestris to the supplement database and brings the update log in line with the V4.2.3 header.",
        changes: [
            {
                type: "new",
                icon: "🌿",
                title: "New Supplement",
                items: [
                    "<b>Added Tribulus Terrestris:</b> A libido-focused herbal entry with bilingual descriptions, dosage, timing, synergies, conflicts, and study links.",
                    "The entry is intentionally worded conservatively: potential libido support, but no strong testosterone-boosting claim for healthy users."
                ]
            },
            {
                type: "design",
                icon: "✨",
                title: "Version Polish",
                items: [
                    "Updated the What's New feed so V4.2.3 appears as the latest release.",
                    "Supplement database count now reflects 57 total items."
                ]
            }
        ]
    },
    {
        version: "4.2.1",
        date: "2026-04-22",
        title: "V4.2.1 — Modular File-Open Fix & Stability Cleanup",
        badge: "PATCH",
        description: "This patch fixes the broken single-script build, splits the logic into maintainable classic scripts, restores reliable file-open support from index.html, and cleans up modal, compare, export, and stack behavior.",
        changes: [
            {
                type: "fix",
                icon: "🛠",
                title: "Stability & Runtime Fixes",
                items: [
                    "Fixed the missing fit-note helper that could break supplement detail rendering.",
                    "Split the large script into multiple classic files without import/export, so it works with direct file opening and GitHub Pages.",
                    "Improved shared state handling, saved stacks, compare state, and safer URL import parsing."
                ]
            },
            {
                type: "refactor",
                icon: "🧩",
                title: "Modular Architecture",
                items: [
                    "Core state, render logic, analysis, dialogs, export, compare, and mobile overlay are now separated into dedicated files.",
                    "Global actions are still exposed for the existing HTML buttons, but the internals are now easier to edit and debug.",
                    "The app keeps the preserved glass/iOS identity while becoming much easier to maintain."
                ]
            }
        ]
    },
    {
        version: "4.2",
        date: "2026-04-22",
        title: "V4.2 — Stable File-Open Build & Cleaner UI",
        badge: "MAJOR",
        description: "V4.2 keeps the preserved glass/iOS identity, removes the broken module approach, works again when opened directly from index.html, tones down noisy recommendation labels, and cleans up stack insights for a more polished look.",
        changes: [
            {
                type: "fix",
                icon: "🛠",
                title: "Stability & File Open Support",
                items: [
                    "Removed the module-based dependency chain that caused the app to fail when opened directly via <b>index.html</b>.",
                    "State loading now migrates from older versions more safely without breaking the new build.",
                    "Share/import URL cleanup is now safer for <b>file://</b> usage and avoids problematic history replacement."
                ]
            },
            {
                type: "design",
                icon: "✨",
                title: "Cleaner Catalog & Detail View",
                items: [
                    "Supplement cards now use a cleaner, less noisy layout with fewer intrusive labels.",
                    "The detail modal adds a small contextual fit note to explain why a supplement makes sense or may overlap.",
                    "Stack insights were rewritten to sound more natural and less generic, especially in Czech."
                ]
            },
            {
                type: "new",
                icon: "🧠",
                title: "Smarter Guidance",
                items: [
                    "Recommendation scoring now weighs stronger fundamentals, synergy, conflicts, and likely overlap more cleanly.",
                    "Overlap detection now helps reduce duplicate products doing the same job.",
                    "PDF export now fails gracefully when the library is unavailable instead of crashing the flow."
                ]
            }
        ]
    },
    {
        version: "3.5",
        date: "2026-04-04",
        title: "Zero Hardcoded Strings, 5-Slot Schedule, Fixed Export & Full Bug Sweep",
        badge: "MAJOR",
        description: "V3.5 is a comprehensive quality release that eliminates all hardcoded strings in both Czech and English, completely rewrites the export engine (PDF now always white-background with full supplement detail), adds an Intra-workout schedule slot, fixes synergy detection logic, hardens conflict rules, and resolves every translation gap introduced in V3.",
        changes: [
            {
                type: "fix",
                icon: "🛠",
                title: "Critical Bug Fixes",
                items: [
                    "<b>Export PDF:</b> Was rendering with dark-mode colors and only name+dosage. Now always white-background, includes dosage, timing, benefits, synergies, and conflicts per supplement — fully bilingual.",
                    "<b>Export TXT:</b> Now includes dosage, timing, benefits, synergies, and conflicts per supplement — structured in clear sections with Unicode borders.",
                    "<b>Intra-workout items lost:</b> EAA, Elektrolyty and all 'during workout' items were falling into the Evening bucket. Now correctly routed to a dedicated Intra-workout slot.",
                    "<b>Stack Score synergy detection fixed:</b> Was using name string matching which almost never matched. Now correctly checks the `contains` array of each supplement against synergy lists.",
                    "<b>TXT export toast not translated:</b> Was always showing English regardless of language. Fixed.",
                    "<b>compareList not cleaned on init:</b> Stale IDs could remain if supplements database changes. Now cleaned on every init.",
                    "<b>Remove button event binding race condition:</b> Replaced inline onclick with `addEventListener` + `once:true` to prevent double-firing on fast re-renders.",
                    "<b>loadSavedStack not updating weight/gender UI inputs:</b> Weight input and gender select now correctly update on stack load.",
                    "<b>modal opacity-0 applied before display:</b> Now uses requestAnimationFrame to ensure the transition runs correctly."
                ]
            },
            {
                type: "new",
                icon: "✨",
                title: "Translation & Localization (Zero Hardcoded Strings)",
                items: [
                    "<b>Gender select options</b> now switch between 'Muž/Žena' and 'Man/Woman' on language toggle.",
                    "<b>Preset button labels</b> now switch correctly between Czech and English.",
                    "<b>'Harmonogram' heading</b> in sidebar now translates to 'Schedule' in EN.",
                    "<b>'Uživatel / Aktivní'</b> profile labels now translate.",
                    "<b>'Kritické upozornění'</b> warnings title now translates to 'Critical Warnings'.",
                    "<b>'Ověřeno vědeckými daty'</b> modal footer note now translates to 'Science-backed data'.",
                    "<b>'Uložené profily'</b> saved stacks section title now translates.",
                    "<b>All confirm() / prompt() dialogs</b> now use translation strings with `{name}` interpolation — no more hardcoded Czech in JS.",
                    "New translation keys added: exportTitle, exportSubtitle, exportCancel, txtExportReady, pdfExportReady, exportMale, exportFemale, exportBenefits, exportTiming, warningTitle, harmonogram, userLabel, activeLabel, compareAddOne, compareMax, compareDosage, compareTiming, compareBenef, compareSyn, compareCon, compareEvid, modalFooterNote, savedProfilesTitle, and 12 more."
                ]
            },
            {
                type: "new",
                icon: "📅",
                title: "Intra-Workout Schedule Slot",
                items: [
                    "New 💧 Intra-workout slot in the sidebar schedule — separate from Evening.",
                    "Supplements with timing containing 'intra', 'during', or 'během' now correctly appear here.",
                    "Affects: EAA, Elektrolyty, and any future intra-workout supplements.",
                    "Schedule now has 5 slots: Morning → Pre-workout → Intra-workout → Post-workout → Evening."
                ]
            },
            {
                type: "design",
                icon: "🎨",
                title: "Export & UX Polish",
                items: [
                    "PDF export redesigned with clean two-column header, section cards with colored left borders, and full supplement detail rows including icon, name, dosage, timing, benefits, synergy, and conflicts.",
                    "TXT export uses Unicode box-drawing characters for a clean structured layout.",
                    "Export modal buttons now have hover-to-brand-blue styling for visual feedback.",
                    "Compare modal now has a brand-colored close button and overflow-x-auto for narrow screens.",
                    "Stack score calculation refined: max +32 for science-backed items, +21 for synergies, −33 for conflicts."
                ]
            }
        ]
    },
    {
        version: "3.0",
        date: "2026-03-31",
        title: "Stack Score, Presets, Compare & 6 New Supplements",
        badge: "MAJOR",
        description: "Version 3.0 is the biggest update yet — introducing a real-time Stack Score engine, goal-based preset stacks, a full side-by-side supplement comparison tool, confidence badges on every supplement card, expanded conflict detection with 7 new interaction rules, and 6 brand-new supplements including NMN, Berberine, Astaxanthin, Shilajit, Fadogia Agrestis, and Turkesterone.",
        changes: [
            {
                type: "new",
                icon: "🚀",
                title: "New Features",
                items: [
                    "<b>Stack Score (0–100):</b> A dynamic score computed from science-backed items, detected synergies, and active conflicts — displayed as an animated circular gauge in the sidebar.",
                    "<b>Goal Preset Stacks:</b> One-click presets for Sleep, Strength, Energy, Focus, and Health — each loading a curated set of 5 optimized supplements instantly.",
                    "<b>Supplement Comparison Tool:</b> Compare up to 3 supplements side-by-side in a rich modal — showing dosage, timing, benefits, synergies, conflicts, and evidence level.",
                    "<b>Compare Bar:</b> A persistent bottom bar tracks your comparison selection with live-updated names. Opens the compare modal when 2+ items are selected.",
                    "<b>6 New Supplements:</b> Astaxanthin (id:51), Berberine (id:52), NMN (id:53), Fadogia Agrestis (id:54), Shilajit (id:55), Turkesterone (id:56) — all with bilingual data and PubMed study links.",
                    "<b>Confidence Badges in Modal:</b> Every supplement detail modal now shows a color-coded evidence badge (Science-backed / Promising / Preliminary) based on the confidence field."
                ]
            },
            {
                type: "design",
                icon: "✨",
                title: "UI & UX Improvements",
                items: [
                    "Quick Start preset row above the supplement grid — horizontally scrollable, fully responsive.",
                    "Modal footer now has a Porovnat / Compare button inline with Add to Stack — no extra clicks needed.",
                    "Stack Score widget animates in smoothly using SVG stroke-dasharray transitions.",
                    "V3 badge added to the header logo and footer copyright.",
                    "Compare bar appears at the bottom of the viewport with contextual messaging based on selection count.",
                    "Warnings list items now render as flex rows with bullet alignment for improved readability."
                ]
            },
            {
                type: "fix",
                icon: "🛠",
                title: "Expanded Conflict Detection (7 New Rules)",
                items: [
                    "<b>Caffeine + Melatonin:</b> Evening antagonism warning.",
                    "<b>NAC + Alcohol:</b> Toxicity amplification warning.",
                    "<b>Iron + Calcium:</b> Absorption interference warning.",
                    "<b>Probiotics + Antibiotics:</b> Destruction conflict warning.",
                    "<b>Berberine + Diabetes meds:</b> Clinical amplification warning.",
                    "<b>Tryptophan + SSRIs:</b> Serotonin syndrome risk warning.",
                    "<b>Multiple caffeine sources:</b> Auto-detects stacked caffeine items and warns about overdose risk."
                ]
            }
        ]
    },
    {
        version: "2.3",
        date: "2026-02-27",
        title: "Mobile Stack Overlay & Smart Badge System",
        badge: "PATCH",
        description: "A focused mobile experience update introducing a full-screen stack overlay, automatic badge synchronization, and simplified interaction logic. This release improves performance, reduces code complexity, and delivers a cleaner mobile UX without altering the core desktop layout.",
        changes: [
            {
                type: "new",
                icon: "📱",
                title: "New Mobile Functionality",
                items: [
                    "<b>Full-Screen Mobile Stack Overlay:</b> \"My Stack\" is now hidden on mobile and opens as a dedicated full-screen experience via floating action button (FAB).",
                    "<b>Automatic Badge Counter:</b> The FAB now live-syncs with stack changes using MutationObserver — no manual update calls required.",
                    "<b>Smart Desktop Protection:</b> Overlay automatically disables on desktop breakpoints (≥1024px) to prevent layout conflicts."
                ]
            },
            {
                type: "design",
                icon: "✨",
                title: "UX & Interaction Improvements",
                items: [
                    "Added smooth open/close animation with scale + opacity transitions.",
                    "Scroll locking prevents background movement while overlay is active.",
                    "Improved mobile accessibility with ESC key close and backdrop click close.",
                    "Badge now auto-hides at 0 and supports smart limit display (99+)."
                ]
            },
            {
                type: "refactor",
                icon: "⚙️",
                title: "Code Simplification & Stability",
                items: [
                    "<b>Reduced mobile stack controller complexity by over 50%.</b>",
                    "Removed unnecessary public API exposure to prevent misuse.",
                    "Eliminated redundant state flags and simplified toggle logic.",
                    "Safer DOM cleanup to prevent duplicate renders.",
                    "Improved resize handling to auto-close overlay on desktop transition."
                ]
            }
        ]
    },
    {
        version: "2.2",
        date: "2026-02-05",
        title: "Stability, Stack Interaction & Rendering Fixes",
        badge: "PATCH",
        description: "A stability-focused update that fixes multiple rendering and state bugs, improves stack interaction, and restores consistent supplement loading. This release hardens core logic and improves usability without changing the visual design direction.",
        changes: [
            {
                type: "new",
                icon: "🚀",
                title: "New Functionality",
                items: [
                    "<b>Clickable Supplements in My Stack:</b> Each supplement in the \"My Stack\" timeline can now be clicked to open its full detail modal, including description, dosage, and timing.",
                    "<b>Consistent Active State Rendering:</b> Supplement cards now correctly reflect stack state (+ / ✓) based purely on application state.",
                    "<b>Improved Stack Interaction Flow:</b> Add/remove actions are immediately reflected across grid, timeline, and analysis without desync."
                ]
            },
            {
                type: "design",
                icon: "🎨",
                title: "UX & Interaction Improvements",
                items: [
                    "Fixed click behavior inside supplement cards so action buttons no longer trigger unintended modal opens.",
                    "Improved visual consistency of active (+ / ✓) buttons across light and dark modes.",
                    "Cleaner empty-state messaging when no supplements match active filters.",
                    "More predictable behavior when switching language or category while a stack is active."
                ]
            },
            {
                type: "fix",
                icon: "🛠",
                title: "Bug Fixes & Stability Improvements",
                items: [
                    "<b>Fixed supplements not fully loading due to persisted search filters.</b>",
                    "Fixed incorrect rendering caused by stale UI state restored from localStorage.",
                    "Fixed stack desynchronization caused by missing or invalid render calls.",
                    "Fixed broken add/remove behavior caused by calling non-existent functions.",
                    "Fixed supplement cards disappearing due to render loop interruption.",
                    "Fixed ID comparison issues by normalizing all supplement IDs to numbers.",
                    "Fixed saved stacks not updating UI correctly after load or delete.",
                    "Fixed event propagation issues inside dynamically rendered elements.",
                    "Fixed edge cases where state.stack was not an array, causing runtime errors.",
                    "Improved defensive rendering to prevent blank screens on unexpected data."
                ]
            }
        ]
    },


    {
        version: "2.1",
        date: "2026-01-17",
        title: "Stability & Pro Export Update",
        badge: "MAJOR",
        description: "A major stability and quality-of-life update focused on professional exports, sharing, persistence, and UI consistency. This release eliminates critical bugs and introduces a modern PDF engine.",
        changes: [
            {
                type: "new",
                icon: "🚀",
                title: "New Features",
                items: [
                    "<b>Modern PDF Engine:</b> Replaced legacy jsPDF with html2pdf for full UTF-8, emoji, and Czech language support.",
                    "<b>Professional PDF Layout:</b> New section-based formatting with clean spacing, typography, and visual hierarchy.",
                    "<b>Unified Export System:</b> TXT, PDF, and Clipboard now use the same structured format.",
                    "<b>Shareable Stack Links:</b> Generate links that load full stack profiles including weight and gender.",
                    "<b>Persistent Saved Stacks:</b> Saved stacks now persist correctly across reloads using localStorage.",
                    "<b>Inline Stack Editing:</b> Supplements can now be removed directly from the timeline."
                ]
            },
            {
                type: "design",
                icon: "🎨",
                title: "UI & UX Improvements",
                items: [
                    "Improved export modal layout with clearer hierarchy.",
                    "Cleaner PDF visual structure with proper section separation.",
                    "More readable spacing and typography in exported files.",
                    "Consistent formatting across TXT, PDF, and Clipboard exports.",
                    "Compact one-line supplement cards for better density.",
                    "Mobile-friendly delete action always visible.",
                    "Premium hover interactions on timeline items."
                ]
            },
            {
                type: "fix",
                icon: "🛠",
                title: "Critical Fixes",
                items: [
                    "Fixed broken Czech characters and emoji corruption in PDF exports.",
                    "Fixed stack not refreshing in the timeline after loading a saved profile.",
                    "Fixed incorrect init order causing race conditions.",
                    "Fixed saved stacks reappearing after deletion.",
                    "Fixed invalid stack IDs after product database updates.",
                    "Improved validation when loading stacks from shared URLs.",
                    "<b>Fixed supplement removal bug caused by string vs number ID mismatch.</b>",
                    "Fixed click handling inside dynamically rendered timeline elements.",
                    "Fixed mobile interaction issues with hover-dependent UI elements."
                ]
            }
        ]
    },

    {
        version: "2.0",
        date: "2025-01-12",
        title: "The Glass & Global Update",
        badge: "MAJOR",
        description: "A complete visual overhaul bringing the 'Glassoring Design' glassmorphism aesthetic, full bilingual support, and a smarter stack analysis engine.",
        changes: [
            {
                type: "new",
                icon: "✨",
                title: "New Features",
                items: [
                    "<b>Full Bilingual Support:</b> Instant switching between Czech and English for all content including descriptions.",
                    "<b>Smart Timeline:</b> The 'My Stack' panel now auto-generates a daily schedule based on your items.",
                    "<b>Expanded Database:</b> 50+ supplements with detailed synergy and conflict data."
                ]
            },
            {
                type: "design",
                icon: "🎨",
                title: "Visual & UX",
                items: [
                    "<b>Glassoring Design:</b> Deep glassmorphism (backdrop-blur-2xl), refined borders, and premium geometry.",
                    "<b>Better Sidebar:</b> Fixed-height independent scrolling - no more scrolling the whole page to see your stack.",
                    "<b>Compact Footer:</b> A clean, minimalist footer design that saves vertical space."
                ]
            },
            {
                type: "fix",
                icon: "🔧",
                title: "Fixes & Improvements",
                items: [
                    "Fixed translation duplication bugs in the UI.",
                    "Improved Dark Mode contrast for glass panels.",
                    "Removed the 'Trash' icon from the toolbar for a cleaner look."
                ]
            }
        ]
    }
];

// --- RENDER LOGIC ---

document.addEventListener('DOMContentLoaded', () => {
    initUpdatesModal();
});

function initUpdatesModal() {
    // 1. Create Modal HTML Structure if it doesn't exist
    if (!document.getElementById('updates-modal')) {
        const modalHTML = `
        <div id="updates-modal" class="fixed inset-0 z-[250] hidden" role="dialog" aria-modal="true" aria-labelledby="updates-title">
            <div class="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity opacity-0" id="updates-backdrop"></div>
            
            <div class="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
                <div id="updates-content" class="w-full bg-white/90 dark:bg-[#1C1C1E]/90 backdrop-blur-2xl rounded-[2rem] shadow-2xl border border-white/50 dark:border-white/10 flex flex-col max-h-[85vh] transform scale-95 opacity-0 transition-all duration-300 pointer-events-auto overflow-hidden">
                    
                    <div class="px-6 py-5 border-b border-slate-200/50 dark:border-white/10 flex justify-between items-center bg-white/50 dark:bg-[#2C2C2E]/50 shrink-0">
                        <h2 class="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <span id="updates-title">Release notes</span>
                        </h2>
                        <button id="updates-close" class="p-2 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition">
                            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M6 18L18 6M6 6l12 12"></path></svg>
                        </button>
                    </div>

                    <div class="overflow-y-auto p-6 custom-scrollbar space-y-8" id="updates-body">
                        </div>

                    <div class="p-5 border-t border-slate-200/50 dark:border-white/10 bg-slate-50/80 dark:bg-[#2C2C2E]/80 shrink-0">
                        <button id="updates-ok-btn" class="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold shadow-lg shadow-brand-500/30 transition transform active:scale-95">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    // 2. Event Listeners
    const toggleBtn = document.getElementById('updates-toggle');
    const modal = document.getElementById('updates-modal');
    const backdrop = document.getElementById('updates-backdrop');
    const content = document.getElementById('updates-content');
    const closeBtn = document.getElementById('updates-close');
    const okBtn = document.getElementById('updates-ok-btn');

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => openUpdates(modal, backdrop, content));
    }

    [closeBtn, okBtn, backdrop].forEach(el => {
        if (el) el.addEventListener('click', () => closeUpdates(modal, backdrop, content));
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
            closeUpdates(modal, backdrop, content);
        }
    });
}

function openUpdates(modal, backdrop, content) {
    renderUpdatesContent();
    modal.classList.remove('hidden');
    // Animation frame for transition
    requestAnimationFrame(() => {
        backdrop.classList.remove('opacity-0');
        content.classList.remove('scale-95', 'opacity-0');
        content.classList.add('scale-100', 'opacity-100');
    });
    document.body.classList.add('updates-open');
    document.getElementById('updates-close')?.focus();
}

function closeUpdates(modal, backdrop, content) {
    backdrop.classList.add('opacity-0');
    content.classList.remove('scale-100', 'opacity-100');
    content.classList.add('scale-95', 'opacity-0');

    setTimeout(() => {
        modal.classList.add('hidden');
        document.body.classList.remove('updates-open');
        document.getElementById('updates-toggle')?.focus({preventScroll:true});
    }, 300);
}

function renderUpdatesContent() {
    const container = document.getElementById('updates-body');
    if (!container) return;

    const cs = window.SG?.state?.lang === 'cs';
    const title = document.getElementById('updates-title'); if (title) title.textContent = cs ? 'Historie verzí' : 'Release notes';
    const close = document.getElementById('updates-close'); if (close) close.setAttribute('aria-label', cs ? 'Zavřít' : 'Close');
    const ok = document.getElementById('updates-ok-btn'); if (ok) ok.textContent = cs ? 'Zavřít' : 'Close';
    container.innerHTML = (cs ? '<p class="sg-history-note">Starší poznámky k vydání jsou v angličtině.</p>' : '') + changeLogData.map(log => `
        <div class="space-y-4">
            <div class="flex items-center justify-between">
                <div>
                    <div class="flex items-center gap-2 mb-1">
                        <span class="text-xs font-bold px-2 py-0.5 rounded text-brand-700 bg-brand-100 dark:text-brand-300 dark:bg-brand-900/40 border border-brand-200 dark:border-brand-800">v${log.version}</span>
                        <span class="text-xs text-slate-400 font-medium">${log.date}</span>
                    </div>
                    <h3 class="text-xl font-bold text-slate-900 dark:text-white">${(cs && log.titleCs || log.title).replace(/^V?[\d.]+\s*[—–-]\s*/i, '')}</h3>
                </div>
                ${log.badge ? `<span class="text-[10px] font-extrabold uppercase tracking-widest px-2 py-1 rounded bg-slate-900 text-white dark:bg-white dark:text-black">${log.badge}</span>` : ''}
            </div>
            
            <p class="text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-slate-100 dark:bg-white/5 p-3 rounded-xl border border-slate-200 dark:border-white/5">
                ${cs && log.descriptionCs || log.description}
            </p>

            <div class="space-y-4 pt-2">
                ${log.changes.map(section => `
                    <div>
                        <h4 class="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                            ${window.SG.helpers.svgIcon(section.type === 'fix' ? 'check' : section.type === 'design' ? 'grid' : 'plus')} ${cs && section.titleCs || section.title}
                        </h4>
                        <ul class="space-y-2">
                            ${(cs && section.itemsCs || section.items).map(item => `
                                <li class="text-sm text-slate-700 dark:text-slate-300 flex items-start gap-2.5">
                                    <span class="w-1.5 h-1.5 rounded-full bg-slate-300 dark:bg-slate-600 mt-2 shrink-0"></span>
                                    <span class="leading-relaxed">${item}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `).join('')}
            </div>
        </div>
    `).join('<div class="w-full h-px bg-slate-200 dark:bg-white/10 my-6"></div>');
}

window.changeLogData = changeLogData;
