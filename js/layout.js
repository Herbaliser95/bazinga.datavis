/* ==========================================================================
   Shared layout renderer: floating island header, assignment sidebar and footer.
   Reads window.SITE and <body data-section="..." data-page="...">.
   ========================================================================== */
(function () {
  "use strict";

  var site = window.SITE;
  if (!site) return;

  var body = document.body;
  var section = body.getAttribute("data-section") || "";
  var page = body.getAttribute("data-page") || "";

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* 1. Header (floating island) */
  var headerHost = document.getElementById("site-header");
  if (headerHost) {
    var navLinks = site.nav.map(function (item) {
      var active = item.id === section ? ' aria-current="page"' : "";
      return '<a href="' + esc(item.href) + '"' + active + '>' + esc(item.label) + '</a>';
    }).join("");

    headerHost.innerHTML =
      '<nav class="site-island" aria-label="Primary navigation">' +
        navLinks +
      '</nav>';
  }

  /* 2. Assignments sidebar */
  var sidebarHost = document.getElementById("assignments-sidebar");
  if (sidebarHost && Array.isArray(site.assignments)) {
    var sideLinks = site.assignments.map(function (a) {
      var active = String(a.n) === String(page) ? ' aria-current="page"' : "";
      return (
        '<a href="' + esc(a.href) + '"' + active + '>' +
          '<span class="assignments-sidebar__num">Assignment ' + esc(a.n) + '</span>' +
          '<span class="assignments-sidebar__label">' + esc(a.title) + '</span>' +
        '</a>'
      );
    }).join("");

    sidebarHost.className = "assignments-sidebar";
    sidebarHost.innerHTML =
      '<p class="assignments-sidebar__title">Assignments</p>' +
      '<nav aria-label="Assignments navigation">' +
        sideLinks +
      '</nav>';
  }

  /* 3. Footer */
  var footerHost = document.getElementById("site-footer");
  if (footerHost) {
    var studentItems = (site.students || []).map(function (s) {
      return (
        '<li>' +
          '<strong>' + esc(s.name) + '</strong>' +
          '<span>' + esc(s.id) + '</span>' +
        '</li>'
      );
    }).join("");

    footerHost.innerHTML =
      '<footer class="site-footer">' +
        '<div class="site-footer__inner">' +
          '<p class="site-footer__copy">' + esc(site.copyright) + '</p>' +
          '<ul class="site-footer__students">' + studentItems + '</ul>' +
        '</div>' +
      '</footer>';
  }
})();
