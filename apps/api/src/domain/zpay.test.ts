import { describe, expect, it } from "vitest";
import { md5Hex } from "./md5";
import {
  buildZpaySignString,
  newCnLicenseKey,
  newZpayOutTradeNo,
  parseEnabledZpayChannels,
  parseMoneyFen,
  parseZpayOrderQueryPayload,
  signZpayParams,
  verifyZpaySign,
} from "./zpay";

describe("md5 and ZPAY protocol helpers", () => {
  it("computes standard RFC 1321 MD5 digests", () => {
    expect(md5Hex("")).toBe("d41d8cd98f00b204e9800998ecf8427e");
    expect(md5Hex("abc")).toBe("900150983cd24fb0d6963f7d28e17f72");
    expect(md5Hex("message digest")).toBe("f96b697d7cb7938d525a2f31aaf161d0");
  });

  it("sorts ASCII keys, skips empty/sign/sign_type, and verifies signatures without URL encoding", () => {
    const params = {
      pid: "2026112913411623",
      type: "alipay",
      out_trade_no: "20261129120000123456789012",
      notify_url: "https://api.exscind.app/v1/webhooks/zpay",
      return_url: "https://exscind.app/redeem",
      name: "Exscind Focus 剔刃 Pro 年付（365天软件授权）",
      money: "59.00",
      param: "pro_annual",
      cid: "",
      sign_type: "MD5",
      sign: "ignored",
    };

    const str = buildZpaySignString(params);
    expect(str).toBe(
      "money=59.00&name=Exscind Focus 剔刃 Pro 年付（365天软件授权）&notify_url=https://api.exscind.app/v1/webhooks/zpay&out_trade_no=20261129120000123456789012&param=pro_annual&pid=2026112913411623&return_url=https://exscind.app/redeem&type=alipay",
    );

    const key = "secret_zpay_key_123";
    const sign = signZpayParams(params, key);
    expect(sign).toMatch(/^[0-9a-f]{32}$/);
    expect(verifyZpaySign({ ...params, sign }, key)).toBe(true);
    expect(verifyZpaySign({ ...params, money: "0.01", sign }, key)).toBe(false);
    expect(verifyZpaySign({ ...params, sign }, "wrong_key")).toBe(false);
  });

  it("parses yuan amounts, generates numeric order IDs and CN keys, and parses order queries", () => {
    expect(parseMoneyFen("19.90")).toBe(1990);
    expect(parseMoneyFen("59.00")).toBe(5900);
    expect(parseMoneyFen("5.67")).toBe(567);
    expect(parseMoneyFen(99)).toBe(9900);
    expect(parseMoneyFen("0")).toBeNull();
    expect(parseMoneyFen("-5")).toBeNull();
    expect(parseMoneyFen("1.234")).toBeNull();

    const orderNo = newZpayOutTradeNo(Date.UTC(2026, 10, 29, 6, 15, 30));
    expect(orderNo).toMatch(/^20261129061530\d{12}$/);
    expect(orderNo.length).toBeLessThanOrEqual(32);

    const cnKey = newCnLicenseKey();
    expect(cnKey).toMatch(/^EXSCIND-CN-[23456789A-HJ-NP-Z]{4}(?:-[23456789A-HJ-NP-Z]{4}){3}$/);

    expect(parseEnabledZpayChannels(undefined)).toEqual(["alipay"]);
    expect(parseEnabledZpayChannels("alipay,wxpay")).toEqual(["alipay", "wxpay"]);

    expect(
      parseZpayOrderQueryPayload({
        code: 1,
        status: 1,
        out_trade_no: orderNo,
        trade_no: "202611290001",
        money: "59.00",
        type: "alipay",
        pid: 2026112913411623,
      }),
    ).toEqual({
      found: true,
      paid: true,
      outTradeNo: orderNo,
      tradeNo: "202611290001",
      moneyFen: 5900,
      channel: "alipay",
      pid: "2026112913411623",
    });
  });
});
