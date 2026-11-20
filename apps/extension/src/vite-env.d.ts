/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RELEASE_MODE?: string;
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_WEB_BASE_URL?: string;
  readonly VITE_INSTALL_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
