import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Calculator } from "./Calculator";

afterEach(() => cleanup());

describe("calculator keyboard handling", () => {
  it("ignores keydown events while a fill-in answer field is focused", () => {
    render(
      <>
        <Calculator />
        <input data-testid="fill-answer" defaultValue="" />
      </>,
    );
    const input = screen.getByTestId("fill-answer") as HTMLInputElement;
    input.focus();
    fireEvent.keyDown(input, { key: "5" });
    fireEvent.keyDown(input, { key: "Backspace" });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "+" });
    expect(screen.getByTestId("calc-display").textContent).toBe("0");
  });

  it("still accepts calculator keys when focus is not in a form field", () => {
    render(<Calculator />);
    fireEvent.keyDown(window, { key: "7" });
    expect(screen.getByTestId("calc-display").textContent).toBe("7");
    fireEvent.keyDown(window, { key: "Backspace" });
    expect(screen.getByTestId("calc-display").textContent).toBe("0");
  });

  it("keeps a 4-column keypad with a spanning equals key and labeled symbols", () => {
    render(<Calculator />);
    const keys = screen.getByTestId("calculator").querySelectorAll(".calc-keys button");
    expect(keys).toHaveLength(21);
    expect(screen.getByRole("button", { name: "Backspace" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Square root" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Toggle sign" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Divide" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Multiply" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Subtract" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Add" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Equals" }).className).toContain("eq");
  });
});
