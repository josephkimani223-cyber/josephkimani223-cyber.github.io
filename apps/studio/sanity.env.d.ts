declare namespace NodeJS {
  interface ProcessEnv {
    SANITY_STUDIO_PROJECT_ID?: string;
    SANITY_STUDIO_DATASET?: string;
    SANITY_STUDIO_PREVIEW_URL?: string;
  }
}

declare const process: {
  env: NodeJS.ProcessEnv;
};
