/* 3D tilt on cards — inspired by Naresh-Khatri/3d-portfolio.
   Vanilla JS with event delegation, so it also covers cards rendered
   dynamically into the project/experience/blog/music grids. */
(function () {
  "use strict";

  var SELECTOR = ".card, .project-card, .blog-card, .experience-card";
  var MAX_TILT = 7; // degrees

  function motionDisabled() {
    var root = document.documentElement;
    return (
      (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ||
      root.hasAttribute("data-perf-mode") ||
      root.hasAttribute("data-marie-kondo")
    );
  }

  var active = null;

  function reset() {
    if (active) {
      active.style.transform = "";
      active = null;
    }
  }

  document.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" || motionDisabled()) {
      reset();
      return;
    }
    var el = e.target && e.target.closest ? e.target.closest(SELECTOR) : null;
    if (el === active) return;
    reset();
    if (!el) return;
    var rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    var px = (e.clientX - rect.left) / rect.width - 0.5;
    var py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform =
      "perspective(900px) rotateX(" + (-py * MAX_TILT).toFixed(2) + "deg)" +
      " rotateY(" + (px * MAX_TILT).toFixed(2) + "deg) translateY(-4px)";
    active = el;
  });

  document.addEventListener("pointerout", function (e) {
    if (active && (!e.relatedTarget || !active.contains(e.relatedTarget))) reset();
  });

  document.addEventListener("pointercancel", reset);
  document.addEventListener("mouseleave", reset);
})();
