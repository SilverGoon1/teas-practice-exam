import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Celebrate } from "./Celebrate";
import { Home } from "./Home";
import { ThemeProvider } from "../theme";
import { CELEBRATIONS } from "../exam/celebrate";
import { completeLevel, freshProgress } from "../exam/progress";
import type { LevelId } from "../exam/levels";

afterEach(() => cleanup());

const SPOILERS = ["Daisy", "Tulip", "Peony", "Orchid", "Grandmaster Royal", "trophy case", "Bouquet trophy"];

function renderHome(progress = freshProgress(), resume: { track: "classic" | "level"; level: LevelId } | null = null) {
  return render(
    <ThemeProvider>
      <Home
        progress={progress}
        practice={true}
        resume={resume}
        onPractice={() => undefined}
        onStartLevel={() => undefined}
        onStartSection={() => undefined}
        onStartClassic={() => undefined}
        onReplay={() => undefined}
        onResume={() => undefined}
      />
    </ThemeProvider>,
  );
}

describe("congratulations pop-ups", () => {
  it("shows Congratulations, Sarah! and a unique bouquet for every level", () => {
    ([1, 2, 3, 4, 5] as LevelId[]).forEach((level) => {
      const { unmount } = render(<Celebrate level={level} onClose={() => undefined} />);
      expect(screen.getByTestId("celebrate-modal").getAttribute("data-level")).toBe(String(level));
      expect(screen.getByRole("heading", { name: "Congratulations, Sarah!" })).toBeTruthy();
      expect(screen.getByTestId("bouquet-" + level)).toBeTruthy();
      expect(screen.getByText(CELEBRATIONS[level].bouquetName)).toBeTruthy();
      expect(screen.getByText(CELEBRATIONS[level].message)).toBeTruthy();
      unmount();
    });
    const names = Object.values(CELEBRATIONS).map((c) => c.bouquetName);
    expect(new Set(names).size).toBe(5);
  });
});

describe("Duolingo start path", () => {
  it("shows a sequential path, keeps Level 1 active, and hides every reward spoiler", () => {
    renderHome();
    expect(screen.getByTestId("level-selector")).toBeTruthy();
    expect(screen.getByTestId("progress-hud")).toBeTruthy();
    expect(screen.getByTestId("start-cta").textContent).toBe("Start Level 1");
    expect(screen.getByTestId("start-callout").textContent).toBe("START");
    expect(screen.getByTestId("level-card-1").getAttribute("data-state")).toBe("current");
    for (const n of [2, 3, 4, 5]) {
      expect(screen.getByTestId("level-card-" + n).getAttribute("data-state")).toBe("locked");
      expect((screen.getByTestId("level-card-" + n) as HTMLButtonElement).disabled).toBe(true);
    }
    expect(screen.queryByTestId("trophy-case")).toBeNull();
    expect(screen.queryByTestId("rewards-btn")).toBeNull();
    expect(screen.queryByTestId("bouquet-1")).toBeNull();
    const text = document.body.textContent ?? "";
    for (const spoiler of SPOILERS) expect(text.includes(spoiler)).toBe(false);
  });

  it("unlocks the next level after completion and only then reveals earned rewards", () => {
    let progress = completeLevel(freshProgress(), 1, 88, true);
    progress = completeLevel(progress, 2, 79, true);
    renderHome(progress);
    expect(screen.getByTestId("level-card-1").getAttribute("data-state")).toBe("completed");
    expect(screen.getByTestId("level-card-2").getAttribute("data-state")).toBe("completed");
    expect(screen.getByTestId("level-card-3").getAttribute("data-state")).toBe("current");
    expect(screen.getByTestId("level-card-4").getAttribute("data-state")).toBe("locked");
    expect(screen.getByTestId("start-cta").textContent).toBe("Start Level 3");
    expect(screen.getByTestId("rewards-btn").textContent).toBe("Rewards (2)");
    expect(screen.queryByText(CELEBRATIONS[3].bouquetName)).toBeNull();
    expect(screen.queryByText(CELEBRATIONS[4].bouquetName)).toBeNull();
    expect(screen.queryByText(CELEBRATIONS[5].bouquetName)).toBeNull();
    fireEvent.click(screen.getByTestId("rewards-btn"));
    expect(screen.getByTestId("rewards-modal")).toBeTruthy();
    expect(screen.getByText(CELEBRATIONS[1].bouquetName)).toBeTruthy();
    expect(screen.getByText(CELEBRATIONS[2].bouquetName)).toBeTruthy();
    expect(screen.queryByTestId("reward-card-3")).toBeNull();
    expect(screen.queryByText(CELEBRATIONS[3].bouquetName)).toBeNull();
  });

  it("shows RESUME when an attempt is saved in progress", () => {
    renderHome(freshProgress(), { track: "level", level: 1 });
    expect(screen.getByTestId("start-callout").textContent).toBe("RESUME");
    expect(screen.getByTestId("start-cta").textContent).toBe("Resume Level 1");
  });

  it("keeps settings, themes, and the classic exam reachable", () => {
    renderHome();
    fireEvent.click(screen.getByTestId("settings-btn"));
    expect(screen.getByTestId("settings-menu")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Harbor" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Library" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Grove" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Lamp" })).toBeTruthy();
    expect(screen.getByTestId("classic-exam-btn")).toBeTruthy();
  });
});
