/**
 * Curated, manually reviewed Wikimedia Commons covers.
 *
 * Every entry was selected after looking at the file, not just the search
 * result. The importer re-checks the Commons licence and dimensions before
 * uploading, and stores the file page and creator so the credit can be
 * verified later.
 *
 * These records are image-required but had no verified cover. Substrates,
 * specific scapes and symptom records are deliberately absent: a generic
 * photograph would misrepresent the thing being described.
 */

export interface CuratedImage {
  docId: string;
  fileTitle: string;
  alt: string;
  caption: string;
  creator?: string;
  note?: string;
}

export const curatedImages: CuratedImage[] = [
  {
    docId: "plant-vesicularia-montagnei",
    fileTitle: "File:Christmas moss and riccia (14441185564).jpg",
    alt: "Christmas moss (Vesicularia montagnei) and Riccia growing emersed on a piece of driftwood",
    caption:
      "Christmas moss has the fern-like fronds the common name describes. This aquarium culture is growing emersed; in a terrarium it wants constant humidity and moderate light.",
    note: "Commons description names both Riccia fluitans and Vesicularia montagnei. The moss is the fern-like growth on the wood.",
  },
  {
    docId: "plant-taxiphyllum-barbieri",
    fileTitle: "File:Javamoos.jpg",
    alt: "Java moss (Taxiphyllum barbieri) strands under aquarium lighting",
    caption:
      "Java moss grows as loose, branching strands rather than a flat carpet. It tolerates low light but stays denser with moderate light and moving water.",
    creator: "S.Tanaka (assumed by Wikimedia Commons)",
    note: "Commons category is Vesicularia dubyana, the synonym used for Taxiphyllum barbieri. The source page has no machine-readable author; Wikimedia Commons assumes S.Tanaka.",
  },
  {
    docId: "plant-fissidens-fontanus",
    fileTitle: "File:Fissidens fontanus - Turner Brockman - 423230342.jpeg",
    alt: "Phoenix moss (Fissidens fontanus) attached to rock in an aquarium",
    caption:
      "Phoenix moss grows in feathery, upright fronds. It attaches to hardscape rather than rooting in substrate.",
    note: "Commons description places the specimen in Texas.",
  },
  {
    docId: "terrarium-mossarium",
    fileTitle: "File:Moss with Container.jpg",
    alt: "A rounded cushion of moss growing in a shallow dark container",
    caption:
      "A mossarium is judged by surface contact and humidity, not by substrate depth. This shallow container keeps the moss close to the water film.",
  },
  {
    docId: "terrarium-paludarium",
    fileTitle: "File:Saint-Malo - Grand Aquarium - Paludarium 01.jpg",
    alt: "A large paludarium with a planted land bank above a clear water section",
    caption:
      "A public-aquarium paludarium shows the two zones clearly: a planted bank above a water section. A home build uses the same logic at a smaller scale.",
  },
  {
    docId: "terrarium-temperate-open",
    fileTitle: "File:A terrarium containing a fern and a light source.jpg",
    alt: "An open glass bowl planted with ferns, lit by a small lamp",
    caption:
      "An open bowl with ferns and a small lamp. Without a lid, humidity depends on the room and the substrate dries between waterings.",
  },
  {
    docId: "terrarium-bog",
    fileTitle: "File:Carnivorous plant terrarium Martha MIller.jpg",
    alt: "A glass bowl of carnivorous pitcher plants in damp substrate",
    caption:
      "A carnivorous bog planting needs distilled water, bright light and a consistently wet root zone. This display was photographed at a public event.",
  },
  {
    docId: "article-beginner-closed-terrarium",
    fileTitle: "File:Büro-Terrarium 05.jpg",
    alt: "An established closed terrarium with ferns, bromeliads, orchids and moss on driftwood",
    caption:
      "An established closed terrarium, photographed six months after planting. Clear glass, layered planting and a moss cover are the signs of a balanced system.",
  },
  {
    docId: "article-preventing-mold",
    fileTitle: "File:Sealed terrarium.jpg",
    alt: "Condensation on the glass of a sealed terrarium with broad-leaved plants",
    caption:
      "Condensation is normal overnight. Water running down the glass all day, with wet substrate below, is the condition that lets surface mould persist.",
  },
  {
    docId: "indoor-living-room-focal-piece",
    fileTitle: "File:Green living room corner (Unsplash).jpg",
    alt: "A living-room corner filled with large houseplants around a chair and television",
    caption:
      "A planted corner works as a focal point when the tallest plants sit against the wall and the floor is left open.",
  },
  {
    docId: "indoor-shelf-ecosystem",
    fileTitle: "File:Shelf at the bottom of a window for growing houseplants.jpg",
    alt: "A row of small potted succulents and cacti on a shelf below a window",
    caption:
      "A bright shelf suits small, light-hungry plants. The shelf depth and the distance from the glass matter as much as the plant list.",
  },
  {
    docId: "indoor-window-side-scene",
    fileTitle: "File:Plants in an apartment.jpg",
    alt: "Potted houseplants arranged along a window in an apartment",
    caption:
      "A window-side collection in a city apartment. The plants closest to the glass receive far more light than the ones behind them.",
  },
  {
    docId: "indoor-desk-green-world",
    fileTitle: "File:Büro-Terrarium 02.jpg",
    alt: "A planted terrarium on a desk in an office, with a window and chair behind it",
    caption:
      "A desk terrarium needs a light source and a surface that can take the weight. This one sits beside a window but still uses a dedicated lamp.",
  },
  {
    docId: "indoor-miniature-forest-display",
    fileTitle: "File:Büro-Terrarium 04.jpg",
    alt: "A front-opening terrarium planted with ferns, bromeliads and orchids on wood",
    caption:
      "A front-opening display makes the miniature forest readable from the room. The planting is layered from moss floor to epiphyte-covered wood.",
  },
  {
    docId: "article-fungus-gnats-terrarium",
    fileTitle: "File:Dark Fungus Gnat ovipositing - Flickr - treegrow.jpg",
    alt: "A dark-winged fungus gnat standing on wet organic matter",
    caption:
      "Adults are weak fliers and often walk on the substrate. The larvae live in the top layer, where the moisture is.",
  },
  {
    docId: "article-spider-mites-terrarium",
    fileTitle: "File:Tetranychus urticae 45631339.jpg",
    alt: "Fine spider-mite webbing covering a plant stem",
    caption:
      "Webbing appears after the mites have been feeding for a while. Check the leaf undersides before it reaches this stage.",
  },
  {
    docId: "article-root-rot-vs-underwatering",
    fileTitle: "File:Root-bound Chlorophytum comosum.jpg",
    alt: "A dense root ball with pale, circling roots",
    caption:
      "Roots tell the story before the leaves do. Pale, firm roots are healthy; brown, soft roots are rot.",
  },
  {
    docId: "article-algae-terrarium-glass",
    fileTitle: "File:Green Algae Down Below.jpg",
    alt: "Bright green algae growing underwater",
    caption:
      "Green algae in a water section. The same light and nutrient balance drives the film on terrarium glass.",
  },
  {
    docId: "article-sour-smell-terrarium",
    fileTitle: "File:Büro-Terrarium 03.jpg",
    alt: "A front-opening terrarium with ferns, bromeliads and orchids on a mossy back wall",
    caption:
      "A closed terrarium holds moisture. The drainage layer is what keeps the lower substrate from going anaerobic.",
  },
  {
    docId: "article-activated-charcoal-terrarium",
    fileTitle: "File:Activated carbon.JPG",
    alt: "Two glasses showing activated carbon removing colour from a red solution",
    caption:
      "Activated carbon adsorbs coloured compounds from a solution. In a terrarium, the air movement through a thin layer is much smaller.",
  },
  {
    docId: "article-fittonia-terrarium-care",
    fileTitle: "File:Fittonia albivenis 61868979.jpg",
    alt: "Fittonia albivenis growing as a low carpet of veined leaves",
    caption: "Fittonia is a creeping understory plant. It stays compact with bright, diffuse light and regular pinching.",
  },
  {
    docId: "article-peperomia-terrarium-care",
    fileTitle: "File:Peperomia caperata 'Rosso' 1.jpg",
    alt: "Peperomia caperata 'Rosso' with dark ribbed leaves and red undersides",
    caption: "Peperomia caperata stores water in thick leaves. The stem base still needs air, not a wet crown.",
  },
  {
    docId: "article-ficus-pumila-terrarium",
    fileTitle: "File:Starr-110307-1915-Ficus pumila-leaves-Kula Botanical Garden-Maui (24450381383).jpg",
    alt: "Ficus pumila leaves in green and bronze tones",
    caption: "Juvenile Ficus pumila has small leaves and a creeping habit. It is a vine to train, not a carpet.",
  },
  {
    docId: "article-begonia-rex-terrarium",
    fileTitle: "File:Begonia Rex 1.jpg",
    alt: "A Begonia rex leaf with pink, silver and green patterning",
    caption: "Rex begonia colour is strongest in bright, diffuse light. Wet foliage and still air are the usual causes of collapse.",
  },
  {
    docId: "article-low-light-terrarium-plants",
    fileTitle: "File:Plants in an apartment.jpg",
    alt: "Houseplants arranged along a window in an apartment",
    caption: "A window-side collection shows how fast light falls away. The plants at the back receive a fraction of the light at the glass.",
  },
  {
    docId: "article-terrarium-vacation-care",
    fileTitle: "File:Terrarium by plantlover93.jpg",
    alt: "A closed terrarium with moss and small plants",
    caption: "A balanced closed terrarium can go two weeks without water. The risk is a wet base, not a dry surface.",
  },
  {
    docId: "article-pet-safe-terrarium-plants",
    fileTitle: "File:Cat in Plant Pot.jpg",
    alt: "A cat sitting in a plant pot",
    caption: "Access is the real safety feature. A secure lid and a shelf out of reach matter more than a list of “safe” plants.",
  },
  {
    docId: "article-springtails-vs-isopods",
    fileTitle: "File:Springtail (Collembola Symphypleona) on soil.jpg",
    alt: "A springtail on damp soil",
    caption: "Springtails are small, wingless arthropods that graze fine mould and detritus on the substrate surface.",
  },
  {
    docId: "article-misting-vs-watering-terrarium",
    fileTitle: "File:Spray bottle.jpg",
    alt: "A handheld spray bottle",
    caption: "A spray bottle is for surface moisture and humidity, not for delivering water to the root zone.",
  },
  {
    docId: "article-glass-vs-acrylic-terrarium",
    fileTitle: "File:Glass terrarium and succulent (Unsplash).jpg",
    alt: "A clear glass terrarium planted with a succulent",
    caption: "Glass stays clear and resists scratching, but it is heavy. Acrylic is lighter and scratches more easily.",
  },
  {
    docId: "article-rebuild-vs-rescue-terrarium",
    fileTitle: "File:Root ball.jpg",
    alt: "A root ball lifted from its pot",
    caption: "A rebuild is a chance to inspect the roots, replace the failed substrate and reset the structure.",
  },
  {
    docId: "article-moving-terrarium",
    fileTitle: "File:Terrarium on a table.jpg",
    alt: "A planted glass terrarium on a side table",
    caption: "A terrarium is heavy and top-heavy when full. Drain, brace and keep it upright when moving.",
  },
  {
    docId: "article-how-often-to-water-a-terrarium",
    fileTitle: "File:Terrarium on a table with a light.jpg",
    alt: "A planted terrarium on a table under a lamp",
    caption: "Watering is a check, not a calendar event. Read the substrate and the condensation before adding water.",
  },
  {
    docId: "guide-choose-container",
    fileTitle: "File:Mason Jar with Screw Top.JPG",
    alt: "A clear glass mason jar with a screw-top lid",
    caption: "A wide glass jar is a practical first container. Check the opening, the base and the lid before planting.",
  },
  {
    docId: "guide-paludarium-land-area",
    fileTitle: "File:Saint-Malo - Grand Aquarium - Paludarium 02.jpg",
    alt: "A paludarium with a planted bank and a water section",
    caption: "The land area has to drain into the water without collapsing. Build the core from rock, then cap it with a coarse mix.",
  },
  {
    docId: "guide-planting-terrarium",
    fileTitle: "File:Terrarium on a table (2).jpg",
    alt: "A planted glass terrarium on a wooden table",
    caption: "Plant from the back forward and leave space between the foliage and the glass.",
  },
  {
    docId: "article-plan-naturalistic-paludarium",
    fileTitle: "File:Paludarium at oceanarium \"Aquatica\" (52082209398).jpg",
    alt: "A large paludarium with a planted bank and a water section",
    caption: "A naturalistic paludarium is a landscape and a water system. Plan the bank, flow and sight lines before planting.",
  },
];
