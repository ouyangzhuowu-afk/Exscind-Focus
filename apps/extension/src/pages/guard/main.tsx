import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import type { ExtRequest } from "../../shared/messages";
import type { CommandReply } from "../../shared/messages";
import type { PublicSnapshot } from "../../shared/model";
import { GuardApp } from "./GuardApp";

async function send(command: ExtRequest): Promise<CommandReply | null> {
  if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return null;
  return chrome.runtime.sendMessage(command) as Promise<CommandReply>;
}

export function GuardRoot() {
  const tamper = new URLSearchParams(location.search).get("reason") === "extensions_tamper";
  const [snapshot, setSnapshot] = useState<PublicSnapshot | null>(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (opened) return;
    setOpened(true);
    void send({ type: "guard-open", tamper }).then((reply) => {
      if (reply?.snapshot) setSnapshot(reply.snapshot);
    });
  }, [opened, tamper]);

  async function dispatch(command: ExtRequest) {
    const reply = await send(command);
    if (reply?.snapshot) setSnapshot(reply.snapshot);
    if (command.type === "guard-return" || command.type === "guard-confirm" || command.type === "guard-pass") {
      if (reply?.ok) {
        if (history.length > 1) history.back();
        else window.close();
      }
    }
  }

  return <GuardApp snapshot={snapshot} tamper={tamper} dispatch={dispatch} />;
}

const root = document.getElementById("root");
if (root && import.meta.env.MODE !== "test") {
  createRoot(root).render(
    <StrictMode>
      <GuardRoot />
    </StrictMode>,
  );
}
