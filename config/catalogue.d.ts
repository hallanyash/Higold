export interface Catalogue {
  slug: string;
  name: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Same-origin POST endpoint that serves the gated PDF. */
  pdfUrl: string;
  pages: number;
  size: string;
  bundledPdf?: string;
}
