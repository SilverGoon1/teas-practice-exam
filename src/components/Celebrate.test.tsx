import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Celebrate } from "./Celebrate";
import { Home } from "./Home";
import { ThemeProvider } from "../theme";
import { CELEBRATIONS } from "../exam/celebrate";
import { completeLevel, freshProgress, redeemVoucher } from "../exam/progress";
import type { RedeemedVoucher, VoucherId } from "../exam/progress";
import type { LevelId } from "../exam/levels";

afterEach(() => cleanup());

const SPOILERS = ["Daisy", "Tulip", "Peony", "Orchid", "Grandmaster Royal", "trophy case", "Bouquet trophy"];

function renderHome(
  progress = freshProgress(),
  resume: { track: "classic" | "level"; level: LevelId } | null = null,
  onRedeem: (id: VoucherId) => RedeemedVoucher | null = () => null,
) {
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
        onRedeem={onRedeem}
        onReset={() => undefined}
      />
    </ThemeProvider>,
  );
}

describe("congratulations pop-ups", () => {
  it("shows Congratulations, Sarah! and a unique bouquet for every level", () => {
    ([1, 2, 3, 4, 5] as LevelId[]).forEach((level) => {
      const gained = { 1: 25, 2: 50, 3: 75, 4: 100, 5: 125 }[level];
      const { unmount } = render(<Celebrate level={level} points={gained} pointsEarned={gained} onClose={() => undefined} />);
      expect(screen.getByTestId("celebrate-modal").getAttribute("data-level")).toBe(String(level));
      expect(screen.getByRole("heading", { name: "Congratulations, Sarah!" })).toBeTruthy();
      expect(screen.getByTestId("celebrate-points").textContent).toBe("+" + gained + " pts");
      expect(screen.getByTestId("celebrate-balance").textContent).toBe("Balance " + gained + " pts");
      expect(screen.getByTestId("bouquet-" + level)).toBeTruthy();
      expect(screen.getByText(CELEBRATIONS[level].bouquetName)).toBeTruthy();
      expect(screen.getByText(CELEBRATIONS[level].message)).toBeTruthy();
      unmount();
    });
    const names = Object.values(CELEBRATIONS).map((c) => c.bouquetName);
    expect(new Set(names).size).toBe(5);
  });

  it("hides the +pts badge when no new points were earned and still shows the balance", () => {
    render(<Celebrate level={5} points={375} pointsEarned={0} replay onClose={() => undefined} />);
    expect(screen.getByTestId("celebrate-points").textContent).toBe("Already earned");
    expect(screen.getByTestId("celebrate-points").textContent).not.toContain("+");
    expect(screen.getByTestId("celebrate-balance").textContent).toBe("Balance 375 pts");
  });
});

describe("Duolingo start path", () => {
  it("shows a sequential path, keeps Level 1 active, and hides every reward spoiler", () => {
    renderHome();
    expect(screen.getByTestId("level-selector")).toBeTruthy();
    expect(screen.getByTestId("trail-scene")).toBeTruthy();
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

  it("closes the reset confirmation with Escape", () => {
    renderHome();
    fireEvent.click(screen.getByTestId("settings-btn"));
    fireEvent.click(screen.getByTestId("reset-progress-btn"));
    expect(screen.getByTestId("reset-confirm")).toBeTruthy();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("reset-confirm")).toBeNull();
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

  it("opens the points shop from the top-right badge and shows insufficient-point messaging", () => {
    renderHome();
    expect(screen.getByTestId("points-btn").textContent).toContain("0");
    fireEvent.click(screen.getByTestId("points-btn"));
    expect(screen.getByTestId("voucher-shop")).toBeTruthy();
    expect(screen.getByTestId("shop-balance").textContent).toBe("0 pts");
    expect(screen.getByTestId("need-candy").textContent).toBe("Need 75 more pts");
    expect(screen.queryByTestId("redeem-candy")).toBeNull();
    const text = document.body.textContent ?? "";
    for (const spoiler of SPOILERS) expect(text.includes(spoiler)).toBe(false);
  });

  it("redeems a voucher and can reopen the Sarah voucher card", () => {
    let progress = freshProgress();
    ([1, 2, 3] as LevelId[]).forEach((level) => {
      progress = completeLevel(progress, level, 80, true);
    });
    const { rerender } = renderHome(progress, null, (id) => {
      const result = redeemVoucher(progress, id, new Date("2026-12-19T12:00:00Z"));
      if (!result.ok) return null;
      progress = result.progress;
      rerender(
        <ThemeProvider>
          <Home
            progress={progress}
            practice={true}
            resume={null}
            onPractice={() => undefined}
            onStartLevel={() => undefined}
            onStartSection={() => undefined}
            onStartClassic={() => undefined}
            onReplay={() => undefined}
            onResume={() => undefined}
            onReset={() => undefined}
            onRedeem={(next) => {
              const again = redeemVoucher(progress, next, new Date("2026-12-19T12:00:00Z"));
              if (!again.ok) return null;
              progress = again.progress;
              return again.progress.vouchers[again.progress.vouchers.length - 1] ?? null;
            }}
          />
        </ThemeProvider>,
      );
      return result.progress.vouchers[result.progress.vouchers.length - 1] ?? null;
    });
    fireEvent.click(screen.getByTestId("points-btn"));
    fireEvent.click(screen.getByTestId("redeem-candy"));
    expect(screen.getByTestId("voucher-card")).toBeTruthy();
    expect(screen.getByText("Bag of Candy")).toBeTruthy();
    expect(screen.getByText("For Sarah")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Close card" }));
    expect(screen.getByTestId("redeemed-candy")).toBeTruthy();
  });
});
