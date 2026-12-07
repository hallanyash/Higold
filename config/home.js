export const placeholderSlides = [
  {
    title: "Original design, reliable quality",
    subtitle: "Explore furniture for the spaces you live in.",
    ctaLabel: "Explore the catalogue",
    ctaHref: "#catalogue",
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
  factory: {
    title: "Factory Show",
    text: "Illustrative workshop photos. Client factory photography will be added when available.",
    images: [
      { src: "/placeholders/factory-1.webp", alt: "Illustrative woodworking assembly bench" },
      { src: "/placeholders/factory-2.webp", alt: "Illustrative upholstery bench with fabric samples" },
      { src: "/placeholders/factory-3.webp", alt: "Illustrative workshop with finished cabinets" },
    ],
  },
  craftGallery: {
    title: "Furniture Craftsmanship",
    text: "Illustrative workshop photos highlighting woodworking, upholstery and furniture assembly.",
    button: { href: "/products", label: "Explore our furniture" },
  },
  catalogue: {
    title: "Furniture Catalogues",
    text: "Browse our collections and check for downloadable catalogues.",
    button: { href: "/downloads", label: "Download catalogues" },
  },
  agent: {
    title: "Become an Agent",
    text: "Interested in representing our furniture collection? Get in touch to discuss working together.",
    button: { href: "/become-an-agent", label: "Agent enquiries" },
  },
  news: {
    title: "Latest News",
    items: [
      { slug: "browse-by-room", title: "Browse furniture by room", date: "2026-12-04", excerpt: "Find pieces by room and narrow the catalogue to the furniture type you need." },
      { slug: "search-by-sku", title: "Find a product by SKU", date: "2026-12-04", excerpt: "Already have a product code? Enter its public SKU in the catalogue search to find the listing." },
      { slug: "send-an-enquiry", title: "Enquire about a product on WhatsApp", date: "2026-12-04", excerpt: "Open a product page and select your preferred variant before starting a conversation." },
    ],
    button: { href: "/news", label: "View all news" },
  },
  contact: {
    title: "Chat with Us on WhatsApp",
    text: "Ask our team about a product, a finish or the dimensions you need.",
    greeting: "Hello, I’d like to know more about your furniture catalogue.",
    label: "Open WhatsApp",
    fallback: { href: "/contact", label: "Contact us" },
  },
};
