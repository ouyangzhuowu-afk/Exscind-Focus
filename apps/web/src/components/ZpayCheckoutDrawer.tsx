import { useState } from "react";
import type { LicensePlanCode } from "@aegis/core";
import {
  createZpayCheckout,
  saveRecentZpayOrder,
  submitZpayPostForm,
  type ZpayCheckoutErrorCode,
} from "../lib/checkout";
import { apiBase } from "../lib/unbind";
import { ModalShell } from "./ModalShell";

interface ZpayCheckoutDrawerProps {
  readonly open: boolean;
  readonly planCode: LicensePlanCode;
  readonly onClose: () => void;
}

const PLAN_SUMMARY: Record<
  LicensePlanCode,
  { readonly title: string; readonly price: string; readonly note: string }
> = {
  pro_quarterly: {
    title: "Pro 季卡",
    price: "¥19.9",
    note: "90 天完整 Pro · 最多 3 台电脑 · 到期不自动扣费",
  },
  pro_annual: {
    title: "Pro 年付",
    price: "¥59",
    note: "365 天完整 Pro · 最多 3 台电脑 · 到期不自动扣费",
  },
  pro_lifetime_early: {
    title: "Pro V1.x 早鸟买断",
    price: "¥99",
    note: "1.x 系列永久可用 · 最多 3 台电脑 · 含后续适配更新",
  },
  pro_lifetime_regular: {
    title: "Pro V1.x 买断",
    price: "¥149",
    note: "1.x 系列永久可用 · 最多 3 台电脑 · 含后续适配更新",
  },
};

const ERROR_TEXT: Record<ZpayCheckoutErrorCode, string> = {
  PAYLOAD_REJECTED: "套餐参数异常，请关闭弹窗后重试。",
  BILLING_NOT_ACTIVE: "在线支付通道暂未开启，请稍后再试。",
  CHECKOUT_NOT_CONFIGURED: "管理员尚未完成支付密钥配置，请联系 support@exscind.app。",
  CHANNEL_UNAVAILABLE: "当前支付方式暂不可用，请稍后重试。",
  RATE_LIMITED: "下单操作过于频繁，请等 1 分钟后再试。",
};

export function ZpayCheckoutDrawer({ open, planCode, onClose }: ZpayCheckoutDrawerProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const summary = PLAN_SUMMARY[planCode];
  const base = apiBase();

  const handlePay = () => {
    if (pending) return;
    setError(null);
    setPending(true);
    void createZpayCheckout(planCode, base).then((outcome) => {
      switch (outcome.kind) {
        case "offline":
          setPending(false);
          setError("当前为本地预览模式，未连接在线支付服务。");
          return;
        case "unavailable":
          setPending(false);
          setError("暂时无法连接支付服务，请稍后重试或联系 support@exscind.app。");
          return;
        case "rejected":
          setPending(false);
          setError(ERROR_TEXT[outcome.errorCode]);
          return;
        case "ok":
          saveRecentZpayOrder({
            orderId: outcome.orderId,
            planCode: outcome.planCode,
            money: outcome.money,
            createdAtMs: Date.now(),
          });
          if (!submitZpayPostForm(outcome.submitForm)) {
            setPending(false);
            setError("支付跳转未能启动，请检查浏览器拦截设置后重试。");
          }
          return;
        default: {
          const unexpected: never = outcome;
          throw new Error(`Unknown checkout outcome: ${String(unexpected)}`);
        }
      }
    });
  };

  return (
    <ModalShell
      open={open}
      titleId="zpay-checkout-title"
      title="确认订单并付款"
      closeLabel="关闭"
      backdropLabel="关闭订单确认弹窗"
      onClose={onClose}
    >
      <div className="ink-well mt-4 p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-base font-bold text-ink">{summary.title}</span>
          <span className="font-mono text-2xl font-bold text-ink tabular-nums">
            {summary.price}
          </span>
        </div>
        <p className="mt-2 text-xs leading-relaxed text-ink-2">{summary.note}</p>
      </div>

      <div className="mt-4">
        <p className="text-xs font-semibold text-muted">支付方式</p>
        <div className="mt-2 flex items-center justify-between rounded-control border border-rule bg-paper-2 px-3.5 py-2.5">
          <span className="text-sm font-semibold text-ink">支付宝（扫码 / App 直付）</span>
          <span className="ink-tag ink-tag--in">即时发码</span>
        </div>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-ink-2">
        点击下方按钮将前往支付宝收银台完成付款，付完会自动跳回官网并显示专属激活码；同一订单也可随时在页脚「订单找回激活码」查询。
      </p>

      <button
        type="button"
        disabled={pending}
        onClick={handlePay}
        className="ink-btn ink-btn--primary mt-5 w-full disabled:opacity-60"
      >
        {pending ? "正在前往支付宝收银台…" : `前往支付宝付款 · ${summary.price}`}
      </button>

      {error !== null ? (
        <p className="mt-3 text-sm leading-relaxed text-danger" role="status">
          {error}
        </p>
      ) : null}
    </ModalShell>
  );
}
