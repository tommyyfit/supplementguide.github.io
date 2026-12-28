export const changeLogData = [
    {
        version: '5.0.6', date: '2026-12-28',
        title: 'Atlas product cards', titleCs: 'Produktové karty Atlas',
        description: 'A cleaner category-colored catalogue with only the essentials at a glance.',
        descriptionCs: 'Přehledný barevný katalog, na první pohled jen to podstatné.',
        changes: [
            {type:'design',title:'Atlas cards',titleCs:'Karty Atlas',items:['Distinct category colors, clear product names and brands, and up to two recorded per-serving facts.','Cards are the default for new users; existing layout preferences are preserved.'],itemsCs:['Výrazné barvy kategorií, čitelné názvy a značky, nejvýše dva doložené údaje na porci.','Karty jsou výchozí pro nové uživatele; uložená volba zobrazení zůstává zachována.']},
            {type:'improvement',title:'Less clutter',titleCs:'Méně rušivých údajů',items:['Flavor, full source context and check dates are available in details. Source and classification warnings remain visible; disputed amounts are excluded from previews.'],itemsCs:['Příchuť, zdroje a datum kontroly jsou v detailu. Upozornění zůstávají viditelná; sporná množství se nezobrazují v náhledu.']}
        ]
    },
    {
        version: '5.0.5', date: '2026-12-28',
        title: 'Color-coded product catalogue', titleCs: 'Přehledný katalog podle kategorií',
        description: 'Distinct category sections, faster category navigation and more readable product identities.',
        descriptionCs: 'Výrazné sekce kategorií, rychlý výběr kategorie a čitelnější přehled produktů.',
        changes: [
            {type:'design',title:'Category navigation',titleCs:'Rozlišení kategorií',items:['Ten category tiles with icons, catalogue counts, fast result navigation and prominent grouped headings.','Category controls stay visible on phones and desktop; active filters can be removed individually.'],itemsCs:['Deset dlaždic kategorií s ikonami, počty, skokem na výsledky a výraznými skupinovými nadpisy.','Výběr kategorie je stále viditelný na mobilu i počítači a aktivní filtry lze jednotlivě odstranit.']},
            {type:'improvement',title:'Product clarity',titleCs:'Čitelnost produktů',items:['Structured list rows separate product names, variants, brands and recorded facts; category badges remain in alternative sorting and the static directory.','Source conflicts and classification uncertainties have distinct warnings; underlying facts, totals and saved plans are unchanged.'],itemsCs:['Strukturovaný rejstřík odděluje názvy, varianty, značky a zaznamenané složení; barevné kategorie zůstávají u jiného řazení i ve statickém seznamu.','Rozpory zdrojů a nejasná klasifikace jsou vizuálně odlišeny; údaje, součty i uložené plány beze změny.']}
        ]
    },
    {
        version: '5.0.4', date: '2026-12-28',
        title: 'Compact catalogue and reliable footer navigation', titleCs: 'Kompaktní rejstřík a funkční patička',
        description: 'Scan products more quickly and open the product directory directly from the footer, even offline.',
        descriptionCs: 'Rychlejší orientace v produktech a spolehlivé otevření seznamu produktů z patičky i offline.',
        changes: [
            {type:'fix',title:'Catalogue navigation',titleCs:'Navigace katalogu',items:['Footer opens the dedicated product directory at an explicit stable path.','The static product directory has a clearer brand layout and is available offline after installation.'],itemsCs:['Seznam produktů v patičce vede přímo do samostatného rejstříku.','Statický rejstřík má přehlednější uspořádání podle značek a po instalaci funguje offline.']},
            {type:'design',title:'Compact product list',titleCs:'Kompaktní výpis produktů',items:['Compact grouped rows with name, brand, variant, label preview and quick actions. Details and source warnings remain accessible.'],itemsCs:['Kompaktní řádky s názvem, značkou, variantou, náhledem a rychlými akcemi. Podrobnosti i upozornění zůstávají dostupné.']}
        ]
    },
    {
        version: '5.0.3', date: '2026-12-28',
        title: 'Search, discovery and accessibility', titleCs: 'Vyhledávání, přístupnost a samostatné produktové stránky',
        description: 'Find real products faster, with accessible search, label-based filters and public product references.',
        descriptionCs: 'Rychlejší orientace v konkrétních produktech, přístupné hledání, filtry podle doložených údajů a vlastní produktové stránky.',
        changes: [
            {type:'new',title:'Discover products',titleCs:'Orientace v produktech',items:['Multilingual multi-word search and keyboard-accessible suggestions.','Form, category, brand, data status and plan filters; brand and latest-check sorting. Unknown forms remain unknown.'],itemsCs:['Víceslovné dvojjazyčné hledání a našeptávač ovladatelný klávesnicí.','Filtr formy, kategorie, značky, stavu údajů a plánu; řazení podle značky a kontroly. Neurčené formy zůstávají neurčené.']},
            {type:'design',title:'Accessible index',titleCs:'Přístupný rejstřík',items:['Label-backed component previews, distinct amber warning states and visible desktop / collapsible mobile filters.','Clear focus indicators, better text contrast and existing system theme support.'],itemsCs:['Náhled doložených složek, rozlišená upozornění a viditelné filtry na desktopu, rozbalovací na mobilu.','Zřetelný fokus, lepší kontrast textu a zachovaný systémový motiv.']},
            {type:'new',title:'Public references',titleCs:'Produktové stránky',items:['60 real product pages with unique metadata, crawlable links and truthful Product structured data.','Sitemap and a no-JavaScript directory; no invented prices, images or ratings.'],itemsCs:['60 skutečných produktových stránek s vlastními metadaty, odkazy a pravdivými strukturovanými daty Product.','Mapa webu a rejstřík bez JavaScriptu; bez smyšlených cen, obrázků nebo hodnocení.']},
            {type:'improvement',title:'Efficiency and preservation',titleCs:'Výkon a zachování dat',items:['Release history loads on request and remains usable offline after installation.','Source records, scientific-review holds, existing plan and data formats remain unchanged.'],itemsCs:['Historie verzí se načítá na vyžádání a po instalaci funguje offline.','Zdrojové záznamy, omezení vědeckého posouzení, plán i formát dat zůstávají beze změny.']}
        ]
    },
    {
        version: '5.0.2', date: '2026-12-28',
        title: 'Product-first workspace', titleCs: 'Produktový katalog a osobní plán',
        description: 'A clearer product catalogue, expanded filters and a refreshed settings and footer experience.',
        descriptionCs: 'Přehledný katalog konkrétních produktů, rozšířené filtry, nové nastavení a patička.',
        changes: [
            {type:'new',title:'Product discovery',titleCs:'Orientace v produktech',items:['Only products are listed, with label facts and linked ingredient references in their details.','Filter by type, label-data status and personal plan; sort A–Z or Z–A.'],itemsCs:['V rejstříku jsou pouze konkrétní produkty; údaje o složkách jsou v jejich detailu.','Filtruj podle typu, stavu údajů a vlastního plánu; řaď A–Z nebo Z–A.']},
            {type:'design',title:'Glass interface',titleCs:'Moderní skleněné rozhraní',items:['Refined personal plan, SVG settings controls, adaptive cards and useful footer navigation.','Short, responsive transitions respect reduced motion.'],itemsCs:['Doladěný osobní plán, SVG ikony v nastavení, adaptivní karty a užitečná navigace v patičce.','Krátké plynulé přechody respektují omezený pohyb.']},
            {type:'fix',title:'Preservation',titleCs:'Zachování dat',items:['Existing catalogue records, plans and routines are retained; no new scientific review claims.'],itemsCs:['Stávající záznamy, plány a rutina zůstávají zachovány; bez nových tvrzení o vědecké kontrole.']}
        ]
    },
    {
        version: '5.0.1', date: '2026-12-28',
        title: 'Mobile experience, motion and evidence clarity', titleCs: 'Mobilní rozhraní, animace a důvěryhodnost',
        description: 'Refined everyday interactions, consistent bilingual controls and a clear separation of legacy references from reviewed evidence.',
        descriptionCs: 'Pohodlnější každodenní ovládání, jednotné dvojjazyčné popisky a oddělení historických odkazů od ověřených důkazů.',
        changes: [
            { type: 'design', title: 'Interface refinement', titleCs: 'Doladění rozhraní', items: ['Larger touch targets, compact filters and readable routine controls on phones.', 'Subtle, bounded feedback respects reduced-motion preferences.'], itemsCs: ['Větší dotykové plochy, kompaktní filtry a čitelnější ovládání rutiny na mobilu.', 'Jemná a krátká zpětná vazba respektuje omezení pohybu.'] },
            { type: 'fix', title: 'Localization and updates', titleCs: 'Lokalizace a aktualizace', items: ['Consistent Czech and English backup, import and restore controls.', 'Versioned offline update preserves the existing plan, routine and profiles.'], itemsCs: ['Jednotné české a anglické popisky záloh, importu a obnovy.', 'Verzovaná offline aktualizace zachovává plán, rutinu a profily.'] },
            { type: 'fix', title: 'Evidence safeguards', titleCs: 'Ochrana vědecké integrity', items: ['Historical references without verified claim linkage are not shown as evidence.', 'All 57 legacy ingredients remain pending scientific review; source data is preserved.'], itemsCs: ['Historické odkazy bez ověřené vazby na tvrzení se nezobrazují jako důkaz.', 'Všech 57 původních složek nadále čeká na odborné posouzení; zdrojová data jsou zachována.'] }
        ]
    },
    {
        version: '5.0.0', date: '2026-12-27',
        title: 'Library and product comparison', titleCs: 'Knihovna a porovnání produktů',
        description: 'Explore the revised library and compare up to three product variants side by side.',
        descriptionCs: 'Procházej novou knihovnu a porovnej až tři varianty produktů vedle sebe.',
        changes: [{
            type: 'design', title: 'Highlights', titleCs: 'Hlavní změny',
            items: ['New icons, responsive controls and keyboard navigation.', 'Product details stay open as you adjust servings.', 'Offline access to the privacy page.'],
            itemsCs: ['Nové ikony, responzivní ovládání a navigace klávesnicí.', 'Podrobnosti zůstanou při změně porce otevřené.', 'Stránka o soukromí je dostupná i offline.']
        }]
    },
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
