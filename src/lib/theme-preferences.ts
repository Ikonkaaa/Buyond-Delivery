export type BaseTheme = "light" | "dark";

export function setBaseTheme(theme: BaseTheme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  localStorage.setItem("theme", theme);
}

export function setNewYearMode(enabled: boolean) {
  document.documentElement.classList.toggle("theme-new-year", enabled);
  localStorage.setItem("new-year", enabled ? "on" : "off");
}
