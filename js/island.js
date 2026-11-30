/* ==========================================================================
   Floating island auto-hide on scroll + top hotzone / focus / touch reveal.
   ========================================================================== */
(function () {
  "use strict";

  var header = document.getElementById("site-header");
  if (!header) return;

  var THRESHOLD = 80;
  var hideTimer = null;
  var hotHovered = false;
  var islandHovered = false;
  var lastY = window.scrollY || window.pageYOffset || 0;
  var ticking = false;

  var hotzone = document.createElement("div");
  hotzone.id = "island-hotzone";
  hotzone.setAttribute("aria-hidden", "true");
  document.body.appendChild(hotzone);

  function show() {
    clearTimeout(hideTimer);
    header.classList.remove("is-hidden");
  }

  function hide() {
    clearTimeout(hideTimer);
    if ((window.scrollY || window.pageYOffset || 0) <= THRESHOLD) return;
    if (hotHovered || islandHovered || header.contains(document.activeElement)) return;
    header.classList.add("is-hidden");
  }

  function scheduleHide() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hide, 400);
  }

  function onScroll() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (y <= THRESHOLD) {
      show();
    } else if (y > lastY) {
      hide();
    } else if (y < lastY && "ontouchstart" in window) {
      /* Touch devices without hover: reveal when scrolling up */
      show();
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  hotzone.addEventListener("mouseenter", function () {
    hotHovered = true;
    show();
  });

  hotzone.addEventListener("mouseleave", function () {
    hotHovered = false;
    scheduleHide();
  });

  header.addEventListener("mouseenter", function () {
    islandHovered = true;
    show();
  });

  header.addEventListener("mouseleave", function () {
    islandHovered = false;
    scheduleHide();
  });

  header.addEventListener("focusin", show);
  header.addEventListener("focusout", scheduleHide);

  /* Initial state if page loads already scrolled */
  if (lastY > THRESHOLD) {
    header.classList.add("is-hidden");
  }
})();
