/*
  Adapter: stripping TypeScript types with sucrase (MIT, pinned; TECH.md §4,
  spike S12). Only the `typescript` transform, with `disableESTransforms`, so
  every line stays where it was: jsrun's events point at the learner's own
  lines. Loaded only when a run has a TypeScript file.
*/
import { transform } from 'sucrase'

/** The file's JavaScript, line for line (enums and parameter properties become code; types disappear). */
export function stripTypes(src: string, file: string): string {
  return transform(src, { transforms: ['typescript'], disableESTransforms: true, keepUnusedImports: false, filePath: file }).code
}
