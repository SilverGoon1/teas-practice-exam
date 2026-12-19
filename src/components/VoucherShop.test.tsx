import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { VoucherShop } from "./VoucherShop";
import { completeLevel, freshProgress } from "../exam/progress";
import type { LevelId } from "../exam/levels";

afterEach(() => cleanup());

describe("voucher shop", () => {
  it("never shows Need 0 more pts when redeem returns null", () => {
    let progress = freshProgress();
    ([1, 2, 3] as LevelId[]).forEach((level) => {
      progress = completeLevel(progress, level, 80, true);
    });
    render(<VoucherShop progress={progress} onRedeem={() => null} onClose={() => undefined} />);
    fireEvent.click(screen.getByTestId("redeem-candy"));
    expect(screen.queryByText("Need 0 more pts")).toBeNull();
    expect(screen.getByText("Could not redeem this voucher. Try again.")).toBeTruthy();
  });
});
