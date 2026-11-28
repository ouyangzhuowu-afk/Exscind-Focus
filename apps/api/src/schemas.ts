import { z } from "zod";

const licenseKeySchema = z
  .string()
  .regex(/^[A-Za-z0-9][A-Za-z0-9-]{7,80}$/);

const regionSchema = z.enum(["cn", "global"]);

function hasControlChar(value: string): boolean {
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code <= 31 || code === 127) return true;
  }
  return false;
}

const deviceLabelSchema = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .refine((value) => !hasControlChar(value))
  .refine((value) => !value.includes("@"))
  .refine((value) => !/[\\/]/.test(value) && !value.includes("://"))
  .refine((value) => !/^[0-9a-f]{32,128}$/i.test(value));

export const tempPauseSchema = z
  .object({
    domain: z
      .string()
      .regex(/^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i),
    pageType: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,80}$/),
    ruleId: z.string().regex(/^[a-z0-9][a-z0-9._-]{0,80}$/),
    ruleVersion: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/),
    event: z.literal("temp_pause"),
    dayBucket: z.string().regex(/^[0-9a-fA-F]{16}$/),
  })
  .strict();

export const userFeedbackSchema = z
  .object({
    kind: z.enum(["leak", "false_positive", "ux_suggestion"]),
    site: z.enum(["bilibili", "youtube", "zhihu", "x", "xiaohongshu", "douyin", "other"]),
    route: z
      .string()
      .trim()
      .min(1)
      .max(80)
      .regex(/^[a-z0-9._-]+$/i),
    message: z
      .string()
      .trim()
      .min(2)
      .max(400)
      .refine((v) => !hasControlCharOrKeepNewline(v)),
    extensionVersion: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/),
    clientSurface: z.enum(["extension", "web"]),
  })
  .strict();

function hasControlCharOrKeepNewline(value: string): boolean {
  for (const char of value) {
    const code = char.charCodeAt(0);
    if (code === 10 || code === 13 || code === 9) continue;
    if (code <= 31 || code === 127) return true;
  }
  return false;
}

export const activateSchema = z
  .object({
    licenseKey: licenseKeySchema,
    anonymousDeviceHash: z.string().regex(/^[0-9a-fA-F]{64}$/),
    deviceLabel: deviceLabelSchema.optional(),
    region: regionSchema,
  })
  .strict();

export const unbindSchema = z
  .object({
    licenseKey: licenseKeySchema,
    deviceId: z.string().regex(/^dev_[0-9a-f]{32}$/),
    region: regionSchema,
  })
  .strict();

export const upgradeCnSchema = z
  .object({
    licenseKey: licenseKeySchema,
    topUpCode: licenseKeySchema,
    region: regionSchema,
  })
  .strict();

export const eligibilityKeySchema = licenseKeySchema;

export const mianbaoduoRedeemSchema = z
  .object({
    orderId: z
      .string()
      .trim()
      .regex(/^[A-Za-z0-9]{32}$/),
  })
  .strict();

const customDataSchema = z
  .object({
    license_key: licenseKeySchema,
    upgrade: z.literal("pro_ai"),
  })
  .passthrough();

/**
 * Signed Lemon Squeezy order. Extra fields (email, name) are ignored and
 * never persisted. Only a paid $10 USD `pro_ai` upgrade is applied.
 */
export const lemonOrderSchema = z
  .object({
    meta: z
      .object({
        event_name: z.string(),
        custom_data: customDataSchema,
      })
      .passthrough(),
    data: z
      .object({
        attributes: z
          .object({
            status: z.string(),
            total: z.number(),
            currency: z.string(),
            refunded: z.boolean().optional(),
          })
          .passthrough(),
      })
      .passthrough(),
  })
  .passthrough();

export type LemonOrder = z.infer<typeof lemonOrderSchema>;

/** $10 in Lemon Squeezy cents. */
export const GLOBAL_UPGRADE_TOTAL_CENTS = 1000;

export function isGlobalUpgradeOrder(order: LemonOrder): boolean {
  const attributes = order.data.attributes;
  return (
    order.meta.event_name === "order_created" &&
    order.meta.custom_data.upgrade === "pro_ai" &&
    attributes.status === "paid" &&
    attributes.refunded !== true &&
    attributes.currency === "USD" &&
    attributes.total === GLOBAL_UPGRADE_TOTAL_CENTS
  );
}
