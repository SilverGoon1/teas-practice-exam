import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Celebrate } from "./Celebrate";
import { Home } from "./Home";
import { ThemeProvider } from "../theme";
import { CELEBRATIONS } from "../exam/celebrate";
import { freshProgress } from "../exam/progress";
import type { LevelId } from "../exam/levels";

afterEach(() => cleanup());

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

describe("level selector", () => {
  it("lets Sarah open any of the five levels and shows the trophy case", () => {
    render(
      <ThemeProvider>
        <Home
          progress={freshProgress()}
          practice={true}
          onPractice={() => undefined}
          onStartLevel={() => undefined}
          onStartSection={() => undefined}
          onStartClassic={() => undefined}
          onReplay={() => undefined}
        />
      </ThemeProvider>,
    );
    expect(screen.getByTestId("level-selector")).toBeTruthy();
    for (const n of [1, 2, 3, 4, 5]) {
      expect(screen.getByTestId("level-card-" + n)).toBeTruthy();
      expect((screen.getByTestId("trophy-" + n) as HTMLButtonElement).disabled).toBe(true);
    }
    expect(screen.getByTestId("trophy-case")).toBeTruthy();
    expect(screen.getByTestId("progress-hud")).toBeTruthy();
  });
});
