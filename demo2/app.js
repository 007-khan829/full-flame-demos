(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile nav */
  var btn = document.querySelector(".burger-btn");
  var links = document.querySelector(".nav-links");
  if (btn && links) {
    btn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") links.classList.remove("open");
    });
  }

  /* Reveal on scroll */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* Subtle 3D tilt — hover-capable pointers only, max ~4deg */
  var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (canHover && !reduced) {
    document.querySelectorAll(".tilt").forEach(function (card) {
      var raf = null;
      card.addEventListener("mousemove", function (e) {
        var r = card.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          card.style.transform =
            "perspective(900px) rotateY(" + (x * 8).toFixed(2) + "deg) rotateX(" +
            (-y * 8).toFixed(2) + "deg) translateY(-4px)";
        });
      });
      card.addEventListener("mouseleave", function () {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = "";
      });
    });
  }

  /* Menu live search + category chips */
  var search = document.getElementById("menu-search");
  if (search) {
    var items = Array.prototype.slice.call(document.querySelectorAll(".menu-item"));
    var cats = Array.prototype.slice.call(document.querySelectorAll(".menu-cat"));
    var noRes = document.getElementById("no-results");
    var count = document.getElementById("search-count");
    var total = items.length;

    search.addEventListener("input", function () {
      var q = search.value.trim().toLowerCase();
      var shown = 0;
      items.forEach(function (it) {
        var hit = !q || it.getAttribute("data-search").indexOf(q) !== -1;
        it.style.display = hit ? "" : "none";
        if (hit) shown++;
      });
      cats.forEach(function (cat) {
        var any = cat.querySelector('.menu-item:not([style*="display: none"])');
        cat.style.display = any ? "" : "none";
      });
      if (noRes) noRes.style.display = shown === 0 ? "block" : "none";
      if (count) {
        count.textContent = q
          ? shown + " of " + total + " items match \u201C" + search.value.trim() + "\u201D"
          : total + " items \u00B7 20 categories \u00B7 tap Order to send on WhatsApp";
      }
    });

    /* Active chip on scroll */
    var chips = Array.prototype.slice.call(document.querySelectorAll(".chip"));
    if ("IntersectionObserver" in window) {
      var spy = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            chips.forEach(function (c) {
              c.classList.toggle("active", c.getAttribute("href") === "#" + en.target.id);
            });
          }
        });
      }, { rootMargin: "-30% 0px -60% 0px" });
      cats.forEach(function (c) { spy.observe(c); });
    }
  }
})();
