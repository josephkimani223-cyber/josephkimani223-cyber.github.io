import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { locations, mainDocuments, previewOrigins, previewUrl } from "./preview";
import { schemaTypes } from "./schemaTypes";
import { structure } from "./structure";

export default defineConfig({
  name: "neural_expressive_blog",
  title: "Neural Expressive Blog",
  projectId: process.env.SANITY_STUDIO_PROJECT_ID || "replace-me",
  dataset: process.env.SANITY_STUDIO_DATASET || "production",
  plugins: [
    structureTool({ structure }),
    presentationTool({
      title: "前台预览",
      previewUrl,
      allowOrigins: previewOrigins,
      resolve: {
        mainDocuments,
        locations
      }
    })
  ],
  schema: {
    types: schemaTypes
  }
});
