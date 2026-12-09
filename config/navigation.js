import { catalogueTitle } from "./catalogue-downloads.js";

export const navItems = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  {
    label: "Products",
    href: "/products",
    children: [{ label: "All Products", href: "/products" }],
  },
  { label: catalogueTitle, href: "/downloads" },
  { label: "Contact Us", href: "/contact" },
];

export const utilityItems = [
  {
    type: "search",
    label: "Search",
    href: "/search",
  },
];

export const catalogueRequest = {
  label: "Request a catalogue",
  message: "Hi, I’d like to request your furniture catalogue.",
};

export const productsMenu = {
  featured: {
    label: "Catalogue",
    title: "Browse our full range",
    description: "Explore furniture for every room.",
    actionLabel: "View all products",
  },
  whatsapp: {
    label: "Can't find a style? Chat with us on WhatsApp",
    message: "Hello, I’m looking for a particular style of furniture. Can you help?",
  },
};
