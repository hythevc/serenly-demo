/* Serenly v5 — landing-only interactions. The in-browser app demo lives in
   app.js and is untouched; everything here is scoped to landing chrome:
   mobile nav, how-it-works tabs, the league lens, the Plus billing toggle
   and single-open FAQ behaviour. */
(function () {
  "use strict";

  /* ---------- mobile nav (21st.dev Navbar pattern: menu button + stacked sheet) ---------- */
  var navToggle = document.getElementById("navToggle");
  var mobileNav = document.getElementById("mobileNav");
  if (navToggle && mobileNav) {
    navToggle.addEventListener("click", function () {
      var open = mobileNav.hidden;
      mobileNav.hidden = !open;
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    mobileNav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        mobileNav.hidden = true;
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "Open menu");
      }
    });
  }

  /* ---------- how-it-works tabs (shadcn Tabs behaviour: roving tabindex, arrow keys) ---------- */
  var howTabs = Array.prototype.slice.call(document.querySelectorAll("[data-howtab]"));
  if (howTabs.length) {
    var howPanels = howTabs.map(function (t) {
      return document.getElementById(t.getAttribute("aria-controls"));
    });
    function selectHow(idx, focus) {
      howTabs.forEach(function (t, k) {
        var on = k === idx;
        t.classList.toggle("is-on", on);
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        if (howPanels[k]) howPanels[k].hidden = !on;
      });
      if (focus) howTabs[idx].focus();
    }
    howTabs.forEach(function (t, k) {
      t.addEventListener("click", function () { selectHow(k, false); });
      t.addEventListener("keydown", function (e) {
        var n = null;
        if (e.key === "ArrowRight") n = (k + 1) % howTabs.length;
        if (e.key === "ArrowLeft") n = (k - 1 + howTabs.length) % howTabs.length;
        if (e.key === "Home") n = 0;
        if (e.key === "End") n = howTabs.length - 1;
        if (n !== null) { e.preventDefault(); selectHow(n, true); }
      });
    });
  }

  /* ---------- league lens (Tabs behaviour: same profiles, matching surface first) ---------- */
  var lensTabs = Array.prototype.slice.call(document.querySelectorAll("[data-lens]"));
  var lensList = document.getElementById("lensProfiles");
  var lensStatus = document.getElementById("lensStatus");
  if (lensTabs.length && lensList && lensStatus) {
    var profiles = Array.prototype.slice.call(lensList.children);
    lensTabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        lensTabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle("is-on", on);
          t.setAttribute("aria-selected", String(on));
        });
        var lens = tab.getAttribute("data-lens");
        function inLens(card) {
          return lens === "All" || (card.getAttribute("data-leagues") || "").split(" ").indexOf(lens) !== -1;
        }
        profiles.forEach(function (card) {
          card.classList.toggle("is-lens-hit", lens !== "All" && inLens(card));
          card.classList.toggle("is-lens-miss", lens !== "All" && !inLens(card));
        });
        /* Stable partition: every profile in the league moves to the front in
           its original relative order; everyone else follows, nobody hidden. */
        var hits = profiles.filter(inLens);
        var misses = profiles.filter(function (c) { return !inLens(c); });
        hits.concat(misses).forEach(function (card) { lensList.appendChild(card); });
        if (lens === "All") {
          lensStatus.textContent = "No lens applied. All three sample profiles, in the order the daily batch served them.";
        } else {
          var names = hits.map(function (c) { return c.querySelector("h3").textContent.split(",")[0]; });
          var joined = names.length > 1
            ? names.slice(0, -1).join(", ") + " and " + names[names.length - 1]
            : names.join("");
          lensStatus.textContent = lens + " lens: " + joined + (names.length === 1 ? " surfaces" : " surface") + " first. Everyone else stays in your pool, because a league is a lens, not a wall.";
        }
      });
    });
  }

  /* ---------- Serenly Plus billing toggle (prices verbatim from v4) ---------- */
  var billingOpts = Array.prototype.slice.call(document.querySelectorAll("[data-billing]"));
  var plusPrice = document.getElementById("plusPrice");
  var plusBilled = document.getElementById("plusBilled");
  var plusCta = document.getElementById("plusCta");
  var plusBadge = document.getElementById("plusBadge");
  if (billingOpts.length && plusPrice && plusBilled && plusCta) {
    var PLANS = {
      monthly: { price: "£39", billed: "Billed monthly. Cancel anytime.", cta: "Continue in the demo: £39 a month", badge: null },
      annual: { price: "£24", billed: "£288 a year, charged once.", cta: "Continue in the demo: £288 a year", badge: "Best value · Save 38%" }
    };
    billingOpts.forEach(function (opt) {
      opt.addEventListener("click", function () {
        billingOpts.forEach(function (o) {
          var on = o === opt;
          o.classList.toggle("is-on", on);
          o.setAttribute("aria-checked", String(on));
        });
        var plan = PLANS[opt.getAttribute("data-billing")];
        plusPrice.textContent = plan.price;
        plusBilled.textContent = plan.billed;
        plusCta.textContent = plan.cta;
        if (plusBadge) { plusBadge.hidden = !plan.badge; if (plan.badge) plusBadge.textContent = plan.badge; }
      });
    });
  }

  /* ---------- FAQ: single-open accordion (shadcn Accordion, type=single collapsible) ---------- */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
  faqItems.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (item.open) faqItems.forEach(function (o) { if (o !== item) o.open = false; });
    });
  });
  if (faqItems.length) faqItems[0].open = true;
})();
