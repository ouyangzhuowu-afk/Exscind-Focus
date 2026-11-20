import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import { zhCN } from "@aegis/core";
import { EssaySheet } from "./EssaySheet";

function Harness() {
  const [text, setText] = useState("已经写了一点");
  return <EssaySheet tier={50} text={text} onText={setText} onCooldown={() => undefined} onReturn={() => undefined} />;
}

describe("guard essay sheet", () => {
  it("blocks paste and keeps the typed text", () => {
    render(<Harness />);
    const area = screen.getByRole("textbox");
    fireEvent.paste(area, { clipboardData: { getData: () => "粘贴进来的一段话" } });
    expect((area as HTMLTextAreaElement).value).toBe("已经写了一点");
    expect(screen.getByText(zhCN.unlock.pasteBlocked)).toBeTruthy();
    expect((screen.getByRole("button", { name: zhCN.unlock.enterCooldown }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: zhCN.unlock.backToFocus }) as HTMLButtonElement).disabled).toBe(false);
  });
});
