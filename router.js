(function () {
  "use strict";

  // Lightweight PJAX-style navigation: intercepts clicks on internal
  // links between the site's pages, fetches the target HTML,
  // and swaps just the #view region instead of doing a full page load.
  // The header, footer, and the persistent audio player (player.js)
  // all live outside #view, so they're untouched by a route change --
  // that's what lets audio keep playing across pages.
  //
  // This is progressive enhancement on top of pages that already work
  // as plain static HTML: if fetch fails, or a page doesn't have a
  // #view region for some reason, it just falls back to a real
  // navigation rather than breaking.

  const ROUTES = new Set(["", "index.html", "gallery.html", "shop.html", "about.html", "obituary.html"]);

  function pageName(pathname) {
    return pathname.split("/").pop() || "index.html";
  }

  function updateActiveNav(pathname) {
    const page = pageName(pathname);
    document.querySelectorAll(".site-nav a").forEach((a) => {
      if (a.getAttribute("href") === page) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function runPageInit(pathname) {
    const page = pageName(pathname);
    if (page === "gallery.html") {
      if (window.initIndexPage) window.initIndexPage();
    } else if (page === "obituary.html") {
      if (window.initObituaryPage) window.initObituaryPage();
    } else if (page === "shop.html") {
      if (window.initShopPage) window.initShopPage();
    }
    // "", "index.html" (the landing page) and "about.html" are static
    // content -- nothing to initialize.
  }

  // Guards against out-of-order fetches: if two navigations are ever
  // in flight at once (e.g. a fast double-click on two different nav
  // links), only the most recently requested one is allowed to apply
  // when it resolves -- a stale response landing after a newer
  // navigation started is just dropped.
  let navToken = 0;

  // The last address #view was shown at. A #fragment jump within the
  // page also fires popstate (on the jump and on back/forward across
  // it); comparing against this lets those scroll natively instead of
  // re-fetching the page.
  let lastLocation = window.location.href;

  function samePage(a, b) {
    const x = new URL(a);
    const y = new URL(b);
    return x.pathname === y.pathname && x.search === y.search;
  }

  function navigate(href, push) {
    const url = new URL(href, window.location.href);
    const token = ++navToken;
    fetch(url.href, { credentials: "same-origin" })
      .then((res) => {
        if (!res.ok) throw new Error("navigation fetch failed: " + res.status);
        return res.text();
      })
      .then((html) => {
        if (token !== navToken) return;
        const doc = new DOMParser().parseFromString(html, "text/html");
        const newView = doc.getElementById("view");
        const oldView = document.getElementById("view");
        if (!newView || !oldView) {
          window.location.href = url.href;
          return;
        }
        document.title = doc.title;
        oldView.innerHTML = newView.innerHTML;
        updateActiveNav(url.pathname);
        if (push) history.pushState(null, "", url.href);
        lastLocation = url.href;
        window.scrollTo(0, 0);
        runPageInit(url.pathname);
      })
      .catch(() => {
        if (token === navToken) window.location.href = url.href;
      });
  }

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const link = e.target.closest("a");
    if (!link || !link.href) return;
    if (link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch (err) {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (!ROUTES.has(pageName(url.pathname))) return;
    // In-page anchors (e.g. the shop's section links) scroll natively.
    // Pages rewrite their own query string with replaceState, so take
    // the current address as the baseline for the popstate this causes.
    if (url.hash && samePage(url.href, window.location.href)) {
      lastLocation = window.location.href;
      return;
    }
    if (url.href === window.location.href) {
      e.preventDefault();
      return;
    }

    e.preventDefault();
    navigate(url.href, true);
  });

  window.addEventListener("popstate", () => {
    const prev = lastLocation;
    lastLocation = window.location.href;
    if (samePage(prev, window.location.href)) return;
    navigate(window.location.href, false);
  });
})();
