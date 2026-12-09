# Higold Furniture Catalogue

A mobile-first furniture catalogue built with Next.js (App Router), MongoDB Atlas and Cloudinary. Customers browse products and start a pre-filled WhatsApp conversation - there is no cart, checkout or customer account.

## Phase status

**Phase 0 + Phase 1 are implemented; Phase 2 has not started.**

- Phase 0: central site config, branding/theme, environment template, connection checks and health endpoint.
- Phase 1: Mongoose models, cached MongoDB connection, product detail page, variants, dimensions, pricing, Cloudinary image helper, SEO metadata, Product JSON-LD and WhatsApp lead logging.
- Next: Phase 2 adds the full catalogue grid, categories, filters, search and pagination.

The home page currently shows a small "New arrivals" pilot section only.

## Stack

- Next.js 16 App Router + React 19
- Tailwind CSS
- Next.js route handlers + Mongoose
- MongoDB Atlas
- Cloudinary (MongoDB stores only `{ url, publicId }`)
- JWT admin auth helpers for later phases; customers never log in

## Project structure

```text
app/
  api/health/route.js         safe database health check
  api/leads/route.js          rate-limited lead logging
  products/[slug]/page.js     product page, metadata, JSON-LD
  globals.css                 Tailwind entry point and theme tokens
  layout.js                   shared header/footer and metadata
  page.js                     pilot home page with new arrivals
components/
  product-card.js
  product-detail.js           gallery + variant selector (client)
  whatsapp-button.js          WhatsApp link + lead beacon (client)
  site-header.js
  site-footer.js
config/
  contacts.js                 contact/sales entries for later phases
  site.js                     brand, URL, currency, WhatsApp and contact config
examples/
  pilot-products.example.json example import file
lib/
  auth.js                     JWT cookie helpers (admin phases)
  cloudinary.js               Cloudinary SDK configuration
  db.js                       cached Mongoose connection
  format.js                   price + dimension formatting
  image-loader.js             next/image custom loader
  images.js                   300 / 600 / 1200 image URL helper
  products.js                 server-side product queries
  rate-limit.js               in-memory fixed-window limiter
  serialize.js                public DTOs (supplierModel never included)
  validators.js               zod schemas + search sanitising
  whatsapp.js                 message and wa.me URL builders
models/
  Product.js
  Variant.js
  Category.js
  Lead.js
scripts/
  check-connections.js        Atlas + Cloudinary connection check
  import-pilot.js             re-runnable real pilot data import
  seed-demo.js                local/demo sample data only
```

## Local setup

Requirements: Node.js 20.9+ and a MongoDB Atlas database.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your environment file:

   ```bash
   copy .env.example .env
   ```

   On macOS/Linux use `cp .env.example .env`. Never commit `.env`.

3. Fill in `.env`:

   | Variable | Purpose |
   | --- | --- |
   | `MONGODB_URI` | MongoDB Atlas connection string |
   | `JWT_SECRET` | Long random string, used by admin auth in later phases |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
   | `CLOUDINARY_API_KEY` | Cloudinary API key |
   | `CLOUDINARY_API_SECRET` | Cloudinary API secret |
   | `NEXT_PUBLIC_WHATSAPP_NUMBER` | Country code + number, digits only, e.g. `919876543210` |
   | `NEXT_PUBLIC_SITE_URL` | Public origin, e.g. `https://example.com` or `http://localhost:3000` |
   | `NEXT_PUBLIC_CURRENCY` | Optional ISO currency for display/JSON-LD, defaults to `INR` |

4. In MongoDB Atlas, create a database user and allow your current IP under **Network Access**.

5. Verify Atlas and Cloudinary:

   ```bash
   npm run check:connections
   ```

   This checks the Atlas connection and calls Cloudinary's ping endpoint. It never prints secrets.

6. Load data (choose one):

   For local/test sample data only:

   ```bash
   npm run seed:demo
   ```

   For the real pilot data, see [Importing real pilot products](#importing-real-pilot-products). Do not load demo data into the production database if real products will follow.

7. Start the development server:

   ```bash
   npm run dev
   ```

8. Open <http://localhost:3000>, click a product, then click **Interested / Buy**. The message contains the product name, SKU and page URL. A lead document is written to the `leads` collection.

## Free prototype deployment

Use the Render Blueprint in `render.yaml` with a repository containing the app source. The free Node web service serves the catalogue and its API routes. Run catalogue uploads locally, and keep `.env`, local import data, and the supplier PDFs out of the deployment repository.

Enter `MONGODB_URI`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, and the prototype's HTTPS origin as `NEXT_PUBLIC_SITE_URL` in Render. Add the service's outbound IP ranges to the Atlas project's IP access list. After deployment, verify that `/api/health` returns 200, product pages load, and the enquiry links use the prototype's public origin.

The free service sleeps when idle. Catalogue downloads remain unavailable until approved PDFs are configured in private storage.

## Publishing catalogue downloads

Set `CATALOGUE_DOWNLOAD_DIR` to a private directory accessible to the Next.js server. Place only approved PDFs there, using these filenames:

- `bedside-dressing-tables.pdf`
- `wood-furniture.pdf`
- `office-chairs.pdf`
- `sofas.pdf`

Keep this directory outside `public/`. Each present file enables its download form. The server records the submitted mobile number and catalogue in MongoDB before serving the PDF. Missing files remain marked “PDF coming soon.”

## Importing a supplier catalogue

Run these commands locally from the repository root. Choose new output folders for the review and batch.

```powershell
npm run catalogue -- extract "木器.pdf" data/wood-review
npm run catalogue -- prepare data/wood-review/products.csv data/wood-review/images data/wood-batch
npm run catalogue -- validate data/wood-batch
npm run catalogue -- import data/wood-batch --apply
```

After `extract`, open `review-notes.txt` and use the page references and images to fill in `products.csv` before running `prepare`. The extractor inventories the readable text layer and embedded JPEGs. Scanned labels, photos flattened into page artwork, and ambiguous model-to-photo matches need review. For those catalogues, use approved JPEG crops or original photos with the same CSV workflow.

- Use one row per sellable variant. Repeat the same public `slug`, `name`, and `category` for variants of one product. Give each variant its own stable public `sku` and record the private supplier code separately.
- Use millimetres for dimensions. Enter the exact size or the corresponding minimum/maximum fields. Leave prices and dimensions blank when the supplier hasn’t confirmed them.
- Set `imageFile` to one approved JPEG filename in the image directory, or provide an existing Cloudinary `imageUrl` and optional `imagePublicId`. The supplied filenames from PDF extraction are image candidates and can include backgrounds or repeated shots.
- Use `validate` to check the entire batch without a database or uploads. Only `import ... --apply` uploads photos and writes records. Keep product slugs and SKUs stable to rerun the batch. Existing SKUs cannot be moved to a different product by import.

To publish several reviewed catalogues in a single import, combine their prepared batches first:

```powershell
npm run catalogue -- combine data/full-batch data/wood-batch data/office-batch data/sofa-batch
npm run catalogue -- validate data/full-batch
npm run catalogue -- import data/full-batch --apply
```

Include the complete wood batch once. If it contains the previously imported pilot entries, keep their original slugs and SKUs so the importer updates them.

## Importing real pilot products

Real source files live under `data/`, which is gitignored.

1. Copy the example file:

   ```bash
   copy examples\pilot-products.example.json data\pilot-products.json
   ```

   Replace the example products with the real pilot products (10-20 pieces recommended). Remove watermarks and use cleaned Cloudinary image URLs.

2. Run the import:

   ```bash
   npm run import:pilot
   ```

   To use a different file:

   ```bash
   npm run import:pilot -- data\another-file.json
   ```

The import validates the whole file before writing, then upserts categories by slug, products by slug and variants by SKU. It is safe to re-run after correcting data. Duplicate slugs or SKUs inside one file are rejected.

Import data rules:

- `images[].url` must be an HTTPS `res.cloudinary.com` URL containing `/image/upload/`. MongoDB stores only `{ url, publicId }`.
- `supplierModel` is stored but hidden from the public schema and serializers.
- Dimensions are millimetres. Use exact `{ l, w, h }` values and/or optional `min`/`max` ranges for adjustable products.
- `price` may be `null`; the storefront then shows "Price on request".
- Every product needs a slug and at least one variant with a unique SKU.

## Verifying lead logging

- In Atlas, inspect the `leads` collection newest first.
- Or use the MongoDB shell:

  ```js
  db.leads.find().sort({ createdAt: -1 }).limit(5)
  ```

Lead requests are limited to 6 per minute per IP. If MongoDB is unavailable, the WhatsApp link still opens - logging failures never block the customer.

## API routes

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/api/health` | Returns `200` when Atlas ping succeeds, `503` otherwise. No secrets or stack traces. |
| `POST` | `/api/leads` | Validates `{ productId, sku, page }` with zod, rate limits, stores a lead. Returns generic errors only. |

Public product data is queried directly in server components and mapped through `lib/serialize.js`. `supplierModel` is excluded both at the schema level (`select: false`) and in the serialiser, so it is never returned to customers.

## Images

- MongoDB stores only `{ url, publicId }`.
- `next/image` uses a custom loader (`lib/image-loader.js`) that snaps every request to one of three widths: **300**, **600** or **1200**.
- Every URL is rewritten to include `f_auto,q_auto` to limit Cloudinary transformations and bandwidth.
- The demo seed uses Cloudinary's public demo images; real products must use your own cleaned uploads.

## Hostinger deployment preparation

Hostinger runs this as a Node.js web app. No WebSockets, cron jobs or background workers are used, and catalogue requests are small enough to stay well under the 120-second limit.

> The Hostinger plan has **not** been purchased yet. These are preparation steps only.

1. Push the repository to GitHub (or upload the project without `.env`, `node_modules` or `.next`).
2. In hPanel, open **Websites -> Node.js** (or **Advanced -> Node.js**) and create an app for your domain.
3. Select Node 20+ and set the application root to the project folder.
4. Add every variable from `.env.example` in the Hostinger environment panel. Public variables (`NEXT_PUBLIC_*`) are inlined at build time, so set them **before** building.
5. Set:
   - Install command: `npm install`
   - Build command: `npm run build`
   - Start command: `npm start`
6. In MongoDB Atlas, add a database user and allow Hostinger's outbound IP (or `0.0.0.0/0` while testing) in **Network Access**.
7. Build and start the app from hPanel, then open `/api/health` and confirm it returns `{ "ok": true }`.
8. Run the real pilot import locally against the production `MONGODB_URI` (or from the Hostinger terminal if available):

   ```bash
   npm run import:pilot
   ```

9. Open the domain, confirm a product page renders and that clicking WhatsApp opens `wa.me` with the pre-filled message.

Production notes:

- Set `NEXT_PUBLIC_SITE_URL` to the live HTTPS origin so canonical URLs, JSON-LD, future sitemap entries and WhatsApp messages are correct.
- `NEXT_PUBLIC_*` changes require a rebuild.
- Contact, lead, and catalogue download requests share MongoDB-backed rate limits across processes. The deployment database user needs permission to create and update the `api_rate_limits` collection and create its TTL index. Leave `TRUST_HOSTINGER_REAL_IP=false` until Hostinger confirms that the proxy overwrites `X-Real-IP` and direct origin access is blocked. Site-wide limits apply with either setting.
- ISR is enabled with a 300-second revalidate window on the home and product pages. New catalogue changes appear within five minutes, or immediately after a redeploy.
- Keep `.env`, `data/`, `node_modules/` and `.next/` out of the deployed archive.

## Quality checks

```bash
npm run lint
npm run build
```

## Roadmap

- Phase 2: `/products` grid with pagination, category/material/size/price filters and search
- Phase 3: static pages (about, contact, news, downloads, become-an-agent, factory-show), sitemap, robots
- Phase 4: admin login, product/variant/category CRUD, Cloudinary uploads
- Phase 5: CSV bulk import with preview/error report, leads list with date filter and CSV export
- Final: deployment walkthrough and production checklist
