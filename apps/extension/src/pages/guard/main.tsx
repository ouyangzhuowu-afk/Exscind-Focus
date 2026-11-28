import { StrictMode, useCallback, useEffect, useState } from "react";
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
  const reason = new URLSearchParams(location.search).get("reason");
  const tamper = reason === "extensions_tamper";
  const intentDrift = reason === "intent_drift";
  const [snapshot, setSnapshot] = useState<PublicSnapshot | null>(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    if (opened) return;
    setOpened(true);
    const initialCommand: ExtRequest = intentDrift
      ? { type: "get-snapshot" }
      : { type: "guard-open", tamper };
    void send(initialCommand).then((reply) => {
      if (reply?.snapshot) setSnapshot(reply.snapshot);
    });
  }, [intentDrift, opened, tamper]);

  const dispatch = useCallback(async (command: ExtRequest): Promise<CommandReply | null> => {
    const reply = await send(command);
    if (reply?.snapshot) setSnapshot(reply.snapshot);
    if (command.type === "guard-return" && reply?.ok) {
      if (history.length > 1) history.back();
      else window.close();
    }
    return reply;
  }, []);

  return <GuardApp snapshot={snapshot} tamper={tamper} intentDrift={intentDrift} dispatch={dispatch} />;
}

const root = document.getElementById("root");
if (root && import.meta.env.MODE !== "test") {
  createRoot(root).render(
    <StrictMode>
      <GuardRoot />
    </StrictMode>,
  );
}