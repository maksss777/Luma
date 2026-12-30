// Runs before the first paint, so a saved dark theme does not flash white.
document.documentElement.dataset.theme=localStorage.theme==='dark'?'dark':'light'
