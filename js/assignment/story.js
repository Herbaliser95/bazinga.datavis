/* ==========================================================================
   Story navigation: chapter square dots, active tracking and screenenter event.
   ========================================================================== */
(function () {
  "use strict";

  var sections = Array.prototype.slice.call(document.querySelectorAll("section[data-chapter]"));
  if (!sections.length) return;

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Build left chapter navigation */
  var nav = document.createElement("nav");
  nav.className = "story-nav";
  nav.setAttribute("aria-label", "Chapters");

  var links = sections.map(function (sec) {
    var id = sec.id;
    var ch = sec.getAttribute("data-chapter");
    var title = sec.getAttribute("data-chapter-title") || "";
    var label = (ch && ch !== "0") ? (ch + " · " + title) : title;

    var a = document.createElement("a");
    a.href = "#" + id;
    a.setAttribute("aria-label", label);

    var tip = document.createElement("span");
    tip.className = "story-nav__tip";
    tip.textContent = label;
    a.appendChild(tip);

    a.addEventListener("click", function (e) {
      if (reduced) return;
      var target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", "#" + id);
      }
    });

    nav.appendChild(a);
    return { sec: sec, link: a };
  });

  document.body.appendChild(nav);

  var enteredCharts = {};

  function activate(sec) {
    links.forEach(function (item) {
      if (item.sec === sec) {
        item.link.setAttribute("aria-current", "true");
      } else {
        item.link.removeAttribute("aria-current");
      }
    });
  }

  function reveal(sec) {
    sec.classList.add("is-visible");
    var chart = sec.getAttribute("data-chart");
    if (chart && !enteredCharts[chart]) {
      enteredCharts[chart] = true;
      window.dispatchEvent(new CustomEvent("screenenter", { detail: { chart: chart } }));
    }
  }

  if (reduced || !("IntersectionObserver" in window)) {
    sections.forEach(reveal);
    activate(sections[0]);
    return;
  }

  /* Make first section visible immediately */
  reveal(sections[0]);
  activate(sections[0]);

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      /* tall sections (mobile) never reach 60%: also accept half a viewport */
      if (entry.isIntersecting && (entry.intersectionRatio >= 0.6 ||
          entry.intersectionRect.height >= window.innerHeight * 0.5)) {
        reveal(entry.target);
        activate(entry.target);
      }
    });
  }, { threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6] });

  sections.forEach(function (sec) { observer.observe(sec); });
})();
