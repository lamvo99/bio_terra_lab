import type { SeedDocument } from "./helpers";
import { slug } from "./helpers";

/**
 * Sources backing technical claims across the dataset.
 * These are real, checkable references; descriptions state what each one supports.
 * Species-specific care claims that are not covered by a source stay in the
 * content as observations or are marked "needs review".
 */

function source(
  id: string,
  title: string,
  publisher: string,
  url: string,
  sourceType: string,
  notes: string,
): SeedDocument {
  return {
    _id: `source-${id}`,
    _type: "source",
    title,
    slug: slug(id),
    publisher,
    url,
    sourceType,
    accessedAt: "2026-09-12",
    notes,
  };
}

export const sources = [
  source(
    "aspca-toxic-plants",
    "Toxic and Non-Toxic Plants",
    "ASPCA Animal Poison Control",
    "https://www.aspca.org/pet-care/animal-poison-control/toxic-and-non-toxic-plants",
    "reference-standard",
    "Used only for the specific species listed in the ASPCA database. Absence from the list is not proof of safety.",
  ),
  source(
    "missouri-botanical-garden",
    "Plant Finder",
    "Missouri Botanical Garden",
    "https://www.missouribotanicalgarden.org/PlantFinder/PlantFinderSearch.aspx",
    "botanical-institution",
    "Horticultural descriptions, native ranges and growth habits for commonly cultivated species.",
  ),
  source(
    "kew-plants-of-the-world",
    "Plants of the World Online",
    "Royal Botanic Gardens, Kew",
    "https://powo.science.kew.org/",
    "botanical-institution",
    "Accepted scientific names, synonyms and native distribution.",
  ),
  source(
    "rhs-plant-selector",
    "RHS Plant Selector",
    "Royal Horticultural Society",
    "https://www.rhs.org.uk/plants",
    "horticultural-reference",
    "General cultivation guidance, light and moisture preferences for ornamental species.",
  ),
  source(
    "uf-ifas-extension",
    "UF/IFAS Gardening Solutions",
    "University of Florida Institute of Food and Agricultural Sciences",
    "https://gardeningsolutions.ifas.ufl.edu/",
    "university-extension",
    "Extension guidance on light, irrigation and tropical foliage cultivation.",
  ),
  source(
    "wsu-houseplants",
    "Houseplants: selection and care",
    "Washington State University Extension",
    "https://extension.wsu.edu/",
    "university-extension",
    "General indoor plant care principles and common physiological disorders.",
  ),
  source(
    "clemson-hgic",
    "Indoor Plants: care and problems",
    "Clemson University Home & Garden Information Center",
    "https://hgic.clemson.edu/",
    "university-extension",
    "Diagnostics for common indoor plant problems such as root rot and etiolation.",
  ),
  source(
    "mobot-bromeliads",
    "Bromeliad horticulture",
    "Missouri Botanical Garden",
    "https://www.missouribotanicalgarden.org/",
    "botanical-institution",
    "Basic cultural requirements for bromeliads in cultivation.",
  ),
  source(
    "sphagnum-sustainability",
    "Peatlands and horticultural peat",
    "IUCN UK Peatland Programme",
    "https://www.iucn-uk-peatlandprogramme.org/",
    "botanical-institution",
    "Environmental context for peat and sphagnum use in horticulture; not a cultivation guide.",
  ),
  source(
    "abg-vivarium",
    "Vivarium substrate and construction practice",
    "Atlanta Botanical Garden (public horticulture notes)",
    "https://atlantabg.org/",
    "botanical-institution",
    "General principles of layered, free-draining substrates in display terraria.",
  ),
  source(
    "iucn-redlist",
    "The IUCN Red List of Threatened Species",
    "International Union for Conservation of Nature",
    "https://www.iucnredlist.org/",
    "peer-reviewed",
    "Conservation status context; not used for care claims.",
  ),
  source(
    "carnivorous-plants-icps",
    "Carnivorous plant cultivation basics",
    "International Carnivorous Plant Society",
    "https://www.carnivorousplants.org/",
    "specialist",
    "Water quality, substrate and dormancy requirements for carnivorous species.",
  ),
  source(
    "grower-observation",
    "BioTerraLab grower observations",
    "BioTerraLab editorial team",
    "",
    "grower-observation",
    "Documented observations from long-running indoor builds. Treated as experience, not proof.",
  ),
  source(
    "penn-state-closed-terrarium",
    "Creating a Closed Terrarium",
    "Penn State Extension",
    "https://extension.psu.edu/creating-a-closed-terrarium",
    "university-extension",
    "Closed-terrarium construction and care: soilless low-fertility potting mix, charcoal, condensation management and cautious watering. Notes that a bottom pebble layer is no longer considered necessary for drainage.",
  ),
  source(
    "msstate-closed-terrarium",
    "How to Design a Closed-System Terrarium",
    "Mississippi State University Extension",
    "https://extension.msstate.edu/publications/how-design-closed-system-terrarium",
    "university-extension",
    "Closed-system layering sequence (gravel, charcoal, soil), equilibrium venting and keeping foliage away from glass.",
  ),
  source(
    "isu-terrarium",
    "How to Create and Care for a Terrarium",
    "Iowa State University Extension and Outreach",
    "https://yardandgarden.extension.iastate.edu/how-to/how-create-and-care-terrarium",
    "university-extension",
    "Explains the closed terrarium water cycle, high-humidity conditions, lighting and watering indicators; includes a layered gravel and charcoal example.",
  ),
];

export const sourceId = (id: string) => `source-${id}`;

export const sourceRefs = (...ids: string[]) => ids.map((id) => ({ _type: "reference" as const, _ref: `source-${id}` }));
