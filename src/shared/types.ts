import { z } from "zod";

export const roleSchema = z.enum(["TOP", "JUNGLE", "MIDDLE", "BOTTOM", "UTILITY"]);
export type Role = z.infer<typeof roleSchema>;

export const championTagSchema = z.enum([
  "AD_DAMAGE",
  "AP_DAMAGE",
  "TANK",
  "ENGAGE",
  "DISENGAGE",
  "POKE",
  "DIVE",
  "SPLIT_PUSH",
  "SCALING",
  "EARLY_GAME",
  "PICK",
  "WAVE_CLEAR",
  "SUSTAIN",
  "SHIELDING",
  "HEALING",
  "MOBILITY",
  "TRUE_DAMAGE",
  "ANTI_TANK"
]);
export type ChampionTag = z.infer<typeof championTagSchema>;

export const compTraitSchema = z.enum([
  "HEAVY_AD",
  "HEAVY_AP",
  "MIXED_DAMAGE",
  "HIGH_HEALING",
  "HIGH_SHIELDING",
  "HIGH_CC",
  "HIGH_ARMOR",
  "HIGH_MR",
  "TANK_STACK",
  "SQUISHY_BACKLINE",
  "POKE_COMP",
  "DIVE_COMP",
  "PICK_COMP",
  "LOW_DAMAGE"
]);
export type CompTrait = z.infer<typeof compTraitSchema>;

export const dataDragonChampionSchema = z.object({
  id: z.string(),
  key: z.string(),
  name: z.string(),
  title: z.string().optional(),
  tags: z.array(z.string()).default([]),
  info: z
    .object({
      attack: z.number().default(0),
      defense: z.number().default(0),
      magic: z.number().default(0),
      difficulty: z.number().default(0)
    })
    .default({ attack: 0, defense: 0, magic: 0, difficulty: 0 })
});
export type DataDragonChampion = z.infer<typeof dataDragonChampionSchema>;

export const dataDragonItemSchema = z.object({
  id: z.string(),
  name: z.string(),
  plaintext: z.string().optional(),
  description: z.string().optional(),
  tags: z.array(z.string()).default([])
});
export type DataDragonItem = z.infer<typeof dataDragonItemSchema>;

export const draftSlotSchema = z.object({
  side: z.enum(["ally", "enemy"]),
  index: z.number().int().min(0).max(4),
  championId: z.number().int().optional(),
  championName: z.string().optional(),
  rawText: z.string().optional(),
  locked: z.boolean().default(false),
  confidence: z.number().min(0).max(1).default(0)
});
export type DraftSlot = z.infer<typeof draftSlotSchema>;

export const draftSnapshotSchema = z.object({
  assignedRole: roleSchema.nullable().default(null),
  allies: z.array(draftSlotSchema).length(5),
  enemies: z.array(draftSlotSchema).length(5),
  bans: z.array(z.string()).default([]),
  pickState: z.enum(["idle", "scanning", "partial", "ready", "error"]).default("idle"),
  ocrConfidence: z.number().min(0).max(1).default(0),
  source: z.enum(["fixture", "windows-helper", "manual"]).default("fixture"),
  timestamp: z.string()
});
export type DraftSnapshot = z.infer<typeof draftSnapshotSchema>;

export const regionTypeSchema = z.enum(["ALLY_SLOT", "ENEMY_SLOT", "BAN_SLOT", "ASSIGNED_ROLE"]);
export type RegionType = z.infer<typeof regionTypeSchema>;

export const calibrationRegionSchema = z.object({
  id: z.string(),
  type: regionTypeSchema,
  slotIndex: z.number().int().min(0).max(9).optional(),
  label: z.string(),
  x: z.number().min(0).max(1),
  y: z.number().min(0).max(1),
  width: z.number().min(0).max(1),
  height: z.number().min(0).max(1)
});
export type CalibrationRegion = z.infer<typeof calibrationRegionSchema>;

export const calibrationSchema = z.object({
  windowTitle: z.string().optional(),
  windowHandle: z.string().optional(),
  captureWidth: z.number().int().positive().default(1920),
  captureHeight: z.number().int().positive().default(1080),
  regions: z.array(calibrationRegionSchema).default([])
});
export type Calibration = z.infer<typeof calibrationSchema>;

export const championPoolEntrySchema = z.object({
  championId: z.number().int(),
  championName: z.string(),
  roles: z.array(roleSchema).min(1),
  enabled: z.boolean().default(true),
  comfortScore: z.number().int().min(0).max(100).default(50),
  blindPickScore: z.number().int().min(0).max(100).default(50),
  tags: z.array(championTagSchema).default([]),
  preferredStyle: z.string().default(""),
  notes: z.string().default("")
});
export type ChampionPoolEntry = z.infer<typeof championPoolEntrySchema>;

export const situationalItemRuleSchema = z.object({
  id: z.string(),
  label: z.string(),
  when: z.array(compTraitSchema).min(1),
  priority: z.number().int().min(0).max(100).default(50),
  items: z.array(z.string()).min(1),
  reason: z.string()
});
export type SituationalItemRule = z.infer<typeof situationalItemRuleSchema>;

export const buildTemplateSchema = z.object({
  id: z.string(),
  championId: z.number().int(),
  championName: z.string(),
  role: roleSchema,
  starterItems: z.array(z.string()).default([]),
  coreItems: z.array(z.string()).default([]),
  situationalRules: z.array(situationalItemRuleSchema).default([]),
  notes: z.string().default("")
});
export type BuildTemplate = z.infer<typeof buildTemplateSchema>;

export const suggestedBuildPathSchema = z.object({
  starterItems: z.array(z.string()),
  coreItems: z.array(z.string()),
  situationalItems: z.array(
    z.object({
      label: z.string(),
      items: z.array(z.string()),
      reason: z.string(),
      matchedTraits: z.array(compTraitSchema)
    })
  ),
  finalNotes: z.array(z.string())
});
export type SuggestedBuildPath = z.infer<typeof suggestedBuildPathSchema>;

export const recommendationSchema = z.object({
  championId: z.number().int(),
  championName: z.string(),
  role: roleSchema,
  score: z.number(),
  confidence: z.number().min(0).max(1),
  topReasons: z.array(z.string()),
  risks: z.array(z.string()),
  suggestedBuildPath: suggestedBuildPathSchema.optional()
});
export type Recommendation = z.infer<typeof recommendationSchema>;

export const appDataSchema = z.object({
  schemaVersion: z.literal(1).default(1),
  calibration: calibrationSchema.optional(),
  championPool: z.array(championPoolEntrySchema).default([]),
  buildTemplates: z.array(buildTemplateSchema).default([])
});
export type AppData = z.infer<typeof appDataSchema>;

export const ocrRegionResultSchema = z.object({
  regionId: z.string(),
  text: z.string(),
  confidence: z.number().min(0).max(1).default(0)
});
export type OcrRegionResult = z.infer<typeof ocrRegionResultSchema>;

export const ocrSnapshotSchema = z.object({
  source: z.enum(["fixture", "windows-helper"]),
  capturedAt: z.string(),
  regions: z.array(ocrRegionResultSchema)
});
export type OcrSnapshot = z.infer<typeof ocrSnapshotSchema>;

export const metaPayloadSchema = z.object({
  version: z.string(),
  champions: z.array(dataDragonChampionSchema),
  items: z.array(dataDragonItemSchema)
});
export type MetaPayload = z.infer<typeof metaPayloadSchema>;
