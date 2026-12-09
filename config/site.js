export const publicSiteUrl = "https://higoldoutdoorfurniture.in";

const defaultSiteUrl = process.env.NODE_ENV === "production"
  ? publicSiteUrl
  : "http://localhost:3000";
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || defaultSiteUrl).replace(/\/+$/, "");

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
    address: "M326+J42, Godown No. 2 & 3, Nilothi Road, Chander Vihar, New Delhi 110041",
    email: "enquiry@higoldoutdoorfurniture.in",
    phones: ["+91 87967 63667"],
    gstin: "07DHWPR5820M1ZE",
  },
  social: {
    facebook: "",
    instagram: "",
    youtube: "",
  },
};

export default site;
