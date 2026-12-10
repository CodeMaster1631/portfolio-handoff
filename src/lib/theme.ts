type Theme = "light" | "dark";

const storageKey = "portfolio-theme";
const systemDarkQuery = "(prefers-color-scheme: dark)";

export const themeInitialization = `
  try {
    const theme = localStorage.getItem(${JSON.stringify(storageKey)});
    if (theme === "light" || theme === "dark") {
      document.documentElement.dataset.theme = theme;
    }
  } catch {}
`;

export function getTheme(): Theme {
  const theme = document.documentElement.dataset.theme;
  if (theme === "light" || theme === "dark") return theme;
  return window.matchMedia(systemDarkQuery).matches ? "dark" : "light";
}

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(storageKey, theme);
  } catch {
    // The theme remains active for this page if storage is unavailable.
  }
}

export function subscribeToTheme(onChange: () => void) {
  const systemTheme = window.matchMedia(systemDarkQuery);
  const root = document.documentElement;
  const observer = new MutationObserver(onChange);
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

  function syncTheme(event: StorageEvent) {
    if (event.storageArea !== window.localStorage || (event.key !== storageKey && event.key !== null)) return;
    const theme = event.newValue;
    if (theme === "light" || theme === "dark") root.dataset.theme = theme;
    else delete root.dataset.theme;
  }

  window.addEventListener("storage", syncTheme);
  systemTheme.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("storage", syncTheme);
    systemTheme.removeEventListener("change", onChange);
    observer.disconnect();
  };
}
