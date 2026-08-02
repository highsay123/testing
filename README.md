# Neyvra — Shopify Theme

A native Online Store 2.0 Shopify theme built from the `Toestead` design handoff
(`design_handoff_neyvra_shopify`), recreating all 5 pages pixel-for-pixel:
Home, Shop/Product, Contact, Shipping Policy, Refund Policy.

Built from scratch (Liquid, JSON templates, sections, blocks) rather than a
static copy of the HTML prototypes — cart is Shopify's real AJAX cart, the
purchase-option cards are real product variants, forms post to Shopify's
native contact/newsletter endpoints, and everything is editable in the
theme editor.

## Install it on your store (1vefbt-tk.myshopify.com)

**Option A — Shopify CLI (recommended)**
```
npm install -g @shopify/cli
shopify theme push --store=1vefbt-tk.myshopify.com
```
Run that from this folder. It'll ask you to log in, then upload the theme
as a new unpublished theme you can preview before publishing.

**Option B — Upload a zip**
1. Zip the contents of this folder (the `assets/`, `config/`, `layout/`,
   `locales/`, `sections/`, `snippets/`, `templates/` folders — not this
   README).
2. In Shopify admin: **Online Store → Themes → Add theme → Upload zip file**.

## After installing, a few one-time setup steps in Shopify admin

1. **Create the product.** Add a product named "Neyvra Adjustable Comfort
   Kit" with one option (e.g. "Plan") and two variants: **Buy 1 Kit** (£35)
   and **Buy 2 Kits** (£60, with £70 set as the *compare-at* price so it
   shows struck through automatically). Upload `assets/gallery-1.png`
   through `gallery-5.png` as that product's images — the gallery, swipe,
   and thumbnails all read from the product's real images.
2. **Set the homepage/product template.** In the theme editor, set your
   store's home page to use the "Home" (`index`) template, and assign this
   product the default `product` template — both are already wired up
   with the right sections.
3. **Create the Contact, Shipping Policy and Refund Policy pages.** Online
   Store → Pages → Add page, then in the page's **Template** dropdown on
   the right, pick:
   - "Contact" → template `page.contact`
   - "Shipping Policy" → template `page.shipping-policy`
   - "Refund Policy" → template `page.refund-policy`
   (Handles don't matter, the template assignment is what matters — the
   exact copy from the design handoff is already pre-filled as editable
   blocks in the theme editor.)
4. **Set up navigation.** Online Store → Navigation → Main menu: add
   Home / Shop (linking to the product) / Contact Us. The header's menu
   drawer reads this automatically; it falls back to sensible defaults if
   left empty.
5. **Set your policies (optional but recommended).** Settings → Policies →
   fill in Refund policy / Shipping policy / Terms of service / Privacy
   policy. The footer links to these automatically when set, and falls
   back to the pages from step 3 otherwise.
6. **Enable payment icons.** Settings → Payments — whichever methods you
   enable show up automatically as icons in the footer (replacing the
   placeholder VISA/MC/etc. chips from the original design comp).

## What's editable in the theme editor

Everything content-wise is a section setting or block: announcement bar
text, hero slides (image + kicker + title + button), product subhead/body/
kit-contents copy, purchase-option notes, all 6 FAQ accordion items, the 3
feature rows + guarantee callout (heading/copy/image per row), newsletter
copy, footer About/Contact blurbs, and every policy page's sections.

## Notes on fidelity vs. the design handoff

- Colors, spacing, radii, and the Poppins typeface are pulled 1:1 from the
  handoff's design tokens (see Theme settings → Colors).
- Interactions were rebuilt to match exactly: infinite-loop autoplay hero
  carousel, swipe/drag product gallery with auto-scrolling thumbnails,
  sticky gallery + collapsing/hiding header on the product page, sliding
  menu/cart drawers, free-shipping progress bar, accordion FAQs.
- The cart drawer is server-rendered from Shopify's real `cart` object
  (via the Section Rendering API) instead of the prototype's localStorage
  cart, so totals, free-shipping progress, and line items are always
  accurate — no client-side money math.
- Payment badges use `shop.enabled_payment_types` (real SVG icons) instead
  of the hardcoded placeholder text chips in the original comp.
- Icons (cart, hamburger, chevrons, truck, check, mail, clock) were
  recreated as inline SVGs (`snippets/icon.liquid`) instead of emoji, per
  the handoff's own recommendation for production quality.
