export type EditorialConfidence =
  | "verified"
  | "well-supported"
  | "community-observation"
  | "needs-review";

export type EditorialStatus = "draft" | "review" | "published" | "needs-update";

export type PlantGroup =
  | "tropical"
  | "aroid"
  | "fern"
  | "moss"
  | "orchid"
  | "carnivorous"
  | "groundcover"
  | "aquatic-marginal"
  | "succulent-arid"
  | "bromeliad";

export type Level =
  | "low"
  | "low-medium"
  | "medium"
  | "medium-high"
  | "high"
  | "very-high"
  | "unknown";

export type Difficulty = "beginner" | "easy" | "moderate" | "advanced" | "expert";
export type GrowthRate = "slow" | "moderate" | "fast" | "unknown";
export type Suitability = "excellent" | "good" | "limited" | "not-suitable" | "unknown";
export type Toxicity = "non-toxic" | "toxic" | "irritant" | "unknown";
export type Airflow = "still" | "gentle" | "moderate" | "strong" | "unknown";

export interface SanityImageAsset {
  asset?: { _ref: string; _type?: string } | null;
  hotspot?: { x: number; y: number; height: number; width: number } | null;
  crop?: { top: number; bottom: number; left: number; right: number } | null;
}

export interface ImageWithAlt {
  image?: SanityImageAsset | null;
  alt?: string | null;
  caption?: string | null;
  creator?: string | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  licenseName?: string | null;
  licenseUrl?: string | null;
  rightsStatus?:
    | "verified_free"
    | "public_domain"
    | "cc0"
    | "cc_by"
    | "cc_by_sa"
    | "licensed"
    | "permission_required"
    | "unknown"
    | null;
  attributionRequired?: boolean | null;
  attribution?: string | null;
  license?: string | null;
  verificationState?: "unverified" | "source_verified" | "editor_verified" | null;
  verifiedAt?: string | null;
  internalNotes?: string | null;
}

export interface Seo {
  metaTitle?: string | null;
  metaDescription?: string | null;
  canonicalUrl?: string | null;
  noIndex?: boolean | null;
}

export interface SourceRef {
  _id: string;
  title: string;
  publisher: string;
  url?: string | null;
  sourceType: string;
  accessedAt?: string | null;
}

export interface TagRef {
  _id: string;
  title: string;
  slug?: { current?: string } | null;
}

export interface CategoryRef {
  _id: string;
  title: string;
  slug?: { current?: string } | null;
  description?: string | null;
}

export interface AuthorRef {
  _id: string;
  name: string;
  slug?: { current?: string } | null;
  role?: string | null;
  bio?: string | null;
}

export interface Slug {
  current: string;
}

export interface BaseCard {
  _id: string;
  _type: string;
  title: string;
  slug: Slug;
  summary: string;
  mainImage?: ImageWithAlt | null;
  featured?: boolean | null;
  editorialConfidence?: EditorialConfidence | null;
  seo?: Seo | null;
}

export interface PlantCard extends BaseCard {
  _type: "plant";
  scientificName: string;
  plantGroup: PlantGroup;
  difficulty: Difficulty;
  aquatic?: boolean | null;
  lightLevel?: Level | null;
  humidity?: Level | null;
  toxicity?: Toxicity | null;
  growthRate?: GrowthRate | null;
  growthHabit?: string | null;
  tags?: TagRef[] | null;
}

export interface HomePlantRow {
  _id: string;
  _type: "plant";
  title: string;
  slug: Slug;
  scientificName: string;
  plantGroup: PlantGroup;
  difficulty: Difficulty;
  lightLevel?: Level | null;
  humidity?: Level | null;
  toxicity?: Toxicity | null;
  featured?: boolean | null;
  mainImage?: ImageWithAlt | null;
}

export interface PlantDirectoryItem extends PlantCard {
  commonNames?: string[] | null;
  synonyms?: string[] | null;
  lastReviewedAt?: string | null;
}

export interface PlantCompare extends PlantCard {
  family?: string | null;
  origin?: string | null;
  growthHabit?: string | null;
  temperature?: { minC?: number | null; maxC?: number | null; note?: string | null } | null;
  matureSize?: { heightCm?: number | null; spreadCm?: number | null; note?: string | null } | null;
  suitability?: {
    terrarium?: Suitability | null;
    paludarium?: Suitability | null;
    bioactiveVivarium?: Suitability | null;
    notes?: string | null;
  } | null;
  petSafety?: string | null;
}

export interface PlantDetail extends PlantCard {
  commonNames?: string[] | null;
  synonyms?: string[] | null;
  family?: string | null;
  origin?: string | null;
  growthHabit?: string | null;
  suitability?: {
    terrarium?: Suitability | null;
    paludarium?: Suitability | null;
    bioactiveVivarium?: Suitability | null;
    notes?: string | null;
  } | null;
  lightNotes?: string | null;
  temperature?: { minC?: number | null; maxC?: number | null; note?: string | null } | null;
  humidityNotes?: string | null;
  moisturePreference?: string | null;
  substratePreference?: string | null;
  airflow?: Airflow | null;
  humidityRange?: { min?: number | null; max?: number | null } | null;
  luxRange?: { min?: number | null; max?: number | null } | null;
  dormancy?: { needed?: boolean | null; months?: string | null; tempC?: string | null; note?: string | null } | null;
  toxicitySourceUrl?: string | null;
  matureSize?: { heightCm?: number | null; spreadCm?: number | null; note?: string | null } | null;
  propagation?: string | null;
  toxicityNotes?: string | null;
  petSafety?: string | null;
  incompatibleConditions?: string[] | null;
  commonProblems?: ProblemSummary[] | null;
  compatiblePlants?: PlantCard[] | null;
  careGuides?: GuideSummary[] | null;
  body?: PortableTextBlock[] | null;
  category?: CategoryRef | null;
  tags?: TagRef[] | null;
  sources?: SourceRef[] | null;
  lastReviewedAt?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface MaterialCard extends BaseCard {
  _type: "material";
  materialType: string;
  description?: string | null;
  waterRetention?: Level | null;
  drainage?: Level | null;
  aeration?: Level | null;
  suitableEcosystems?: string[] | null;
  tags?: TagRef[] | null;
}

export interface MaterialDetail extends MaterialCard {
  intendedUse?: string[] | null;
  description?: string | null;
  physicalProperties?: string | null;
  phNotes?: string | null;
  advantages?: string[] | null;
  limitations?: string[] | null;
  safety?: string | null;
  preparation?: string | null;
  relatedMaterials?: MaterialCard[] | null;
  usedInSubstrates?: SubstrateCard[] | null;
  body?: PortableTextBlock[] | null;
  category?: CategoryRef | null;
  sources?: SourceRef[] | null;
  lastReviewedAt?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface SubstrateComponent {
  parts: number;
  notes?: string | null;
  material: MaterialCard | null;
}

export interface SubstrateCard extends BaseCard {
  _type: "substrate";
  ecosystem?: { _id: string; title: string; slug: Slug } | null;
  components?: SubstrateComponent[] | null;
  moistureRetention?: Level | null;
  aeration?: Level | null;
  tags?: TagRef[] | null;
}

export interface SubstrateDetail extends SubstrateCard {
  drainageLayer?: string | null;
  phRange?: { min?: number | null; max?: number | null; note?: string | null } | null;
  suitablePlantGroups?: PlantGroup[] | null;
  useCases?: string[] | null;
  preparationSteps?: string[] | null;
  troubleshooting?: string | null;
  usedInScapes?: ScapeCard[] | null;
  body?: PortableTextBlock[] | null;
  category?: CategoryRef | null;
  sources?: SourceRef[] | null;
  lastReviewedAt?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface DimensionBlock {
  width?: number | null;
  length?: number | null;
  height?: number | null;
  unit?: "cm" | "in" | null;
  note?: string | null;
}

export interface TerrariumTypeCard extends BaseCard {
  _type: "terrariumType";
  enclosureType: "closed" | "semi-open" | "open" | "bog" | "temperate-open";
  difficulty?: Difficulty | null;
  humidity?: string | null;
  humidityProfile?: string | null;
  ventilationProfile?: string | null;
}

export interface TerrariumTypeDetail extends TerrariumTypeCard {
  gallery?: ImageWithAlt[] | null;
  humidityProfile?: string | null;
  ventilationProfile?: string | null;
  suitablePlantGroups?: PlantGroup[] | null;
  lightingNeeds?: string | null;
  wateringStrategy?: string | null;
  typicalDimensions?: DimensionBlock | null;
  setupSteps?: { title: string; description: string; durationMinutes?: number | null }[] | null;
  maintenance?: string | null;
  commonProblems?: ProblemSummary[] | null;
  relatedTools?: ToolSummary[] | null;
  relatedScapes?: ScapeCard[] | null;
  suitableSubstrates?: SubstrateCard[] | null;
  body?: PortableTextBlock[] | null;
  sources?: SourceRef[] | null;
  lastReviewedAt?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface ScapePlant {
  plant: PlantCard | null;
  quantity?: string | null;
  role?: string | null;
  zone?: "back" | "mid" | "front" | "water" | null;
}

export interface ScapeLayerRecord {
  label: string;
  depthCm?: number | null;
  colorToken?: string | null;
  notes?: string | null;
}

export interface ScapeCard extends BaseCard {
  _type: "scape";
  ecosystemType?: { _id: string; title: string; slug: Slug; enclosureType?: string | null } | null;
  buildDifficulty?: Difficulty | null;
  dimensions?: DimensionBlock | null;
  setupTimeHours?: number | null;
  containerType?: string | null;
  substrateRecipe?: SubstrateCard | null;
  layers?: ScapeLayerRecord[] | null;
}

export interface ScapeDetail extends ScapeCard {
  gallery?: ImageWithAlt[] | null;
  plantList?: ScapePlant[] | null;
  materials?: MaterialCard[] | null;
  substrateRecipe?: SubstrateCard | null;
  hardscape?: string | null;
  lighting?: string | null;
  humidity?: string | null;
  watering?: string | null;
  maintenanceProfile?: string | null;
  buildSteps?: { title: string; description: string; durationMinutes?: number | null }[] | null;
  costEstimate?: {
    min?: number | null;
    max?: number | null;
    currency?: string | null;
    region?: string | null;
    note?: string | null;
  } | null;
  attribution?: string | null;
  relatedGuides?: GuideSummary[] | null;
  relatedTools?: ToolSummary[] | null;
  body?: PortableTextBlock[] | null;
  category?: CategoryRef | null;
  sources?: SourceRef[] | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface ProblemSummary extends BaseCard {
  _type: "problem";
  severity?: "low" | "moderate" | "high" | "critical" | null;
}

export interface ProblemDetail extends ProblemSummary {
  symptoms?: string[] | null;
  likelyCauses?: string[] | null;
  diagnosticSteps?: string[] | null;
  immediateActions?: string[] | null;
  longTermPrevention?: string[] | null;
  affectedPlants?: PlantCard[] | null;
  relatedProblems?: ProblemSummary[] | null;
  relatedGuides?: GuideSummary[] | null;
  disclaimer?: string | null;
  body?: PortableTextBlock[] | null;
  sources?: SourceRef[] | null;
  lastReviewedAt?: string | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface GuideSummary extends BaseCard {
  _type: "guide";
  difficulty: Difficulty;
  readingTime?: number | null;
  estimatedTimeMinutes?: number | null;
  category?: CategoryRef | null;
  author?: AuthorRef | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface GuideDetail extends GuideSummary {
  prerequisites?: string[] | null;
  relatedPlants?: PlantCard[] | null;
  relatedMaterials?: MaterialCard[] | null;
  relatedTools?: ToolSummary[] | null;
  relatedGuides?: GuideSummary[] | null;
  relatedScapes?: ScapeCard[] | null;
  body?: PortableTextBlock[] | null;
  sources?: SourceRef[] | null;
  tags?: TagRef[] | null;
  lastReviewedAt?: string | null;
}

export interface ArticleSummary extends BaseCard {
  _type: "article";
  readingTime?: number | null;
  difficulty?: "beginner" | "intermediate" | "advanced" | null;
  author?: AuthorRef | null;
  category?: CategoryRef | null;
  publishedAt?: string | null;
  updatedAt?: string | null;
}

export interface ArticleDetail extends ArticleSummary {
  relatedArticles?: ArticleSummary[] | null;
  relatedGuides?: GuideSummary[] | null;
  relatedPlants?: PlantCard[] | null;
  affiliateProducts?:
    | {
        name: string;
        merchant: string;
        url: string;
        disclosure?: string | null;
        lastChecked?: string | null;
      }[]
    | null;
  body?: PortableTextBlock[] | null;
  sources?: SourceRef[] | null;
  tags?: TagRef[] | null;
  lastReviewedAt?: string | null;
}

export interface GlossarySummary extends BaseCard {
  _type: "glossaryTerm";
  term: string;
  alsoKnownAs?: string[] | null;
}

export interface GlossaryDetail extends GlossarySummary {
  definition?: PortableTextBlock[] | null;
  relatedTerms?: GlossarySummary[] | null;
  relatedGuides?: GuideSummary[] | null;
  sources?: SourceRef[] | null;
  updatedAt?: string | null;
}

export interface IndoorSpaceCard extends BaseCard {
  _type: "indoorGreenSpace";
  maintenanceLevel?: "very-low" | "low" | "moderate" | "high" | null;
  roomContext?: string | null;
  lightConditions?: string | null;
}

export interface IndoorSpaceDetail extends IndoorSpaceCard {
  humidityConsiderations?: string | null;
  spaceRequirements?: string | null;
  plantRecommendations?: PlantCard[] | null;
  plantGroups?: PlantGroup[] | null;
  containerSuggestions?: string[] | null;
  designPalette?: { name: string; hex: string }[] | null;
  exampleScapes?: ScapeCard[] | null;
  setupGuide?: PortableTextBlock[] | null;
  safetyConsiderations?: string | null;
  relatedTools?: ToolSummary[] | null;
  body?: PortableTextBlock[] | null;
  category?: CategoryRef | null;
  sources?: SourceRef[] | null;
}

export interface ToolSummary {
  _id: string;
  title: string;
  slug: Slug;
  summary: string;
  toolKey: string;
  order?: number | null;
  inputsSummary?: string[] | null;
  outputsSummary?: string[] | null;
}

export interface SiteSettings {
  title: string;
  tagline?: string | null;
  description?: string | null;
  siteUrl?: string | null;
  contactEmail?: string | null;
  footerNote?: string | null;
  heroImage?: ImageWithAlt | null;
  heroLabel?: string | null;
  heroScape?: ScapeCard | null;
  announcement?: {
    enabled?: boolean | null;
    text?: string | null;
    linkLabel?: string | null;
    linkHref?: string | null;
  } | null;
  socials?: { label: string; url: string }[] | null;
}

/* ----------------------------- Portable Text ----------------------------- */

export interface PortableTextSpan {
  _key: string;
  _type: "span";
  text: string;
  marks: string[];
}

export interface PortableTextMarkDef {
  _key: string;
  _type: string;
  href?: string;
  openInNewTab?: boolean;
  reference?: {
    _ref?: string;
    _type?: string;
    slug?: { current?: string } | null;
  } | null;
}

export interface PortableTextBlock {
  _key: string;
  _type: string;
  style?: string;
  children?: PortableTextSpan[];
  markDefs?: PortableTextMarkDef[];
  listItem?: "bullet" | "number";
  level?: number;
  // Custom blocks
  alt?: string | null;
  caption?: string | null;
  creator?: string | null;
  sourceName?: string | null;
  sourceUrl?: string | null;
  licenseName?: string | null;
  licenseUrl?: string | null;
  rightsStatus?: string | null;
  attributionRequired?: boolean | null;
  image?: SanityImageAsset | null;
  title?: string | null;
  diagram?: string | null;
  hasHeaderRow?: boolean | null;
  rows?: { _key: string; cells: string[] }[] | null;
  tone?: "note" | "tip" | "caution" | null;
  text?: string | null;
}
