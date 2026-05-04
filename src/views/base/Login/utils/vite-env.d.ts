/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_ENCRYPT_KEY: string;
    // أضف أي env vars تانية هنا
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}