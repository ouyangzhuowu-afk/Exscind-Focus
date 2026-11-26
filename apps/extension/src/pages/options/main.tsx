import { StrictMode, useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../ui/extension.css";
import type { CommandReply, ExtRequest } from "../../shared/messages";
import { Wordmark } from "../../ui/BladeMark";
import { OptionsApp } from "./OptionsApp";

async function send(command: ExtRequest): Promise<CommandReply | null> {
  if (typeof chrome === "undefined" || !chrome.runtime?.sendMessage) return null;
  try {
    return (await chrome.runtime.sendMessage(command)) as CommandReply;
  } catch {
    return null;
  }
}

function Root() {
  const [snapshot, setSnapshot] = useState<CommandReply["snapshot"]>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [error, setError] = useState("");

  const loadSnapshot = useCallback(async () => {
    setLoadFailed(false);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      const reply = await send({ type: "get-snapshot" });
      if (reply?.snapshot) {
        setSnapshot(reply.snapshot);
        setLoadFailed(false);
        return;
      }
      if (attempt < 2) {
        await new Promise((resolve) => window.setTimeout(resolve, 250));
      }
    }
    setLoadFailed(true);
  }, []);

  useEffect(() => {
    void loadSnapshot();
  }, [loadSnapshot]);

  async function dispatch(command: ExtRequest): Promise<{ exportText: string; error: string }> {
    const reply = await send(command);
    if (reply?.snapshot) setSnapshot(reply.snapshot);
    const nextError = reply ? reply.error : "扩展后台暂时未响应，请稍后再试。";
    setError(nextError);
    return { exportText: reply?.exportText ?? "", error: nextError };
  }

  if (!snapshot) {
    return (
      <main className="options-shell">
        <div className="options-main" style={{ gridColumn: "1 / -1", maxWidth: 460 }}>
          <Wordmark />
          <section className="card">
            <h2>{loadFailed ? "扩展后台暂时未响应" : "正在加载设置…"}</h2>
            <p className="muted">
              {loadFailed
                ? "后台服务尚未就绪，点击下方按钮重试。"
                : "正在读取本地规则与注意力账本。"}
            </p>
            {loadFailed ? (
              <button type="button" className="btn-primary" onClick={() => void loadSnapshot()}>
                重试
              </button>
            ) : null}
          </section>
        </div>
      </main>
    );
  }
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
