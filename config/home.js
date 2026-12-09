import { catalogueTitle } from "./catalogue-downloads.js";
import { site } from "./site.js";
import { buildWhatsAppUrl } from "../lib/whatsapp.js";

const whatsappLabel = "Chat on WhatsApp";
const whatsappGreeting = "Hello, I’d like to know more about your furniture catalogue.";

export const placeholderSlides = [
  {
    title: "Furniture crafted for every room",
    subtitle: "Discover thoughtful designs and quality finishes for the spaces you use every day.",
    ctaLabel: "View catalogues",
    ctaHref: "/downloads",
    secondaryCta: site.whatsappNumber ? {
      label: whatsappLabel,
      href: buildWhatsAppUrl(site.whatsappNumber, whatsappGreeting),
    } : undefined,
    imageDesktop: { url: "/placeholders/hero-1.webp" },
    altText: "Ivory sofa and oak coffee table in a sunlit living room",
    order: 1,
  },
  {
    title: "Make room for everyday gatherings",
    subtitle: "Discover dining furniture for shared meals and special occasions.",
    ctaLabel: "Explore the catalogue",
    ctaHref: "#catalogue",
    imageDesktop: { url: "/placeholders/hero-2.webp" },
    altText: "Walnut dining table surrounded by upholstered chairs",
    order: 2,
  },
  {
    title: "Take it outdoors",
    subtitle: "Find seating for relaxed afternoons in the open air.",
    ctaLabel: "Explore the catalogue",
    ctaHref: "#catalogue",
    imageDesktop: { url: "/placeholders/hero-3.webp" },
    altText: "Outdoor lounge seating on a covered garden terrace",
    order: 3,
  },
];

export const home = {
  title: "Higold Out Door Furniture",
  description: "Explore furniture for the bedroom, living room, dining room and office. Browse product details and enquire on WhatsApp.",
  categories: {
    title: "Our Products",
    button: { href: "/products", label: "View all products" },
    items: [
      { slug: "bedroom", name: "Bedroom", src: "/placeholders/category-bedroom.webp", alt: "Oak bedside table beside an upholstered bed" },
      { slug: "living-room", name: "Living Room", src: "/placeholders/category-living-room.webp", alt: "A sofa and oak coffee table in a living room" },
      { slug: "dining-room", name: "Dining Room", src: "/placeholders/category-dining-room.webp", alt: "Walnut dining table and upholstered chairs" },
      { slug: "office", name: "Office", src: "/placeholders/category-office.webp", alt: "Office chair and oak desk in a study" },
      { slug: "entryway", name: "Entryway", src: "/placeholders/category-entryway.webp", alt: "Console table in a modern entryway" },
      { slug: "outdoor", name: "Outdoor Furniture", src: "/placeholders/category-outdoor.webp", alt: "Lounge seating on a covered terrace" },
    ],
  },
  featured: {
    title: "Featured Products",
    unavailable: "The catalogue is temporarily unavailable. Please check back shortly.",
    button: { href: "/products", label: "Browse the full catalogue" },
  },
  about: {
    title: "About Our Collection",
    text: "Find furniture for the rooms you use every day. Compare finishes, dimensions and configurations in the catalogue, then talk to our team about the pieces that fit your space.",
    image: { src: "/placeholders/hero-1.webp", alt: "Neutral furniture in a sunlit living room" },
    stats: [
      { value: "XX", label: "Years in business" },
      { value: "XX", label: "Products" },
      { value: "XX", label: "Markets served" },
    ],
    button: { href: "/about", label: "Learn more" },
  },
  craftGallery: {
    title: "Furniture Craftsmanship",
    intro: "Explore the materials, textures and finishes behind our furniture collections.",
    images: [
      { src: "/placeholders/factory-1.webp", alt: "Illustrative woodworking assembly bench", label: "Solid wood joinery" },
      { src: "/placeholders/factory-2.webp", alt: "Illustrative upholstery bench with fabric samples", label: "Hand-finished upholstery" },
      { src: "/placeholders/factory-3.webp", alt: "Illustrative workshop with finished cabinets", label: "Quality-checked assembly" },
    ],
    showIllustrativeCaption: true,
    caption: "Illustrative workshop photos highlighting woodworking, upholstery and furniture assembly.",
    stats: [
      { value: "X+ years", label: "Experience" },
      { value: "X+ pieces", label: "Delivered" },
      { value: "X-year", label: "Warranty" },
    ],
    button: { href: "/downloads", label: "View our catalogues" },
  },
  catalogue: {
    title: catalogueTitle,
    text: "Download PDF catalogues for beds, wood furniture, office chairs and sofas.",
    button: { href: "/downloads", label: "View catalogues" },
    note: "Free PDFs, updated for 2026",
  },
  contact: {
    title: "Chat with Us on WhatsApp",
    text: "Ask our team about a product, a finish or the dimensions you need.",
    greeting: whatsappGreeting,
    label: whatsappLabel,
    sectionId: "whatsapp-enquiry",
    responseTime: "Typically replies within 1 hour",
    hours: "Mon-Sat, 10am-7pm",
    quickStarts: [
      { label: "Ask about a product", message: "Hello, I have a question about a product in your furniture catalogue." },
      { label: "Request dimensions", message: "Hello, could you share the dimensions of a product from your catalogue?" },
      { label: "Get a quote", message: "Hello, I'd like a quote for a product from your furniture catalogue." },
    ],
    chatPreview: [
      "Hi! Could you share the dimensions of this sofa?",
      "Of course. Send us the product link and we can help.",
    ],
    fallback: { href: "/contact", label: "Contact us" },
  },
};
