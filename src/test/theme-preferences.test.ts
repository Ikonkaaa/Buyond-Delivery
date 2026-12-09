import { beforeEach, describe, expect, it } from "vitest";

import { setBaseTheme, setNewYearMode } from "@/lib/theme-preferences";

describe("Theme preferences", () => {
  beforeEach(() => {
    document.documentElement.className = "";
    localStorage.clear();
  });

  it("enables the New Year mode over the light theme", () => {
    setBaseTheme("light");
    setNewYearMode(true);

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.classList.contains("theme-new-year")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("light");
    expect(localStorage.getItem("new-year")).toBe("on");
  });

  it("enables the New Year mode over the dark theme", () => {
    setBaseTheme("dark");
    setNewYearMode(true);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("theme-new-year")).toBe(true);
    expect(localStorage.getItem("theme")).toBe("dark");
    expect(localStorage.getItem("new-year")).toBe("on");
  });

  it("keeps the base theme when the New Year mode is disabled", () => {
    setBaseTheme("dark");
    setNewYearMode(true);
    setNewYearMode(false);

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("theme-new-year")).toBe(false);
    expect(localStorage.getItem("new-year")).toBe("off");
  });

  it("keeps the New Year mode when the base theme changes", () => {
    setBaseTheme("dark");
    setNewYearMode(true);
    setBaseTheme("light");

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.classList.contains("theme-new-year")).toBe(true);
    expect(localStorage.getItem("new-year")).toBe("on");
  });
});
