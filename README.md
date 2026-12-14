# in-memory-of

A memorial site for Zakk Ziegler — his artwork, music, and writing,
kept in one place for family and friends. Built as a static site with
no framework and no build step, based on the same codebase as
[mprendergast.github.io](https://github.com/michaelprendergast/michaelprendergast.github.io).

Presentation is deliberately quiet: a single fixed white/greyscale
theme, no theme switcher, no decorative effects — the content is the
point.

## Architecture

`index.html` is the landing page — hero, a short intro, an "explore"
card linking to each section, and a donations note; all static, no
JS-rendered content. `gallery.html` is the actual browsable site: a
static shell (hero, then empty containers for the filter bar, gallery,
and lightbox) that `script.js` fills in at load time from `photos.js`,
a plain array of objects assigned to `window.PHOTOS` — grid tiles, tag
filter chips, the lightbox, and inline audio playback. There's no
templating and no build step — editing `photos.js` and pushing is the
entire publishing workflow.

There used to be two parallel homepage layouts here, inherited from
the personal-site template this was built from: a fixed-background
split view, and a plain grid kept at `classic.html`. Both are gone —
just one hero-led page now, since a filter-driven split view is more
of a curator's tool than an onramp for family visiting the site.
Typography is Playfair Display for headings (the hero name, the
obituary heading) and Inter for everything else,
including body text — deliberately not the Garamond/Plex/Baskerville
mix the personal site uses, so the two don't read as the same site in
different colors. The gallery grid is uniform-tile now too, not the
personal site's asymmetric lg/md/sm masonry — easier to scan at a
glance. All colors and fonts are CSS custom properties at the top of
`styles.css`.

## Structure

```
index.html      the landing page — hero, a short intro, links out to
                each section (Artwork/Photography/Mixed Media/Text/
                Audio/Prints), and a donations note
gallery.html    hero again, then the actual browsable gallery — type
                tabs, filters, search, the tile grid and lightbox
shop.html       the print shop — featured prints, the full catalog,
                a size/quantity dialog and a cart (see "Print shop")
about.html      a short note about the site
obituary.html   the obituary
styles.css      all styling; design tokens (color, type) at the top
photos.js       the content manifest — the only file edited routinely
prints.js       which pieces are for sale and in what sizes, plus the
                shop's settings (prices, featured prints, Shopify)
script.js       renders gallery.html's filter bar + tile grid from
                photos.js (index.html is static, nothing to render)
shop.js         renders shop.html from prints.js + photos.js; the cart
                and the hand-off to Shopify checkout
book.js         the page-turning viewer for "bound object" entries
roll.js         the horizontal filmstrip viewer for "film roll" entries
player.js       the persistent corner audio player
router.js       lightweight client-side navigation between pages
landing.js      index.html only -- click-to-open lightbox for the two
                self-portraits on the landing page
stats.js        the computed count/date-range line in the footer
images/         artwork, organized however makes sense (e.g. images/art/)
audio/          music, e.g. audio/music/
text/           reserved for any text-file assets; written pieces
                themselves live directly in photos.js, not as files here
```

## Adding content

Everything — artwork, music, and writing — is one entry in the
`PHOTOS` array in `photos.js`. Full field reference and copy-paste
examples for each type are in the comment at the top of that file.
Broad strokes:

- **Artwork** (`type: "photo"`), **Sculpture** (`type: "sculpture"`
  — physical/dimensional wall art or sculptural pieces), or
  **Photography** (`type: "photography"`) — same fields across all
  three, just different tabs: resize and compress the image first
  (see below), save it into `images/`, and add an entry pointing at it.
- **Music** (`type: "audio"`): save the file into `audio/music/` and a
  still image (album/single art) into `images/music/`, then add an
  entry pointing at both — the gallery tile shows the `cover` image
  with a play/pause overlay, same size as any other tile; clicking it
  hands the track to the persistent corner player, which is what
  actually plays it and keeps it going across page navigation.
- **Writing** (`type: "text"`): no file needed — the text itself is
  the `body` field, written directly in the manifest.
- **Bound objects** (a sketchbook, a journal — meant to be read as a
  sequence rather than browsed as separate photos): still one `photo`
  entry, plus a `pages` array (cover first). Renders as a single tile
  that opens a page-turning viewer (`book.js`) instead of the usual
  lightbox. See `images/bound-art-journal/` for a worked example, and
  `originals/` below for how its 125 source photos were handled.
- **One piece, multiple photos** (an overall view plus a detail crop):
  one entry, plus an `images` array (see `photos.js`'s field
  reference) — the lightbox gets a small thumbnail row to switch
  between them instead of the extra shot cluttering the grid as its
  own tile.
- **Film rolls** (a scanned roll of 35mm negatives — meant to be
  browsed together, not scattered through the Photography tab as
  separate frames): still one `photography` entry, plus a `frames`
  array (cover first) and optionally `film`/`note`. Renders as a
  single tile with an "N Frames" badge that opens a horizontal
  filmstrip viewer (`roll.js`) instead of the usual lightbox.

`tags` is optional and free-form on every type — every unique tag used
anywhere automatically becomes a filter chip, so tagging consistently
(`"painting"`, not sometimes `"paintings"`) is the only thing that
matters. Commit and push; GitHub Pages rebuilds automatically, usually
within a minute or two.

## Resizing and compressing images — do this before every commit

A modern phone photo can be 8–20 MB; a browser doesn't need that
resolution, and git doesn't handle large binaries gracefully — every
version of every image ever committed stays in the repo's history
forever, even after it's deleted or replaced.

Target: **keep the original resolution where practical, JPEG quality
~85–90, aiming for 1–1.5 MB per image.** The lightbox has a
click-to-zoom view meant to show real detail, so resolution is the
thing to protect — compress toward the size target with quality
first, and only downscale resolution as a last resort.

With ImageMagick installed, this compresses a whole folder of
originals at once without touching resolution:

```bash
mkdir -p resized
for f in originals/*.jpg; do
  magick "$f" -quality 88 -strip "resized/$(basename "$f")"
done
```

`-strip` drops EXIF/location metadata from the copy. Without
ImageMagick, [squoosh.app](https://squoosh.app) does the same thing in
the browser, one image at a time, with a size-vs-quality slider.

For a large batch (a whole photographed journal or sketchbook, say),
the target is lower — closer to 300–600 KB each — since it's many
secondary pages rather than a handful of headline pieces. Keep the raw
originals somewhere under `originals/` (gitignored, never committed)
and only commit the compressed copies into `images/`; that's how
`images/bound-art-journal/` was built from its 125 source photos.

## Publishing on GitHub Pages

Deployed from `main`, root folder, via **Settings → Pages → Build and
deployment → Source → Deploy from a branch**. The repo is public
(required for GitHub Pages on the free plan) and served at the custom
domain **zakkziegler.com**, set via the `CNAME` file in the repo root
plus DNS records at the registrar (Namecheap): four `A` records for
the bare domain pointed at GitHub's IPs, and a `CNAME` record for
`www`. GitHub auto-issues the HTTPS certificate once DNS resolves.

Every update is: resize the image (if adding artwork), add its entry
to `photos.js`, commit, push. Deploys typically land within a minute
or two; a hard refresh clears any stale cached copy of the page.

## Print shop

`shop.html` sells prints made to order by Lumaprints, with Shopify
handling payment. All proceeds go to the fund for Lucien.

- **What's for sale** is `PRINTS` in `prints.js`, keyed by the web
  image of a `photos.js` entry (an artwork's `file`, or one frame of a
  film roll). Remove a key to stop selling a piece; trim its `sizes` to
  hold a size back. The gallery lightbox shows "Buy a print" for any
  piece listed there.
- **Sizes** are capped by the original's resolution: a size is offered
  only if the art, fit inside a 0.5" white border, still prints at 200
  dpi or better. Art is never cropped. `originals/print-sources.json`
  (local only) maps each web image to the full-resolution original the
  print file should be made from.
- **Prices** go in `PRINT_SHOP.prices`; until every size has one, the
  shop shows "Pricing coming soon".
- **Checkout** stays disabled until the Shopify store exists. To turn
  it on: create the products in Shopify (one product per piece, one
  variant per size, priced to match `PRINT_SHOP.prices`), map each
  variant to its Lumaprints product and print file in the Lumaprints
  dashboard, then fill in `PRINT_SHOP.shopify` (store domain plus a
  Storefront API token, which is public by design) and add each
  piece's variant IDs as `variants` in `PRINTS`. The cart then hands
  off to Shopify's checkout via the Storefront API's `cartCreate`.

## What still needs filling in

- `favicon.ico` — the original site's favicon wasn't carried over;
  drop a new one in the repo root and it'll pick up automatically.
- Actual artwork, music, and writing in `photos.js` (see "Adding
  content" above).
- The print shop's prices, the Shopify store, and print-ready files
  (see "Print shop" above).
