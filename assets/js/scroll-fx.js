/* scroll-fx.js — scroll-driven presentation layer:
   - reading progress bar at the top of the content area
   - hero fades/parallaxes away as you scroll into the sections
   - [data-parallax] elements drift at their own rate (depth layers)
   - 3D wireframe backdrop reacts to scroll position
   Disabled under prefers-reduced-motion / perf / Marie Kondo modes. */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var perf = root.hasAttribute("data-perf-mode") || root.hasAttribute("data-marie-kondo");
  if (reduce || perf) return;

  var content = document.querySelector(".content");
  var hero = document.getElementById("pixel-hero");
  var progress = document.getElementById("scroll-progress");
  var parallaxEls = Array.prototype.slice.call(document.querySelectorAll("[data-parallax]"));
  var hero3d = document.getElementById("hero-3d");

  var scrollTarget = content || window;
  var ticking = false;

  function viewportH() { return window.innerHeight || 1; }

  function update() {
    ticking = false;
    var y, max;
    if (content) {
      y = content.scrollTop;
      max = Math.max(1, content.scrollHeight - content.clientHeight);
    } else {
      y = window.scrollY || 0;
      max = Math.max(1, document.documentElement.scrollHeight - viewportH());
    }

    if (progress) progress.style.transform = "scaleX(" + Math.min(1, y / max).toFixed(4) + ")";

    if (hero) {
      var r = hero.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, 1 - r.top / viewportH()));
      hero.style.opacity = String(1 - p * 0.85);
      hero.style.transform = "translateY(" + (-p * 60).toFixed(1) + "px)";
    }

    if (hero3d && hero3d.style.display !== "none") {
      var hr = hero3d.getBoundingClientRect();
      if (hr.bottom > 0 && hr.top < viewportH()) {
        hero3d.style.transform = "translateY(" + ((hr.top + hr.height / 2 - viewportH() / 2) * -0.08).toFixed(1) + "px)";
      }
    }

    for (var i = 0; i < parallaxEls.length; i++) {
      var el = parallaxEls[i];
      var r = el.getBoundingClientRect();
      if (r.bottom < -80 || r.top > viewportH() + 80) continue;
      var speed = parseFloat(el.getAttribute("data-parallax")) || 0.12;
      var offset = (r.top + r.height / 2 - viewportH() / 2) * speed;
      el.style.transform = "translateY(" + offset.toFixed(1) + "px)";
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  }

  scrollTarget.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  update();
})();
