/// <reference types="vite/client" />

// Teach TypeScript about CSS Module imports
declare module '*.module.css' {
  const classes: Record<string, string>;
  export default classes;
}

// Custom Vite env variables
interface ImportMetaEnv {
  /** Set to "true" to use static mock data instead of the live proxy. */
  readonly VITE_USE_MOCK?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
