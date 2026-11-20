import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { zhCN } from "@aegis/core";
import { PauseValve } from "./PopupView";

describe("popup temp pause", () => {
  it("keeps anonymous feedback unchecked until the user opts in", () => {
    const calls: boolean[] = [];
    render(<PauseValve visible onConfirm={(feedback) => calls.push(feedback)} />);
    fireEvent.click(screen.getByRole("button", { name: zhCN.pause.pausePage }));
    const box = screen.getByRole("checkbox") as HTMLInputElement;
    expect(box.checked).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: zhCN.pause.confirm }));
    expect(calls).toEqual([false]);

    fireEvent.click(screen.getByRole("button", { name: zhCN.pause.pausePage }));
    expect((screen.getByRole("checkbox") as HTMLInputElement).checked).toBe(false);
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: zhCN.pause.confirm }));
    expect(calls).toEqual([false, true]);
  });
});
