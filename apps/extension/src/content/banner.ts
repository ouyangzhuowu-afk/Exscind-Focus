export interface DeviationBanner {
  body: string;
  primary: string;
  secondary: string;
  dismiss: string;
}

const HOST_ID = "aegis-l1-host";

export function mountDeviationBanner(
  doc: Document,
  banner: DeviationBanner,
  onAction: (action: "return" | "allow" | "end") => void,
  now: Date = new Date(),
): void {
  doc.getElementById(HOST_ID)?.remove();
  const host = doc.createElement("div");
  host.id = HOST_ID;
  const shadow = host.attachShadow({ mode: "open" });
  const dark = now.getHours() >= 23 || now.getHours() < 6;
  const bg = dark ? "#16191D" : "#FFFFFF";
  const fg = dark ? "#ECEBE6" : "#18181B";
  const line = dark ? "#2B3038" : "#E6E4DC";
  const sage = dark ? "#5FA387" : "#3B6E5C";
  const ochre = dark ? "#D68A4A" : "#B4692D";
  const ink = dark ? "#0E1012" : "#F7F6F2";
  const muted = dark ? "#8E939D" : "#66655F";
  shadow.innerHTML =
    `<style>.b{position:fixed;top:16px;left:0;right:0;margin:0 auto;width:min(560px,92vw);box-sizing:border-box;display:flex;gap:12px;align-items:center;padding:12px 14px;background:${bg};color:${fg};border:1px solid ${line};border-radius:10px;font:13px/1.5 Inter,"Noto Sans SC","PingFang SC",sans-serif}.d{width:6px;height:6px;border-radius:9999px;background:${ochre};flex:none}.c{flex:1}button{font:inherit;height:28px;border-radius:8px;margin-left:8px;padding:0 10px}.p{background:${sage};color:${ink};border:1px solid ${sage}}.s{background:transparent;color:${fg};border:1px solid ${line}}.x{background:transparent;color:${muted};border:0}</style>` +
    `<div class=b role=status><i class=d></i><span class=c></span><button class=p data-a=return></button><button class=s data-a=allow></button><button class=x data-a=end></button></div>`;
  const copy = shadow.querySelector(".c");
  if (copy) copy.textContent = banner.body;
  const labels: Record<string, string> = {
    return: banner.primary,
    allow: banner.secondary,
    end: banner.dismiss,
  };
  shadow.querySelectorAll("button").forEach((button) => {
    const act = button.getAttribute("data-a");
    if (act && labels[act]) button.textContent = labels[act];
    button.addEventListener("click", () => {
      if (act === "return" || act === "allow" || act === "end") onAction(act);
      host.remove();
    });
  });
  (doc.body ?? doc.documentElement).appendChild(host);
}

export function unmountDeviationBanner(doc: Document): void {
  doc.getElementById(HOST_ID)?.remove();
}
