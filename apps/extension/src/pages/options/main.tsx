import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import type { ExtRequest } from "../../shared/messages";
import type { CommandReply } from "../../shared/messages";
import { OptionsApp } from "./OptionsApp";

function Root() {
  const [snapshot, setSnapshot] = useState<CommandReply["snapshot"]>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return;
    chrome.runtime.sendMessage({ type: "get-snapshot" }, (reply: CommandReply) => {
      if (reply?.snapshot) setSnapshot(reply.snapshot);
    });
  }, []);

  async function dispatch(command: ExtRequest): Promise<{ exportText: string; error: string }> {
    const reply = (await chrome.runtime.sendMessage(command)) as CommandReply;
    if (reply?.snapshot) setSnapshot(reply.snapshot);
    const error = reply?.error ?? "";
    setError(error);
    return { exportText: reply?.exportText ?? "", error };
  }

  if (!snapshot) return <main className="options" />;
  return <OptionsApp snapshot={snapshot} error={error} dispatch={dispatch} />;
}

const root = document.getElementById("root");
if (root && import.meta.env.MODE !== "test") {
  createRoot(root).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  );
}
