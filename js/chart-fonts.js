/* ==========================================================================
   Chart fonts: keeps SVG text at a consistent rendered size across stages.
   ========================================================================== */
(function () {
  "use strict";

  function sync(svg) {
    var vb = svg.viewBox && svg.viewBox.baseVal;
    var w = svg.getBoundingClientRect().width;
    if (!vb || !vb.width || !w) return;
    var k = (w / vb.width).toFixed(4);
    if (svg.style.getPropertyValue("--k") !== k) svg.style.setProperty("--k", k);
  }

  Array.prototype.forEach.call(document.querySelectorAll(".chart-stage svg"), function (svg) {
    sync(svg);
    if (window.ResizeObserver) new ResizeObserver(function () { sync(svg); }).observe(svg);
    new MutationObserver(function () { sync(svg); })
      .observe(svg, { attributes: true, attributeFilter: ["viewBox"] });
  });

  window.addEventListener("resize", function () {
    Array.prototype.forEach.call(document.querySelectorAll(".chart-stage svg"), sync);
  });
})();
