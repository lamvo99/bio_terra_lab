import type { SeedDocument } from "./helpers";

export const siteSettings: SeedDocument = {
  _id: "siteSettings",
  _type: "siteSettings",
  title: "BioTerraLab",
  tagline: "Build your own little world.",
  description:
    "Explore plants, materials, naturalistic designs and practical tools to create thriving miniature ecosystems.",
  siteUrl: "https://www.bioterralab.space",
  contactEmail: "qingxun5201314@gmail.com",
  footerNote:
    "BioTerraLab is an independent educational resource. We do not sell livestock, and we do not guarantee biological outcomes. Every technical claim is labelled with its level of support.",
  announcement: {
    enabled: false,
    text: "New: the room-to-ecosystem planner now suggests builds for low-light apartments.",
    linkLabel: "Try the planner",
    linkHref: "/indoor-green-spaces/planner",
  },
  socials: [],
};
