import { z } from "zod";

/** Two generation paths under one "Create Content" entry point — chosen
 * via a content-type picker before anything is generated, not assumed. */
export const ContentTypeSchema = z.enum(["facebook", "html_panel_fit"]);
export type ContentType = z.infer<typeof ContentTypeSchema>;

export const PanelTargetSchema = z.object({
  site_id: z.string().min(1),
  page_id: z.string().min(1),
  panel_id: z.string().min(1),
});
export type PanelTarget = z.infer<typeof PanelTargetSchema>;

/** Mirrors news-pipeline's pipeline/content/panel_registry.py — which
 * fields a given (site, page, panel) destination actually needs, so
 * "html_panel_fit" generation only asks the model for what will render. */
export const PanelDefinitionSchema = PanelTargetSchema.extend({
  site_name: z.string(),
  page_name: z.string(),
  panel_name: z.string(),
  fields: z.array(z.string()),
});
export type PanelDefinition = z.infer<typeof PanelDefinitionSchema>;

export const DraftStatusSchema = z.enum(["draft", "cart", "scheduled", "published"]);
export type DraftStatus = z.infer<typeof DraftStatusSchema>;

export const BranchStatusSchema = z.enum(["pending", "ready", "error"]);
export type BranchStatus = z.infer<typeof BranchStatusSchema>;

export const ImageVersionSchema = z.object({
  storage_path: z.string().min(1),
  prompt_used: z.string(),
  created_at: z.unknown(), // Firestore Timestamp when read live, ISO string over HTTP
});
export type ImageVersion = z.infer<typeof ImageVersionSchema>;

export const FactCheckEntrySchema = z.object({
  claim: z.string(),
  supported: z.boolean(),
  note: z.string(),
});
export type FactCheckEntry = z.infer<typeof FactCheckEntrySchema>;

/** The full generated_content/{draftId} shape as read from Firestore.
 * Every text field is optional — text_status governs whether they're
 * populated yet, independent of image_status. See news-pipeline's
 * pipeline/content/drafts.py for the authoritative schema. */
export interface GeneratedContentDraft {
  id: string;
  cluster_id: string;
  target_language: string;
  content_type: ContentType;
  style: string;
  panel_target: PanelTarget | null;

  text_status: BranchStatus;
  text_error?: string;
  headline?: string;
  subtitle?: string;
  summary?: string;
  full_article?: string;
  seo_title?: string;
  seo_description?: string;
  tags?: string[];
  post_text?: string; // facebook content_type only

  image_status: BranchStatus;
  image_error?: string;
  image_versions: ImageVersion[];
  selected_image_index: number | null;

  fact_check?: { checked_at: unknown; results: FactCheckEntry[] };

  status: DraftStatus;
  publish_targets: PanelTarget[];
  publish_history: Array<{
    snapshot: Record<string, unknown>;
    publish_targets: PanelTarget[];
    published_at: unknown;
    published_by: string;
  }>;
  scheduled_at?: unknown;
  published_at?: unknown;
  published_by?: string;

  created_at: unknown;
  updated_at: unknown;
}

/** Fields a caller may pass to "Create Content." */
export const CreateDraftRequestSchema = z.object({
  cluster_id: z.string().min(1),
  target_language: z.string().min(1),
  content_type: ContentTypeSchema,
  style: z.string().optional(),
  panel_target: PanelTargetSchema.optional(),
});
export type CreateDraftRequest = z.infer<typeof CreateDraftRequestSchema>;

export const PublishActionSchema = z.enum(["publish_immediately", "schedule", "update_existing"]);
export type PublishAction = z.infer<typeof PublishActionSchema>;
