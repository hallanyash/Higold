const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

export const site = {
  name: "Higold Furniture",
  shortName: "Higold",
  legalName: "Higold Furniture",
  url: siteUrl,
  logo: "",
  currency: process.env.NEXT_PUBLIC_CURRENCY || "INR",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  description:
    "Browse the Higold furniture catalogue and enquire about any piece directly on WhatsApp. No online checkout, no customer accounts.",
  contact: {
    address: "",
    email: "",
    phones: [],
  },
  social: {
    facebook: "",
    instagram: "",
  },
};

export default site;
