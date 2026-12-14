(function () {
  "use strict";

  // The print shop on shop.html: featured prints, the full catalog, a
  // product dialog (size/quantity) and a cart. The catalog is PRINTS
  // (prints.js) joined against PHOTOS (photos.js) for titles and alt
  // text. The cart lives in localStorage so it survives navigation and
  // return visits. Checkout hands the cart to Shopify's Storefront API
  // (cartCreate -> checkoutUrl); Lumaprints' Shopify integration
  // fulfills from there. Until PRINT_SHOP.shopify is filled in and each
  // print has variant IDs, checkout just stays disabled.
  //
  // Loaded on every page (like the other scripts, so router.js's PJAX
  // swaps can land on shop.html from anywhere) -- outside the shop it
  // only keeps the cart count on the nav's "Prints" link current.

  const CART_KEY = "zz-print-cart";
  const MAX_QTY = 10;
  const hasData = typeof PRINTS !== "undefined" && typeof PRINT_SHOP !== "undefined";

  function sizeSpec(id) {
    return PRINT_SHOP.sizes.find((s) => s.id === id);
  }

  function isLandscape(print) {
    return print.px[0] > print.px[1];
  }

  // Sheet dimensions oriented to match the artwork, e.g. 10 x 8 for a
  // landscape piece printed on an 8 x 10 sheet.
  function sheetDims(print, id) {
    const s = sizeSpec(id);
    return isLandscape(print) ? [s.h, s.w] : [s.w, s.h];
  }

  function sizeLabel(print, id) {
    const [w, h] = sheetDims(print, id);
    return w + " × " + h + " in";
  }

  function pricesSet() {
    return PRINT_SHOP.sizes.every((s) => typeof PRINT_SHOP.prices[s.id] === "number");
  }

  function money(n) {
    return "$" + n.toFixed(2);
  }

  function clampQty(n) {
    n = parseInt(n, 10);
    return Math.min(MAX_QTY, Math.max(1, isNaN(n) ? 1 : n));
  }

  /* ---------------- Cart storage ---------------- */

  function loadCart() {
    if (!hasData) return [];
    let lines;
    try {
      lines = JSON.parse(localStorage.getItem(CART_KEY));
    } catch (e) {
      lines = null;
    }
    if (!Array.isArray(lines)) return [];
    // Drops anything that's since been taken out of the catalog, or out
    // of that size, rather than letting it reach checkout.
    return lines
      .filter((l) => l && PRINTS[l.key] && PRINTS[l.key].sizes.includes(l.size))
      .map((l) => ({ key: l.key, size: l.size, qty: clampQty(l.qty) }));
  }

  function saveCart(lines) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch (e) {
      // Private browsing etc. -- the cart still works for this page view.
    }
    updateNavCount(lines);
  }

  function cartCount(lines) {
    return lines.reduce((n, l) => n + l.qty, 0);
  }

  function updateNavCount(lines) {
    const link = document.querySelector('.site-nav a[href="shop.html"]');
    if (!link) return;
    const n = cartCount(lines || loadCart());
    let badge = link.querySelector(".nav-count");
    if (!n) {
      if (badge) badge.remove();
      return;
    }
    if (!badge) {
      badge = document.createElement("span");
      badge.className = "nav-count";
      link.appendChild(badge);
    }
    badge.innerHTML = n + '<span class="visually-hidden"> in cart</span>';
  }

  /* ---------------- Shopify ---------------- */

  const CART_CREATE =
    "mutation cartCreate($input: CartInput!) {" +
    " cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }";

  function checkoutState(lines) {
    const cfg = PRINT_SHOP.shopify || {};
    if (!lines.length) return { ok: false, msg: "" };
    if (!cfg.domain || !cfg.storefrontToken) {
      return { ok: false, msg: "Checkout isn’t open yet — your cart is saved on this device until it is." };
    }
    const missing = lines.some((l) => !(PRINTS[l.key].variants && PRINTS[l.key].variants[l.size]));
    if (missing) return { ok: false, msg: "Some prints in your cart can’t be ordered online yet." };
    return { ok: true, msg: "" };
  }

  function createShopifyCheckout(lines) {
    const cfg = PRINT_SHOP.shopify;
    return fetch("https://" + cfg.domain + "/api/" + cfg.apiVersion + "/graphql.json", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Shopify-Storefront-Access-Token": cfg.storefrontToken,
      },
      body: JSON.stringify({
        query: CART_CREATE,
        variables: {
          input: {
            lines: lines.map((l) => ({ merchandiseId: PRINTS[l.key].variants[l.size], quantity: l.qty })),
            buyerIdentity: { countryCode: "US" },
          },
        },
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then((json) => {
        const result = json.data && json.data.cartCreate;
        const url = result && result.cart && result.cart.checkoutUrl;
        if (!url) {
          const errs = result && result.userErrors ? result.userErrors.map((e) => e.message) : [];
          throw new Error(errs.join("; ") || "no checkout URL");
        }
        return url;
      });
  }

  /* ---------------- Catalog ---------------- */

  function buildCatalog() {
    const items = [];
    (typeof PHOTOS !== "undefined" ? PHOTOS : []).forEach((entry) => {
      if (entry.hidden) return;
      if (Array.isArray(entry.frames)) {
        entry.frames.forEach((f, i) => {
          const print = PRINTS[f.file];
          if (!print) return;
          items.push({
            key: f.file,
            kind: "photo",
            print: print,
            // Same frame numbering the roll viewer shows ("Frame 3 of 24").
            title: (entry.title || entry.film || "Untitled roll") + ", frame " + (i + 1),
            meta: [entry.date, entry.title ? entry.film : null].filter(Boolean).join(" · "),
            alt: f.alt || entry.alt || "",
          });
        });
      } else if (PRINTS[entry.file]) {
        items.push({
          key: entry.file,
          kind: "art",
          print: PRINTS[entry.file],
          title: entry.title || "Untitled",
          meta: entry.date || "",
          alt: entry.alt || "",
        });
      }
    });
    return items;
  }

  /* ---------------- Page ---------------- */

  function initShopPage() {
    const root = document.getElementById("shop");
    if (!root || !hasData) return;

    const catalog = buildCatalog();
    const byKey = new Map(catalog.map((it) => [it.key, it]));
    let cart = loadCart();

    const $ = (id) => document.getElementById(id);
    const printDialog = $("print-dialog");
    const sheet = $("print-sheet");
    const printImage = $("print-image");
    const previewNote = $("print-preview-note");
    const printTitle = $("print-title");
    const printMeta = $("print-meta");
    const sizeList = $("print-size-list");
    const paper = $("print-paper");
    const qtyInput = $("print-qty");
    const price = $("print-price");
    const printStatus = $("print-status");
    const form = $("print-form");
    const cartDialog = $("cart-dialog");
    const cartLines = $("cart-lines");
    const cartEmpty = $("cart-empty");
    const subtotal = $("cart-subtotal");
    const checkoutBtn = $("cart-checkout");
    const cartStatus = $("cart-status");
    const cartBtnCount = $("shop-cart-count");

    let current = null;
    let currentSize = null;

    /* ---- Grids ---- */

    function tileMeta(item) {
      const sizes = item.print.sizes;
      if (pricesSet()) {
        return "From " + money(Math.min.apply(null, sizes.map((id) => PRINT_SHOP.prices[id])));
      }
      const largest = sizeLabel(item.print, sizes[sizes.length - 1]);
      return sizes.length > 1 ? "Up to " + largest : largest;
    }

    function tile(item, eager) {
      const figure = document.createElement("figure");
      figure.className = "tile";
      const button = document.createElement("button");
      button.type = "button";
      button.className = "tile-button";
      button.setAttribute("aria-label", "Print options for " + item.title);
      const img = document.createElement("img");
      img.src = item.key;
      img.alt = item.alt;
      img.loading = eager ? "eager" : "lazy";
      button.appendChild(img);
      button.addEventListener("click", () => openPrint(item));
      figure.appendChild(button);

      const caption = document.createElement("figcaption");
      const title = document.createElement("span");
      title.className = "tile-title";
      title.textContent = item.title;
      const meta = document.createElement("span");
      meta.className = "tile-meta";
      meta.textContent = tileMeta(item);
      caption.append(title, meta);
      figure.appendChild(caption);
      return figure;
    }

    function renderGrid(el, items, eager) {
      const frag = document.createDocumentFragment();
      items.forEach((it) => frag.appendChild(tile(it, eager)));
      el.innerHTML = "";
      el.appendChild(frag);
    }

    const featured = PRINT_SHOP.featured.map((k) => byKey.get(k)).filter(Boolean);
    const art = catalog.filter((it) => it.kind === "art");
    const photos = catalog.filter((it) => it.kind === "photo");
    renderGrid($("shop-featured"), featured, true);
    renderGrid($("shop-art"), art, false);
    renderGrid($("shop-photos"), photos, false);
    $("shop-art-count").textContent = art.length;
    $("shop-photo-count").textContent = photos.length;
    $("shop-featured-section").hidden = featured.length === 0;

    /* ---- Product dialog ---- */

    function syncUrl(key) {
      const qs = key ? "?print=" + encodeURIComponent(key) : "";
      history.replaceState(null, "", window.location.pathname + qs);
    }

    function openPrint(item, preferredSize) {
      current = item;
      printTitle.textContent = item.title;
      printMeta.textContent = item.meta;
      printMeta.hidden = !item.meta;
      printImage.src = item.key;
      printImage.alt = item.alt;
      paper.textContent =
        PRINT_SHOP.paper +
        ". The artwork is never cropped — it’s centered on the sheet with a white border.";
      qtyInput.value = 1;
      printStatus.textContent = "";
      renderSizes(item, preferredSize);
      if (!printDialog.open) printDialog.showModal();
      syncUrl(item.key);
    }

    function renderSizes(item, preferred) {
      const avail = item.print.sizes;
      const chosen = avail.includes(preferred) ? preferred : avail[0];
      sizeList.innerHTML = "";
      PRINT_SHOP.sizes.forEach((s) => {
        const ok = avail.includes(s.id);
        const label = document.createElement("label");
        label.className = "size-option" + (ok ? "" : " is-unavailable");
        const input = document.createElement("input");
        input.type = "radio";
        input.name = "print-size";
        input.value = s.id;
        input.disabled = !ok;
        input.checked = s.id === chosen;
        input.addEventListener("change", () => selectSize(s.id));
        const text = document.createElement("span");
        text.className = "size-option-label";
        text.textContent = sizeLabel(item.print, s.id);
        const note = document.createElement("span");
        note.className = "size-option-note";
        note.textContent = ok ? (pricesSet() ? money(PRINT_SHOP.prices[s.id]) : "") : "Original too small";
        label.append(input, text, note);
        sizeList.appendChild(label);
      });
      selectSize(chosen);
    }

    // Lays the art out on a to-scale sheet with its white border, so the
    // preview shows exactly how the uncropped piece sits on the paper.
    function selectSize(id) {
      currentSize = id;
      const [w, h] = sheetDims(current.print, id);
      sheet.style.setProperty("--sheet-ratio", w / h);
      sheet.style.setProperty("--inset-x", (PRINT_SHOP.border / w) * 100 + "%");
      sheet.style.setProperty("--inset-y", (PRINT_SHOP.border / h) * 100 + "%");
      previewNote.textContent = "Preview · " + sizeLabel(current.print, id);
      updatePrice();
    }

    function updatePrice() {
      if (!pricesSet()) {
        price.textContent = "Pricing coming soon";
        price.classList.add("is-pending");
        return;
      }
      price.classList.remove("is-pending");
      price.textContent = money(PRINT_SHOP.prices[currentSize] * clampQty(qtyInput.value));
    }

    form.querySelectorAll("[data-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        qtyInput.value = clampQty(Number(qtyInput.value) + Number(btn.dataset.qty));
        updatePrice();
      });
    });
    qtyInput.addEventListener("change", () => {
      qtyInput.value = clampQty(qtyInput.value);
      updatePrice();
    });
    qtyInput.addEventListener("input", updatePrice);

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const qty = clampQty(qtyInput.value);
      const existing = cart.find((l) => l.key === current.key && l.size === currentSize);
      if (existing) existing.qty = clampQty(existing.qty + qty);
      else cart.push({ key: current.key, size: currentSize, qty: qty });
      saveCart(cart);
      renderCart();

      const view = document.createElement("button");
      view.type = "button";
      view.textContent = "View cart";
      view.addEventListener("click", openCart);
      printStatus.textContent = "Added to cart. ";
      printStatus.appendChild(view);
    });

    $("print-dialog-close").addEventListener("click", () => printDialog.close());
    printDialog.addEventListener("close", () => syncUrl(null));

    /* ---- Cart ---- */

    function lineButton(text, label, onClick) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "qty-btn";
      b.textContent = text;
      b.setAttribute("aria-label", label);
      b.addEventListener("click", onClick);
      return b;
    }

    function renderCart() {
      cartLines.innerHTML = "";
      cartEmpty.hidden = cart.length > 0;
      cart.forEach((line, idx) => {
        const item = byKey.get(line.key);
        if (!item) return;
        const li = document.createElement("li");
        li.className = "cart-line";

        const thumb = document.createElement("img");
        thumb.className = "cart-line-thumb";
        thumb.src = item.key;
        thumb.alt = "";
        thumb.loading = "lazy";

        const info = document.createElement("div");
        info.className = "cart-line-info";
        const title = document.createElement("p");
        title.className = "cart-line-title";
        title.textContent = item.title;
        const size = document.createElement("p");
        size.className = "cart-line-size";
        size.textContent =
          sizeLabel(item.print, line.size) +
          (pricesSet() ? " · " + money(PRINT_SHOP.prices[line.size] * line.qty) : "");

        const actions = document.createElement("div");
        actions.className = "cart-line-actions";
        const qty = document.createElement("div");
        qty.className = "qty";
        const count = document.createElement("span");
        count.className = "qty-value";
        count.textContent = line.qty;
        qty.append(
          lineButton("−", "Decrease quantity of " + item.title, () => changeQty(idx, -1)),
          count,
          lineButton("+", "Increase quantity of " + item.title, () => changeQty(idx, 1))
        );
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "cart-line-remove";
        remove.textContent = "Remove";
        remove.setAttribute("aria-label", "Remove " + item.title + " from cart");
        remove.addEventListener("click", () => removeLine(idx));
        actions.append(qty, remove);

        info.append(title, size, actions);
        li.append(thumb, info);
        cartLines.appendChild(li);
      });

      const n = cartCount(cart);
      cartBtnCount.textContent = n;
      cartBtnCount.classList.toggle("is-empty", n === 0);

      if (pricesSet() && cart.length) {
        const total = cart.reduce((sum, l) => sum + PRINT_SHOP.prices[l.size] * l.qty, 0);
        subtotal.innerHTML = "<span>Subtotal</span><span>" + money(total) + "</span>";
        subtotal.hidden = false;
      } else {
        subtotal.hidden = true;
      }

      const state = checkoutState(cart);
      checkoutBtn.disabled = !state.ok;
      cartStatus.textContent = state.msg;
    }

    function changeQty(idx, delta) {
      const line = cart[idx];
      const next = line.qty + delta;
      if (next < 1) return removeLine(idx);
      line.qty = clampQty(next);
      saveCart(cart);
      renderCart();
    }

    function removeLine(idx) {
      cart.splice(idx, 1);
      saveCart(cart);
      renderCart();
    }

    function openCart() {
      if (printDialog.open) printDialog.close();
      renderCart();
      cartDialog.showModal();
    }

    checkoutBtn.addEventListener("click", () => {
      if (!checkoutState(cart).ok) return;
      checkoutBtn.disabled = true;
      cartStatus.textContent = "Opening checkout…";
      createShopifyCheckout(cart)
        .then((url) => {
          window.location.href = url;
        })
        .catch(() => {
          cartStatus.textContent = "Checkout couldn’t be opened. Please try again in a moment.";
          checkoutBtn.disabled = false;
        });
    });

    $("shop-cart-btn").addEventListener("click", openCart);
    $("cart-dialog-close").addEventListener("click", () => cartDialog.close());

    // A click on the dimmed backdrop (outside the dialog's content box)
    // closes it; the inner wrapper fills the box, so clicks on content
    // never target the <dialog> itself.
    [printDialog, cartDialog].forEach((d) => {
      d.addEventListener("click", (e) => {
        if (e.target === d) d.close();
      });
    });

    renderCart();

    // Deep link from the gallery's "Buy a print" button: ?print=<image>.
    const params = new URLSearchParams(window.location.search);
    const linked = byKey.get(params.get("print"));
    if (linked) openPrint(linked, params.get("size"));
  }

  window.initShopPage = initShopPage;
  updateNavCount();
  if (document.getElementById("shop")) initShopPage();
})();
