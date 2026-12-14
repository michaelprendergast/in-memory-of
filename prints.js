/*
  The print shop's catalog (shop.html / shop.js). Every key in PRINTS is
  the web image of an entry in photos.js -- an artwork's `file`, or one
  frame of a film roll -- so titles, dates and alt text still come from
  photos.js; this file only says which pieces are for sale, and in what
  sizes. Anything not listed here (sculpture, the journal, framed or
  on-easel photos, swatch sheets, portraits of private people...) just
  isn't offered.

  px      pixel size of the full-resolution original the print is made
          from (originals/print-sources.json maps each web image to that
          file -- local only, never committed).
  sizes   which PRINT_SHOP.sizes this piece can be printed at. Generated
          as the sizes where the art, fit inside a 0.5" white border, is
          still at least 200 dpi -- trim the list by hand to hold a size
          back.
  variants  (added once the Shopify store exists) the Shopify variant
          ID for each size, e.g. { "8x10": "gid://shopify/ProductVariant/123" }.
          Checkout stays off until every item in the cart has one.

  Artwork is never cropped: it's centered on the sheet with a white
  border, so any piece fits any standard size.
*/

const PRINT_SHOP = {
  paper: "Archival matte fine art paper",
  sizes: [
    { id: "8x10", w: 8, h: 10 },
    { id: "11x14", w: 11, h: 14 },
    { id: "16x20", w: 16, h: 20 },
  ],
  // White border around the art on every side, in inches.
  border: 0.5,
  // Retail price per size, in US dollars. While any is null the shop
  // hides prices and the cart subtotal.
  prices: { "8x10": null, "11x14": null, "16x20": null },
  featured: [
    "images/art/painting-091.jpg",
    "images/art/painting-107.jpg",
    "images/photography/ilford-fp4-plus-125-2014-12/frame-01.jpg",
  ],
  // Shopify Storefront API (a public, read/checkout-only token -- safe
  // to ship in client code). Checkout is disabled until both are set.
  shopify: { domain: "", storefrontToken: "", apiVersion: "2026-10" },
};

const PRINTS = {
  "images/art/painting-064.jpg": { px: [4992, 6560], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-065.jpg": { px: [4776, 4680], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-066.jpg": { px: [4976, 6392], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-067.jpg": { px: [4248, 6112], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-068.jpg": { px: [5008, 6736], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-069.jpg": { px: [4992, 6976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-070.jpg": { px: [4992, 6832], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-071.jpg": { px: [6976, 5008], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-072.jpg": { px: [3680, 5368], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-073.jpg": { px: [3984, 6304], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-074.jpg": { px: [6976, 5008], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-075.jpg": { px: [2376, 2656], sizes: ["8x10", "11x14"] },
  "images/art/painting-076.jpg": { px: [6976, 4976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-077.jpg": { px: [5000, 6168], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-078.jpg": { px: [5008, 6520], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-079.jpg": { px: [4552, 3976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-080.jpg": { px: [3064, 4256], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-081.jpg": { px: [4472, 5640], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-082.jpg": { px: [4744, 5960], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-083.jpg": { px: [4736, 5936], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-084.jpg": { px: [4304, 5928], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-085.jpg": { px: [4976, 6976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-086.jpg": { px: [5008, 6976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-087.jpg": { px: [3608, 4712], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-088.jpg": { px: [6504, 5008], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-089.jpg": { px: [5008, 6976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-090.jpg": { px: [3144, 4096], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-091.jpg": { px: [4160, 5872], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-093.jpg": { px: [2616, 3488], sizes: ["8x10", "11x14"] },
  "images/art/painting-094.jpg": { px: [4168, 2992], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-095.jpg": { px: [6520, 5008], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-096.jpg": { px: [4712, 6824], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-097.jpg": { px: [6104, 4504], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-098.jpg": { px: [4816, 4760], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-099.jpg": { px: [4872, 4784], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-100.jpg": { px: [6976, 5008], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-101.jpg": { px: [2936, 4128], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-102.jpg": { px: [4688, 4696], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-103.jpg": { px: [4688, 4696], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-104.jpg": { px: [4688, 4688], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-105.jpg": { px: [4768, 4744], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-107.jpg": { px: [6016, 4784], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-108.jpg": { px: [3368, 4568], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-109.jpg": { px: [2656, 2592], sizes: ["8x10", "11x14"] },
  "images/art/painting-110.jpg": { px: [2968, 4168], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-111.jpg": { px: [4848, 4696], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-112.jpg": { px: [3792, 5344], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-113.jpg": { px: [6976, 4976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-114.jpg": { px: [6976, 4976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-115.jpg": { px: [4744, 6552], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-117.jpg": { px: [4768, 4704], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-119.jpg": { px: [2440, 5344], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-120.jpg": { px: [4448, 6112], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-122.jpg": { px: [6536, 4976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-123.jpg": { px: [6976, 4976], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-025.jpg": { px: [3806, 4700], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-027.jpg": { px: [3546, 4456], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-029.jpg": { px: [3606, 4437], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-030.jpg": { px: [3835, 3209], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-032.jpg": { px: [3688, 4630], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-035.jpg": { px: [3762, 4892], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-036.jpg": { px: [3595, 2814], sizes: ["8x10", "11x14"] },
  "images/art/painting-037.jpg": { px: [3461, 4537], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-038.jpg": { px: [3749, 4957], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-040.jpg": { px: [3928, 3873], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-041.jpg": { px: [3870, 4836], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-042.jpg": { px: [3937, 4692], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-043.jpg": { px: [3570, 4854], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-044.jpg": { px: [3738, 4861], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-045.jpg": { px: [3528, 4499], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-047.jpg": { px: [3708, 5010], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-049.jpg": { px: [3675, 4485], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-051.jpg": { px: [3716, 4733], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-052.jpg": { px: [3637, 4597], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-055.jpg": { px: [5547, 3926], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-056.jpg": { px: [4000, 6000], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-058.jpg": { px: [3762, 5181], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-059.jpg": { px: [3821, 5691], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-060.jpg": { px: [3760, 5622], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-061.jpg": { px: [3849, 3844], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-005.jpg": { px: [3731, 5558], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-011.jpg": { px: [5733, 3270], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-012.jpg": { px: [4568, 5531], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-014.jpg": { px: [3851, 5114], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-015.jpg": { px: [3311, 4220], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-017.jpg": { px: [5161, 3402], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-018.jpg": { px: [5517, 3537], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-019.jpg": { px: [5444, 3779], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-020.jpg": { px: [5867, 3685], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-021.jpg": { px: [4406, 5592], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-022.jpg": { px: [4697, 6024], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-024.jpg": { px: [4271, 5461], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-009.jpg": { px: [5372, 3537], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-001.jpg": { px: [5567, 3161], sizes: ["8x10", "11x14", "16x20"] },
  "images/art/painting-124.jpg": { px: [6944, 4976], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-01.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-02.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-03.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-04.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-05.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-06.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-07.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-08.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-09.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-10.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-11.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-12.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-13.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-14.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-15.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-16.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-17.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-18.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-19.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-20.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-21.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-22.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-23.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-03/frame-24.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-01.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-03.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-04.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-05.jpg": { px: [7800, 5232], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-07.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-09.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-12.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-13.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-14.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/ilford-fp4-plus-125-2014-12/frame-16.jpg": { px: [5232, 7800], sizes: ["8x10", "11x14", "16x20"] },
  "images/photography/flat-scanned-instax-polaroid/instax-01.jpg": { px: [2496, 2008], sizes: ["8x10", "11x14"] },
  "images/photography/flat-scanned-instax-polaroid/instax-02.jpg": { px: [1984, 2512], sizes: ["8x10"] },
  "images/photography/flat-scanned-instax-polaroid/instax-03.jpg": { px: [2000, 2488], sizes: ["8x10", "11x14"] },
  "images/photography/flat-scanned-instax-polaroid/instax-04.jpg": { px: [2016, 2512], sizes: ["8x10", "11x14"] },
  "images/photography/flat-scanned-instax-polaroid/instax-05.jpg": { px: [2016, 2512], sizes: ["8x10", "11x14"] },
  "images/photography/flat-scanned-instax-polaroid/instax-06.jpg": { px: [2064, 2488], sizes: ["8x10", "11x14"] },
};
