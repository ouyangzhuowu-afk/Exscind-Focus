import type {
  LicenseActivateRequest,
  LicenseActivateResponse,
  TempPauseFeedbackPayload,
} from "@aegis/core";

export interface ApiRoutes {
  activate(body: LicenseActivateRequest): LicenseActivateResponse;
  tempPause(body: TempPauseFeedbackPayload): void;
}
