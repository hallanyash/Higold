import { catalogueTitle } from "./catalogue-downloads.js";
import { storefrontProductCategories } from "./product-categories.js";
import { site } from "./site.js";

const privacy = { label: "Privacy Policy", shortLabel: "Privacy", href: "" };
const terms = { label: "Terms & Conditions", shortLabel: "Terms", href: "" };

export const footer = {
  tagline: "Furniture for everyday living.",
  products: [
    ...storefrontProductCategories.map(({ name, slug }) => ({
      label: name,
      href: `/products/category/${slug}`,
    })),
    { label: "All products", href: "/products" },
  ],
  company: [
    { label: "About us", href: "/about" },
    { label: catalogueTitle, href: "/downloads" },
    { label: "Contact Us", href: "/contact" },
    { label: "FAQs", href: "" },
    { label: "Shipping & Delivery", href: "" },
    { label: "Returns & Warranty", href: "" },
    { label: "Bulk / Dealer Enquiries", href: "/contact" },
    privacy,
    terms,
  ],
  legal: [privacy, terms],
  social: [
    { label: "Instagram", icon: "instagram", href: site.social.instagram },
    { label: "Facebook", icon: "facebook", href: site.social.facebook },
    { label: "YouTube", icon: "youtube", href: site.social.youtube },
  ],
};
