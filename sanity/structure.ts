import type { StructureBuilder, StructureResolver } from "sanity/structure";

function contentList(
  S: StructureBuilder,
  title: string,
  schemaType: string,
  options?: { icon?: string },
) {
  return S.listItem()
    .title(title)
    .schemaType(schemaType)
    .child(
      S.documentTypeList(schemaType)
        .title(title)
        .defaultOrdering([{ field: "title", direction: "asc" }])
        .menuItems(
          options?.icon
            ? []
            : [
                S.orderingMenuItem({
                  name: "titleAsc",
                  title: "Name A–Z",
                  by: [{ field: "title", direction: "asc" }],
                }),
              ],
        ),
    );
}

export const structure: StructureResolver = (S) =>
  S.list()
    .title("BioTerraLab content")
    .items([
      S.listItem()
        .title("Site settings")
        .id("siteSettings")
        .child(S.document().schemaType("siteSettings").documentId("siteSettings")),

      S.divider(),

      S.listItem()
        .title("Plants & moss")
        .child(
          S.list()
            .title("Plant database")
            .items([
              contentList(S, "All plants", "plant"),
              S.listItem()
                .title("Moss")
                .child(
                  S.documentList()
                    .title("Moss records")
                    .schemaType("plant")
                    .filter('_type == "plant" && plantGroup == "moss"')
                    .defaultOrdering([{ field: "title", direction: "asc" }]),
                ),
              S.listItem()
                .title("Ferns")
                .child(
                  S.documentList()
                    .title("Fern records")
                    .schemaType("plant")
                    .filter('_type == "plant" && plantGroup == "fern"')
                    .defaultOrdering([{ field: "title", direction: "asc" }]),
                ),
              S.listItem()
                .title("Needs review")
                .child(
                  S.documentList()
                    .title("Plants needing review")
                    .schemaType("plant")
                    .filter('_type == "plant" && (status == "review" || status == "needs-update")'),
                ),
            ]),
        ),

      S.listItem()
        .title("Materials & substrates")
        .child(
          S.list()
            .title("Materials & substrates")
            .items([
              contentList(S, "Materials", "material"),
              contentList(S, "Substrate recipes", "substrate"),
            ]),
        ),

      S.listItem()
        .title("Ecosystems & scapes")
        .child(
          S.list()
            .title("Ecosystems & scapes")
            .items([
              contentList(S, "Terrarium types", "terrariumType"),
              contentList(S, "Scape library", "scape"),
              contentList(S, "Indoor green spaces", "indoorGreenSpace"),
            ]),
        ),

      S.listItem()
        .title("BioTerra World")
        .child(
          S.list()
            .title("BioTerra World")
            .items([
              S.listItem()
                .title("All World regions")
                .child(
                  S.documentTypeList("worldRegion")
                    .title("World regions")
                    .defaultOrdering([{ field: "name", direction: "asc" }]),
                ),
              S.listItem()
                .title("Detailed field guides")
                .child(
                  S.documentList()
                    .title("Detailed field guides")
                    .schemaType("worldRegion")
                    .filter('_type == "worldRegion" && detailed == true')
                    .defaultOrdering([{ field: "name", direction: "asc" }]),
                ),
              S.listItem()
                .title("Published World regions")
                .child(
                  S.documentList()
                    .title("Published World regions")
                    .schemaType("worldRegion")
                    .filter('_type == "worldRegion" && publishedStatus == "published"')
                    .defaultOrdering([{ field: "name", direction: "asc" }]),
                ),
            ]),
        ),

      S.listItem()
        .title("Learn")
        .child(
          S.list()
            .title("Learn")
            .items([
              contentList(S, "Guides", "guide"),
              contentList(S, "Blog articles", "article"),
              contentList(S, "Glossary", "glossaryTerm"),
              contentList(S, "Troubleshooting", "problem"),
              contentList(S, "Tools", "tool"),
            ]),
        ),

      S.divider(),

      S.listItem()
        .title("Editorial workflow")
        .child(
          S.list()
            .title("Editorial workflow")
            .items([
              S.listItem()
                .title("In review")
                .child(
                  S.documentList()
                    .title("In review")
                    .filter('status == "review"')
                    .defaultOrdering([{ field: "_updatedAt", direction: "desc" }]),
                ),
              S.listItem()
                .title("Needs update")
                .child(
                  S.documentList()
                    .title("Needs update")
                    .filter('status == "needs-update"')
                    .defaultOrdering([{ field: "_updatedAt", direction: "desc" }]),
                ),
              S.listItem()
                .title("Published")
                .child(
                  S.documentList()
                    .title("Published")
                    .filter('status == "published"')
                    .defaultOrdering([{ field: "_updatedAt", direction: "desc" }]),
                ),
              S.listItem()
                .title("Drafts only")
                .child(
                  S.documentList()
                    .title("Drafts")
                    .filter('status == "draft"')
                    .defaultOrdering([{ field: "_updatedAt", direction: "desc" }]),
                ),
            ]),
        ),

      S.divider(),

      S.listItem()
        .title("Taxonomy")
        .child(
          S.list()
            .title("Taxonomy")
            .items([
              contentList(S, "Categories", "category"),
              contentList(S, "Tags", "tag"),
              contentList(S, "Authors", "author"),
            ]),
        ),
      S.listItem()
        .title("Sources")
        .child(
          S.documentTypeList("source")
            .title("Sources")
            .defaultOrdering([{ field: "publisher", direction: "asc" }]),
        ),
    ]);
