import { z } from 'zod';

export type AppMode = '3d' | 'lite-2d';

export type AppView =
  | 'opening'
  | 'diorama'
  | 'region'
  | 'province'
  | 'encyclopedia'
  | 'activities'
  | 'about';

export type SemarMood = 'idle' | 'happy' | 'thinking' | 'celebrate';

export type ModelArchetype =
  | 'rumah-gadang'
  | 'rumah-joglo'
  | 'gapura-bali'
  | 'rumah-tongkonan'
  | 'rumah-honai'
  | 'rumah-betang'
  | 'rumah-baileo'
  | 'rumah-limas'
  | 'rumah-bolon'
  | 'rumah-kebaya'
  | 'rumah-mbaru-niang'
  | 'rumah-aceh';

export const Vec3Schema = z.tuple([z.number(), z.number(), z.number()]);

export const HotspotSchema = z.object({
  id: z.string(),
  position: Vec3Schema,
  litePosition: z.tuple([z.number(), z.number()]), // percentage [x, y] for 2.5D Lite mode
  title: z.string(),
  fact: z.string(),
});

export const ProvinceShowcaseSchema = z.object({
  modelType: z.enum([
    'rumah-gadang',
    'rumah-joglo',
    'gapura-bali',
    'rumah-tongkonan',
    'rumah-honai',
    'rumah-betang',
    'rumah-baileo',
    'rumah-limas',
    'rumah-bolon',
    'rumah-kebaya',
    'rumah-mbaru-niang',
    'rumah-aceh',
  ]),
  accentColor: z.string(),
  roofColor: z.string(),
  modelUrl: z.string(),
  defaultScale: z.number(),
  ambientAudioUrl: z.string(),
  hotspots: z.array(HotspotSchema).min(3).max(5),
});

export const ProvinceContentSchema = z.object({
  overview: z.string(),
  traditionalHouse: z.string(),
  traditionalClothing: z.string(),
  regionalLanguage: z.string(),
  traditionalDance: z.string(),
  musicalInstrument: z.string(),
  traditionalFood: z.string(),
  localWisdom: z.string(),
  didYouKnow: z.string(),
});

export const ProvinceSchema = z.object({
  id: z.string(),
  name: z.string(),
  capital: z.string(),
  regionId: z.string(),
  mapPinPosition: Vec3Schema,
  litePinPosition: z.tuple([z.number(), z.number()]), // SVG viewBox 0..1000 x 0..500
  showcase3D: ProvinceShowcaseSchema,
  content: ProvinceContentSchema,
});

export const RegionSchema = z.object({
  id: z.string(),
  name: z.string(),
  shortName: z.string(),
  description: z.string(),
  color: z.string(),
  instrumentName: z.string(),
  cameraPosition: Vec3Schema,
  cameraTarget: Vec3Schema,
  mapCenter: Vec3Schema,
  islandPolygons: z.array(z.array(z.tuple([z.number(), z.number()]))),
  svgPath: z.string(),
  liteViewBoxFocus: z.object({
    x: z.number(),
    y: z.number(),
    w: z.number(),
    h: z.number(),
  }),
});

export const EncyclopediaPageSchema = z.object({
  pageNumber: z.number(),
  src: z.string(),
  alt: z.string(),
});

export const EncyclopediaSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  pages: z.array(EncyclopediaPageSchema),
});

export const EncyclopediaManifestSchema = z.object({
  version: z.string(),
  aspectRatio: z.string(),
  sections: z.array(EncyclopediaSectionSchema),
});

export const ObserveChallengeSchema = z.object({
  id: z.string(),
  provinceId: z.string(),
  prompt: z.string(),
  hint: z.string(),
  targetHotspotId: z.string(),
  praise: z.string(),
});

export const ComparePairSchema = z.object({
  id: z.string(),
  title: z.string(),
  leftProvinceId: z.string(),
  rightProvinceId: z.string(),
  similarities: z.array(z.string()),
  differences: z.array(
    z.object({
      aspect: z.string(),
      left: z.string(),
      right: z.string(),
    })
  ),
});

export const QuizMCQSchema = z.object({
  id: z.string(),
  question: z.string(),
  provinceId: z.string(),
  options: z.array(z.string()).length(4),
  correctIndex: z.number().min(0).max(3),
  explanation: z.string(),
});

export const QuizMatchItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  category: z.string(),
  regionId: z.string(),
  clue: z.string(),
});

export const ActivitiesDataSchema = z.object({
  observeChallenges: z.array(ObserveChallengeSchema),
  comparePairs: z.array(ComparePairSchema),
  quizMCQ: z.array(QuizMCQSchema),
  quizMatch: z.array(QuizMatchItemSchema),
});

export type Hotspot = z.infer<typeof HotspotSchema>;
export type Province = z.infer<typeof ProvinceSchema>;
export type Region = z.infer<typeof RegionSchema>;
export type EncyclopediaManifest = z.infer<typeof EncyclopediaManifestSchema>;
export type EncyclopediaSection = z.infer<typeof EncyclopediaSectionSchema>;
export type EncyclopediaPage = z.infer<typeof EncyclopediaPageSchema>;
export type ObserveChallenge = z.infer<typeof ObserveChallengeSchema>;
export type ComparePair = z.infer<typeof ComparePairSchema>;
export type QuizMCQ = z.infer<typeof QuizMCQSchema>;
export type QuizMatchItem = z.infer<typeof QuizMatchItemSchema>;
export type ActivitiesData = z.infer<typeof ActivitiesDataSchema>;
