(function () {
    var isDark = false;
    try {
        var mode = window.localStorage.getItem('themeMode');
        if (mode === 'dark' || mode === 'light') isDark = mode === 'dark';
        else if (mode === 'system') isDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
        else {
            var legacy = window.localStorage.getItem('darkMode');
            isDark = legacy === null
                ? !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches)
                : legacy === 'true';
        }
    } catch (error) {
        isDark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    }
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
    window.__SG_DARK__ = isDark;
    document.addEventListener('DOMContentLoaded', function () {
        document.body.classList.toggle('dark', isDark);
    }, { once: true });
})();
