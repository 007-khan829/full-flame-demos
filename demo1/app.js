// FULL FLAME — Demo 1: mobile nav, menu search + category chips, gentle reveal
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Mobile hamburger
  var burger = document.querySelector(".burger");
  var nav = document.querySelector(".main-nav");
  if (burger && nav) {
    burger.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
  }

  // Reveal on scroll (skipped for reduced motion / no IO)
  var revealEls = document.querySelectorAll(".reveal");
  if (reduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  // Menu search filter
  var search = document.getElementById("menu-search");
  if (search) {
    var sections = Array.prototype.slice.call(document.querySelectorAll(".menu-section"));
    var noResults = document.getElementById("no-results");
    var countEl = document.getElementById("result-count");
    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase();
      var visible = 0;
      sections.forEach(function (sec) {
        var secVisible = 0;
        sec.querySelectorAll(".item-card").forEach(function (card) {
          var match = !q || card.dataset.search.indexOf(q) !== -1;
          card.classList.toggle("hidden", !match);
          if (match) secVisible++;
        });
        sec.classList.toggle("hidden", secVisible === 0);
        visible += secVisible;
      });
      noResults.classList.toggle("show", visible === 0);
      if (countEl) {
        countEl.textContent = q
          ? visible + (visible === 1 ? " item found" : " items found")
          : "";
      }
    });
  }

  // Active category chip while scrolling the menu
  var chips = document.querySelectorAll(".chip");
  if (chips.length && "IntersectionObserver" in window) {
    var chipFor = {};
    chips.forEach(function (chip) { chipFor[chip.getAttribute("href").slice(1)] = chip; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          chips.forEach(function (c) { c.classList.remove("active"); });
          var chip = chipFor[en.target.id];
          if (chip) {
            chip.classList.add("active");
            chip.scrollIntoView({ block: "nearest", inline: "center", behavior: reduced ? "auto" : "smooth" });
          }
        }
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    document.querySelectorAll(".menu-section").forEach(function (s) { spy.observe(s); });
  }
})();
