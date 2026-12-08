/* Maria Pereira portfolio — redesign interactions.
   Vanilla JS only: terminal typing, scroll reveal, active nav,
   theme toggle, mobile menu, and pointer tilt on cards/tiles. */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ── Theme toggle ─────────────────────────────────────────── */
  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      var next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      try {
        localStorage.setItem("mp-theme", next);
      } catch (_) {}
    });
  }

  /* ── Mobile menu ──────────────────────────────────────────── */
  var burger = document.getElementById("nav-burger");
  var navLinks = document.getElementById("nav-links");
  if (burger && navLinks) {
    burger.addEventListener("click", function () {
      var open = navLinks.classList.toggle("is-open");
      burger.setAttribute("aria-expanded", open ? "true" : "false");
      burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        navLinks.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navLinks.classList.contains("is-open")) {
        navLinks.classList.remove("is-open");
        burger.setAttribute("aria-expanded", "false");
        burger.focus();
      }
    });
  }

  /* ── Scroll reveal ────────────────────────────────────────── */
  var revealEls = document.querySelectorAll("[data-reveal]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ── Active nav link while scrolling ──────────────────────── */
  var sections = ["home", "about", "projects", "skills", "certificates", "contact"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  if ("IntersectionObserver" in window && sections.length) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = entry.target.id;
        links.forEach(function (link) {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
        });
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (section) { navObserver.observe(section); });
  }

  /* ── Terminal typing ──────────────────────────────────────── */
  var terminalBody = document.getElementById("terminal-body");
  var TERMINAL_LINES = ["> hello world!", "> welcome to my website"];
  function renderTerminalDone() {
    if (!terminalBody) return;
    terminalBody.innerHTML = "";
    TERMINAL_LINES.forEach(function (line) {
      var p = document.createElement("p");
      p.className = "terminal-line";
      var prompt = document.createElement("span");
      prompt.className = "prompt";
      prompt.textContent = "> ";
      p.appendChild(prompt);
      p.appendChild(document.createTextNode(line.slice(2)));
      terminalBody.appendChild(p);
    });
    var caret = document.createElement("span");
    caret.className = "terminal-caret";
    caret.setAttribute("aria-hidden", "true");
    terminalBody.appendChild(caret);
  }
  function typeTerminal() {
    if (!terminalBody) return;
    if (reduceMotion) {
      renderTerminalDone();
      return;
    }
    terminalBody.innerHTML = "";
    var lineIndex = 0;
    var charIndex = 0;
    var currentLine = null;
    var currentText = null;
    var caret = document.createElement("span");
    caret.className = "terminal-caret";
    caret.setAttribute("aria-hidden", "true");

    function tick() {
      if (lineIndex >= TERMINAL_LINES.length) {
        if (caret.parentNode) caret.parentNode.removeChild(caret);
        renderTerminalDone();
        return;
      }
      var text = TERMINAL_LINES[lineIndex];
      if (charIndex === 0) {
        currentLine = document.createElement("p");
        currentLine.className = "terminal-line";
        var prompt = document.createElement("span");
        prompt.className = "prompt";
        prompt.textContent = "> ";
        currentText = document.createTextNode("");
        currentLine.appendChild(prompt);
        currentLine.appendChild(currentText);
        terminalBody.appendChild(currentLine);
        terminalBody.appendChild(caret);
      }
      charIndex += 1;
      currentText.data = text.slice(2, charIndex);
      if (charIndex < text.length) {
        window.setTimeout(tick, 55 + Math.random() * 60);
      } else {
        lineIndex += 1;
        charIndex = 0;
        window.setTimeout(tick, 420);
      }
    }
    tick();
  }
  if (terminalBody) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var typed = false;
      var termObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !typed) {
            typed = true;
            typeTerminal();
            termObserver.disconnect();
          }
        });
      }, { threshold: 0.4 });
      termObserver.observe(terminalBody);
    } else {
      typeTerminal();
    }
  }

  /* ── Pointer tilt on project cards and skill tiles ────────── */
  if (finePointer && !reduceMotion) {
    var MAX_TILT = 7;
    document.querySelectorAll(".tilt").forEach(function (el) {
      var raf = null;
      el.addEventListener("pointermove", function (event) {
        var rect = el.getBoundingClientRect();
        var px = (event.clientX - rect.left) / rect.width - 0.5;
        var py = (event.clientY - rect.top) / rect.height - 0.5;
        if (raf) window.cancelAnimationFrame(raf);
        raf = window.requestAnimationFrame(function () {
          el.style.transform =
            "perspective(900px) rotateX(" + (-py * MAX_TILT).toFixed(2) + "deg) rotateY(" +
            (px * MAX_TILT).toFixed(2) + "deg) translateZ(6px)";
        });
      });
      el.addEventListener("pointerleave", function () {
        if (raf) window.cancelAnimationFrame(raf);
        el.style.transform = "";
      });
    });
  }

  /* ── Footer year ──────────────────────────────────────────── */
  var yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
