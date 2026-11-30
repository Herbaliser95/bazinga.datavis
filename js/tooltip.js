/* ==========================================================================
   Shared floating tooltip helper.
   Exposes window.createTooltip() returning { show(html), move(), hide() }.
   ========================================================================== */
(function (global) {
  "use strict";

  global.createTooltip = function () {
    var tip = d3.select("body").append("div").attr("class", "tooltip");

    function move() {
      var e = d3.event;
      if (!e) return;
      var w = tip.node().offsetWidth;
      var left = e.pageX + 14;
      var maxRight = window.pageXOffset + document.documentElement.clientWidth - 8;
      if (left + w > maxRight) left = e.pageX - w - 14;
      tip.style("left", left + "px").style("top", (e.pageY - 12) + "px");
    }

    function show(html) {
      tip.html(html).style("opacity", 1);
      move();
    }

    function hide() {
      tip.style("opacity", 0);
    }

    return { show: show, move: move, hide: hide };
  };
})(window);
