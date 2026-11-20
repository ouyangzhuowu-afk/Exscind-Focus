import { validateEssay } from "@aegis/core";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { App } from "./App";
import { PricingSection } from "./components/PricingSection";
import { landingFor } from "./copy/landing";

const HALF_PRICE = "任意有效买断授权持有者（pro / pro_ai）享终身 5 折（$14.5/年）";

describe("Exscind landing", () => {
  it("switches three sites and dissolves the noisy feed", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByRole("tab", { name: "B 站首页" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-denoised", "false");

    await user.click(screen.getByRole("tab", { name: "YouTube 首页" }));
    expect(screen.getByRole("tab", { name: "YouTube 首页" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByLabelText("搜索视频或频道")).toBeInTheDocument();
    expect(screen.getByText("订阅内容")).toBeInTheDocument();

    await user.click(screen.getByRole("tab", { name: "X 时间线" }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-site", "x");
    expect(screen.getByText("正在关注")).toBeInTheDocument();
    expect(screen.getByLabelText("搜索帖子")).toBeInTheDocument();
    expect(
      screen.getByText("检测到 14 处算法诱饵（推荐流 · 热搜 · 自动连播）"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "exposed");

    await user.click(screen.getByRole("switch", { name: /开启剔刃/ }));
    expect(screen.getByTestId("denoise-sandbox")).toHaveAttribute("data-denoised", "true");
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "dissolved");
    expect(
      screen.getByText("已剔除 14 处算法诱饵 · 首帧 0ms 零闪烁 · 0 字节数据上传"),
    ).toBeInTheDocument();
    const calm = screen.getByText("搜索框与你的订阅都在，其余噪声已移出视野。");
    expect(calm).toHaveAttribute("data-state", "on");
    expect(calm).toHaveAttribute("aria-hidden", "false");
    expect(screen.getByLabelText("搜索帖子")).toBeInTheDocument();
    expect(screen.getByText("书签")).toBeInTheDocument();

    await user.click(screen.getByRole("switch", { name: /开启剔刃/ }));
    expect(screen.getByTestId("noise-layer")).toHaveAttribute("data-state", "exposed");
    expect(calm).toHaveAttribute("data-state", "off");
    expect(calm).toHaveAttribute("aria-hidden", "true");
  });

  it("counts with the core essay validator and blocks paste", async () => {
    const user = userEvent.setup();
    render(<App />);
    const sheet = screen.getByRole("textbox", { name: "50 字反思" });

    await user.type(sheet, "啊啊啊啊");
    expect(screen.getByTestId("word-count")).toHaveTextContent(
      `${validateEssay("啊啊啊啊", 50).effectiveCount} / 50`,
    );
    expect(validateEssay("啊啊啊啊", 50).effectiveCount).toBe(2);
    expect(screen.getByTestId("friction-hint")).toHaveTextContent("检测到较多重复内容，请补充具体的解锁原因。");

    await user.clear(sheet);
    await user.type(sheet, "测试测试测试");
    expect(screen.getByTestId("word-count")).toHaveTextContent(
      `${validateEssay("测试测试测试", 50).effectiveCount} / 50`,
    );
    expect(validateEssay("测试测试测试", 50).effectiveCount).toBe(2);

    await user.click(sheet);
    await user.paste("这段文字不该被贴进来");
    expect(sheet).toHaveValue("测试测试测试");
    expect(screen.getByText("已禁用复制粘贴，请亲手输入思考过程")).toBeInTheDocument();
  });

  it("switches PPP currency and the 中 / EN copy", async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(screen.getByTestId("price-free")).toHaveTextContent("¥0");
    expect(screen.getByTestId("price-early")).toHaveTextContent("¥49");
    expect(screen.getByTestId("price-regular")).toHaveTextContent("¥79");
    expect(screen.getByTestId("price-upgrade")).toHaveTextContent("+¥40");
    expect(screen.getByTestId("price-pro-ai")).toHaveTextContent("¥119");

    await user.click(screen.getByRole("tab", { name: /Global/ }));
    expect(screen.getByTestId("price-free")).toHaveTextContent("$0");
    expect(screen.getByTestId("price-early")).toHaveTextContent("$12");
    expect(screen.getByTestId("price-regular")).toHaveTextContent("$19");
    expect(screen.getByTestId("price-upgrade")).toHaveTextContent("+$10");
    expect(screen.getByTestId("price-pro-ai")).toHaveTextContent("$29");
    expect(screen.getByTestId("price-plus")).toHaveTextContent("$29/年");

    await user.click(screen.getByRole("tab", { name: /中国大陆/ }));
    expect(screen.getByTestId("price-early")).toHaveTextContent("¥49");

    await user.click(screen.getByRole("button", { name: "EN" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/retrieval tool/i);
    expect(screen.getByRole("link", { name: "Zero-upload privacy" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "YouTube home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Install free (Chrome / Edge)" })).toBeInTheDocument();
    expect(screen.getAllByText(/lifetime 50% rate \(\$14\.5\/year\)/)).toHaveLength(3);
    expect(screen.getByTestId("price-plus")).toHaveTextContent("$29/year");

    await user.click(screen.getByRole("button", { name: "中" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "把互联网从多巴胺老虎机，还原成纯粹的检索工具。",
    );
    expect(screen.getByRole("link", { name: "零上传隐私" })).toBeInTheDocument();
  });

  it("keeps the formal price preview next to the public beta lead", () => {
    render(
      <PricingSection
        copy={landingFor("zh-CN")}
        region="cn"
        onRegion={() => undefined}
        showBeta
      />,
    );
    expect(screen.getByTestId("public-beta-pricing")).toHaveTextContent(
      "公开测试期间全部本地能力免费体验。下面是正式版定价预告，暂不开放支付。",
    );
    expect(screen.getByTestId("price-early")).toHaveTextContent("¥49");
    expect(screen.getByTestId("price-regular")).toHaveTextContent("¥79");
    expect(screen.getByTestId("price-free")).toHaveTextContent("¥0");
  });

  it("shows the Pro+ lifetime half-price on every buyout tier", () => {
    render(<App />);
    expect(screen.getByTestId("tier-pro")).toHaveTextContent(HALF_PRICE);
    expect(screen.getByTestId("tier-pro-ai")).toHaveTextContent(HALF_PRICE);
    expect(screen.getByTestId("tier-pro-plus")).toHaveTextContent(HALF_PRICE);
    expect(screen.getAllByText(HALF_PRICE)).toHaveLength(3);
  });

  it("keeps device unbind local when no API URL is configured", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "自助解绑旧设备" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "关闭解绑弹窗背景" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: (name) => name === "关闭" })).toBeInTheDocument();
    expect(screen.getByText("同一授权码每 30 天最多自助解绑 3 次。")).toBeInTheDocument();
    expect(screen.getByText(/未配置服务地址/)).toBeInTheDocument();
    await user.type(screen.getByRole("textbox", { name: "授权码" }), "PRO-KEY");
    await user.type(screen.getByRole("textbox", { name: "设备标识" }), "desk-01");
    await user.click(screen.getByRole("button", { name: "解绑此设备" }));
    expect(screen.getByRole("status")).toHaveTextContent("未发送。演示模式把这次填写留在本地。");
    expect(screen.getByRole("textbox", { name: "授权码" })).toHaveValue("PRO-KEY");
  });
});
