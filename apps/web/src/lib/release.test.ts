import { describe, expect, it } from "vitest";
import { apiBase } from "./unbind";
import { installUrl, isPrivacyPath, isPublicBeta } from "./release";

describe("web release gate", () => {
  it("keeps install and privacy paths on build-time values", () => {
    expect(isPublicBeta(undefined)).toBe(false);
    expect(isPublicBeta("public_beta")).toBe(true);
    expect(installUrl(undefined)).toBe("#install");
    expect(installUrl("  ")).toBe("#install");
    expect(installUrl("https://exscind.pages.dev/#install")).toBe("https://exscind.pages.dev/#install");
    expect(isPrivacyPath("/privacy")).toBe(true);
    expect(isPrivacyPath("/privacy/")).toBe(true);
    expect(isPrivacyPath("/")).toBe(false);
    expect(apiBase(undefined)).toBeNull();
    expect(apiBase("https://aegis-api.example.workers.dev/")).toBe("https://aegis-api.example.workers.dev");
  });
});
