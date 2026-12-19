// =================================================================
// --- UI TRANSLATIONS — V3.5 (COMPLETE, ZERO HARDCODED STRINGS) ---
// =================================================================

const uiTranslations = {
  cs: {
    // Header / profile
    genderMale:    "Muž 👨",
    genderFemale:  "Žena 👩",
    langCode:      "CZ",

    // Sidebar titles
    stackTitle:    "Můj stack",
    reset:         "Reset",
    emptyStack:    "Zatím prázdné",
    emptyHint:     "Přidej položky kliknutím na +",
    profile:       "Profil:",
    userLabel:     "Uživatel",
    activeLabel:   "Aktivní",
    harmonogram:   "Harmonogram",

    // Stack overview (descriptive counts, not a safety score)
    stackScore:     "Přehled stacku",
    stackOverviewTitle: "Přehled stacku",
    stackOverviewItems: "položek",
    stackOverviewFlags: "upozornění k ověření",
    stackOverviewPairings: "katalogových vazeb",
    stackOverviewNote: "Nejde o hodnocení bezpečnosti ani účinnosti.",

    // Warnings
    warningTitle:  "⚠️ Upozornění k ověření",
    warning:       "⚠️ Upozornění",
    tip:           "💡 Tip",

    // Schedule slots
    dailyPlan:     "Denní plán",
    morning:       "Ráno",
    preWorkout:    "Před tréninkem",
    intraWorkout:  "Během tréninku",
    postWorkout:   "Po tréninku",
    evening:       "Večer",
    anytime:       "Kdykoliv",

    // Action buttons
    save:          "Uložit",
    export:        "Exportovat",
    copy:          "Kopírovat",
    share:         "Sdílet",
    compareBtn:    "Porovnat",
    backup:        "Backup",
    import:        "Import",

    // Export
    exportTitle:      "Export stacku",
    exportSubtitle:   "Supplement Guide · tommyy.fit",
    exportCancel:     "Zrušit",
    txtExportReady:   "✅ TXT export připraven",
    pdfExportReady:   "✅ PDF export připraven",
    exportEmpty:      "Stack je prázdný",
    exportSectionHdr: "Přehled stacku",
    exportProfile:    "Profil",
    exportGenerated:  "Vygenerováno",
    exportAuthor:     "Autor",
    exportMale:       "Muž",
    exportFemale:     "Žena",
    exportBenefits:   "Přínosy",
    exportTiming:     "Časování",

    // Search & filters
    searchPlaceholder: "Hledat (např. kreatin)",
    notFound:          "Nenalezeny žádné výsledky",
    cats: {
      All:       "Vše",
      Síla:      "Síla",
      Zdraví:    "Zdraví",
      Spánek:    "Spánek",
      Energie:   "Energie",
      Nootropika:"Nootropika"
    },

    // Modal detail
    benefits:    "✅ Přínosy",
    usage:       "ℹ️ Jak užívat",
    dose:        "Orientační dávkování:",
    timing:      "Kdy užívat:",
    synergy:     "Možné kombinace",
    conflicts:   "Možné kolize",
    studies:     "Studie",
    studyLabel:  "Vědecká studie",
    addStack:    "Přidat do stacku",
    removeStack: "Odebrat ze stacku",
    detail:      "Detail",
    modalFooterNote: "Orientační přehled, ne osobní doporučení. Zdroje a interakce nemusí být úplné; absence upozornění neznamená, že je kombinace bezpečná.",

    // Confidence
    confidenceHigh:   "Silnější důkazy",
    confidenceMedium: "Omezené důkazy",
    confidenceLow:    "Předběžné důkazy",

    // Profile
    man:   "Muž",
    woman: "Žena",

    // Toast
    toastAdded:   "Přidáno do stacku",
    toastRemoved: "Odebráno ze stacku",

    // Misc
    disclaimer: "Informativní přehled, ne lékařské doporučení. Dávkování a interakce ověř u aktuálních zdrojů a odborníka.",

    // Preset stacks
    presetTitle:    "Rychlý start",
    presetSleep:    "💤 Spánek",
    presetStrength: "💪 Síla",
    presetEnergy:   "⚡ Energie",
    presetFocus:    "🧠 Focus",
    presetHealth:   "🛡️ Zdraví",
    presetLoaded:   "Preset načten",

    // Compare
    compareTitle:  "Porovnání doplňků",
    compareClose:  "Zavřít",
    compareClear:  "Vymazat",
    compareHint:   "Klikni Detail a přidej do porovnání (max 3)",
    compareAddOne: "Přidej alespoň 1 další",
    compareMax:    "Max 3 doplňky k porovnání",
    compareDosage: "Dávkování",
    compareTiming: "Časování",
    compareBenef:  "Přínosy",
    compareSyn:    "Možné kombinace",
    compareCon:    "Možné kolize",
    compareEvid:   "Označení důkazů",

    // Saved stacks
    savedProfilesTitle: "Uložené profily",
    saveStackPrompt:    "Zadej název stacku:",
    stackExists:        "Stack \"{name}\" již existuje. Přepsat?",
    stackSaved:         "Stack uložen",
    stackOverwritten:   "Stack přepsán",
    stackLoaded:        "Stack načten",
    stackDeleted:       "Stack smazán",
    deleteConfirm:      "Smazat stack \"{name}\"?",
    loadConfirm:        "Načíst stack \"{name}\"? Přepíše aktuální stack.",
    clearConfirm:       "Opravdu smazat celý stack?",
    stackImported:      "Stack importován",
    invalidLink:        "Neplatný odkaz",
    linkCopied:         "Odkaz zkopírován",
    stackEmpty:         "Stack je prázdný",
    shareStack:         "Sdílet stack",
    copyOk:             "Kopírováno",
    sortRecommended:    "Katalogové pořadí",
    sortEvidence:       "Síla důkazů",
    sortAZ:             "A–Z", viewIngredients:"Složky",viewProducts:"Produkty",brandAll:"Všechny značky",productCatalogNote:"Výběr variant z oficiálních produktových stránek; nejde o úplný sortiment ani laboratorní ověření.",productSourceChecked:"Stránka výrobce zkontrolována",productSourceConflict:"Rozpor v údajích · ověř etiketu",productOfficialPage:"Oficiální stránka",productIngredientDetail:"Detail složky",productManufacturerServing:"Porce uvedená výrobcem",productManufacturerCategory:"Kategorie uvedená výrobcem",reviewPending:"Položka čeká na odbornou a zdrojovou kontrolu.",legacyPendingDescription:"Původní popis čeká na odborné a zdrojové ověření; nejde o doporučení.",legacyDoseNote:"Původní údaj není ověřen pro konkrétní výrobek. Řiď se aktuální etiketou.",manufacturerDoseNote:"Údaj z etikety nebo stránky výrobce, nikoli osobní doporučení.",legalDisclaimer:"Informativní katalog, ne osobní doporučení. Ověř aktuální etiketu a zdravotní tvrzení.",reviewPendingShort:"Čeká na kontrolu",reviewedShort:"Zkontrolováno",legacyBenefitsHidden:"Přínosy čekají na odbornou a právní kontrolu.",legacySourceLabel:"Odkaz z původního katalogu · relevance neověřena",
    insightsTitle:      "Přehled stacku",
    insightStrong:      "Silný základ",
    insightBalanced:    "Vyvážené",
    insightCaution:     "Pozor",
    insightCore:        "Stack má dobrý základ z kvalitních doplňků.",
    insightSynergy:     "Katalog obsahuje odborně posouzený záznam kombinace; nezaručuje přínos.",
    insightConflict:    "Katalog označil položky, jejichž kombinaci je vhodné ověřit.",
    insightTiming:      "Časové zařazení je pouze orientační.",
    insightMinimal:     "Na začátek je to čisté a přehledné.",
    insightSleep:       "Večerní a stimulační položky drž časově odděleně.",
    insightValue:       "Položky sdílejí katalogový odkaz na ingredienci; ověř etikety a skutečná množství.",
    promptTitle:        "Uložit stack",
    promptConfirm:      "Uložit",
    confirmTitle:       "Potvrzení",
    confirmClearTitle:  "Vymazat stack",
    confirmDeleteTitle: "Smazat profil",
    confirmLoadTitle:   "Načíst profil",
    confirmOverwriteTitle: "Přepsat profil",
    dialogCancel:       "Zrušit",
    dialogConfirm:      "Potvrdit",
    dialogPlaceholder:  "Např. Night Recovery",
    backupReady:        "JSON záloha připravena",
    importReady:        "Stack importován z JSON",
    importInvalid:      "Soubor se nepodařilo načíst",
  },

  en: {
    // Header / profile
    genderMale:    "Man 👨",
    genderFemale:  "Woman 👩",
    langCode:      "EN",

    // Sidebar titles
    stackTitle:    "My Stack",
    reset:         "Reset",
    emptyStack:    "Nothing here yet",
    emptyHint:     "Add items by clicking +",
    profile:       "Profile:",
    userLabel:     "User",
    activeLabel:   "Active",
    harmonogram:   "Schedule",

    // Stack overview (descriptive counts, not a safety score)
    stackScore:     "Stack overview",
    stackOverviewTitle: "Stack overview",
    stackOverviewItems: "items",
    stackOverviewFlags: "notes to review",
    stackOverviewPairings: "catalogue pairings",
    stackOverviewNote: "This is not a safety or effectiveness rating.",

    // Warnings
    warningTitle:  "⚠️ Notes to review",
    warning:       "⚠️ Notice",
    tip:           "💡 Tip",

    // Schedule slots
    dailyPlan:    "Daily Plan",
    morning:      "Morning",
    preWorkout:   "Pre-workout",
    intraWorkout: "Intra-workout",
    postWorkout:  "Post-workout",
    evening:      "Evening",
    anytime:      "Anytime",

    // Action buttons
    save:         "Save",
    export:       "Export",
    copy:         "Copy",
    share:        "Share",
    compareBtn:   "Compare",
    backup:       "Backup",
    import:       "Import",

    // Export
    exportTitle:      "Export stack",
    exportSubtitle:   "Supplement Guide · tommyy.fit",
    exportCancel:     "Cancel",
    txtExportReady:   "✅ TXT export ready",
    pdfExportReady:   "✅ PDF export ready",
    exportEmpty:      "Stack is empty",
    exportSectionHdr: "Stack overview",
    exportProfile:    "Profile",
    exportGenerated:  "Generated",
    exportAuthor:     "Author",
    exportMale:       "Male",
    exportFemale:     "Female",
    exportBenefits:   "Benefits",
    exportTiming:     "Timing",

    // Search & filters
    searchPlaceholder: "Search (e.g. creatine)",
    notFound:          "No results found",
    cats: {
      All:       "All",
      Síla:      "Strength",
      Zdraví:    "Health",
      Spánek:    "Sleep",
      Energie:   "Energy",
      Nootropika:"Nootropics"
    },

    // Modal detail
    benefits:    "✅ Benefits",
    usage:       "ℹ️ How to use",
    dose:        "Reference dosage:",
    timing:      "Timing:",
    synergy:     "Listed pairings",
    conflicts:   "Potential conflicts",
    studies:     "Studies",
    studyLabel:  "Study",
    addStack:    "Add to stack",
    removeStack: "Remove from stack",
    detail:      "Details",
    modalFooterNote: "Informational reference, not personal advice. Sources and interactions may be incomplete; no warning does not mean a combination is safe.",

    // Confidence
    confidenceHigh:   "Stronger evidence",
    confidenceMedium: "Limited evidence",
    confidenceLow:    "Preliminary evidence",

    // Profile
    man:   "Man",
    woman: "Woman",

    // Toast
    toastAdded:   "Added to stack",
    toastRemoved: "Removed from stack",

    // Misc
    disclaimer: "Informational reference only, not medical advice. Verify current dosing and interactions with reliable sources and a qualified professional.",

    // Preset stacks
    presetTitle:    "Quick Start",
    presetSleep:    "💤 Sleep",
    presetStrength: "💪 Strength",
    presetEnergy:   "⚡ Energy",
    presetFocus:    "🧠 Focus",
    presetHealth:   "🛡️ Health",
    presetLoaded:   "Preset loaded",

    // Compare
    compareTitle:  "Compare Supplements",
    compareClose:  "Close",
    compareClear:  "Clear",
    compareHint:   "Click Details and add to compare (max 3)",
    compareAddOne: "Add at least 1 more",
    compareMax:    "Max 3 supplements to compare",
    compareDosage: "Dosage",
    compareTiming: "Timing",
    compareBenef:  "Benefits",
    compareSyn:    "Listed pairings",
    compareCon:    "Potential conflicts",
    compareEvid:   "Evidence label",

    // Saved stacks
    savedProfilesTitle: "Saved profiles",
    saveStackPrompt:    "Enter stack name:",
    stackExists:        "Stack \"{name}\" already exists. Overwrite?",
    stackSaved:         "Stack saved",
    stackOverwritten:   "Stack overwritten",
    stackLoaded:        "Stack loaded",
    stackDeleted:       "Stack deleted",
    deleteConfirm:      "Delete stack \"{name}\"?",
    loadConfirm:        "Load stack \"{name}\"? This will replace current stack.",
    clearConfirm:       "Clear entire stack?",
    stackImported:      "Stack imported",
    invalidLink:        "Invalid link",
    linkCopied:         "Link copied",
    stackEmpty:         "Stack is empty",
    shareStack:         "Share stack",
    copyOk:             "Copied",
    sortRecommended:    "Catalogue order",
    sortEvidence:       "Evidence",
    sortAZ:             "A–Z", viewIngredients:"Složky",viewProducts:"Produkty",brandAll:"Všechny značky",productCatalogNote:"Výběr variant z oficiálních produktových stránek; nejde o úplný sortiment ani laboratorní ověření.",productSourceChecked:"Stránka výrobce zkontrolována",productSourceConflict:"Rozpor v údajích · ověř etiketu",productOfficialPage:"Oficiální stránka",productIngredientDetail:"Detail složky",productManufacturerServing:"Porce uvedená výrobcem",productManufacturerCategory:"Kategorie uvedená výrobcem",reviewPending:"Položka čeká na odbornou a zdrojovou kontrolu.",legacyPendingDescription:"Původní popis čeká na odborné a zdrojové ověření; nejde o doporučení.",legacyDoseNote:"Původní údaj není ověřen pro konkrétní výrobek. Řiď se aktuální etiketou.",manufacturerDoseNote:"Údaj z etikety nebo stránky výrobce, nikoli osobní doporučení.",legalDisclaimer:"Informativní katalog, ne osobní doporučení. Ověř aktuální etiketu a zdravotní tvrzení.",reviewPendingShort:"Čeká na kontrolu",reviewedShort:"Zkontrolováno",legacyBenefitsHidden:"Přínosy čekají na odbornou a právní kontrolu.",legacySourceLabel:"Odkaz z původního katalogu · relevance neověřena",
    viewIngredients:"Ingredients", viewProducts:"Products", brandAll:"All brands",
    productCatalogNote:"Starter set of exact variants from official product pages; not a full range or batch laboratory verification.",
    productSourceChecked:"Manufacturer page checked", productSourceConflict:"Source conflict · check label",
    productOfficialPage:"Official product page", productIngredientDetail:"Ingredient details",
    productManufacturerServing:"Manufacturer serving", productManufacturerCategory:"Manufacturer category",
    reviewPending:"Legacy entry pending evidence and source review.", legacyPendingDescription:"Legacy description pending evidence/source review; not a recommendation.",
    legacyDoseNote:"Legacy catalogue value, not verified for a specific product. Follow the current label.",
    manufacturerDoseNote:"Manufacturer page/label value, not an individual recommendation.",
    legalDisclaimer:"Informational catalogue, not personal advice. Verify product labels, claims and interactions.",
    reviewPendingShort:"Pending review", reviewedShort:"Reviewed", legacyBenefitsHidden:"Benefits hidden until scientific and legal review is complete.",
    legacySourceLabel:"Legacy catalogue link · relevance unchecked", reviewStatusLabel:"Review status",
    insightsTitle:      "Stack overview",
    insightStrong:      "Strong base",
    insightBalanced:    "Balanced",
    insightCaution:     "Attention",
    insightCore:        "Your stack has a solid base of useful items.",
    insightSynergy:     "The catalogue contains an evidence-reviewed pairing record; this does not guarantee a benefit.",
    insightConflict:    "The catalogue flags combinations that are worth checking.",
    insightTiming:      "Timing groups are approximate only.",
    insightMinimal:     "A clean start without unnecessary clutter.",
    insightSleep:       "Keep evening and stimulant items separated in time.",
    insightValue:       "The items share a catalogue ingredient reference; check the labels and actual amounts.",
    promptTitle:        "Save stack",
    promptConfirm:      "Save",
    confirmTitle:       "Confirmation",
    confirmClearTitle:  "Clear stack",
    confirmDeleteTitle: "Delete profile",
    confirmLoadTitle:   "Load profile",
    confirmOverwriteTitle: "Overwrite profile",
    dialogCancel:       "Cancel",
    dialogConfirm:      "Confirm",
    dialogPlaceholder:  "E.g. Night Recovery",
    backupReady:        "JSON backup ready",
    importReady:        "Stack imported from JSON",
    importInvalid:      "Could not read the file",
  }
};


window.uiTranslations = uiTranslations;
