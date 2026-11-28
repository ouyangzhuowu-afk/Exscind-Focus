/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_AEGIS_API_URL?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_WEB_BASE_URL?: string;
  readonly VITE_INSTALL_URL?: string;
  readonly VITE_RELEASE_MODE?: string;
  readonly VITE_BETA_ZIP_URL?: string;
  readonly VITE_BETA_BACKUP_URL?: string;
  readonly VITE_BETA_SHA256?: string;
  readonly VITE_EDGE_STORE_URL?: string;
  readonly VITE_SUPPORT_EMAIL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
