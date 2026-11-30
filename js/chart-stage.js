/* ==========================================================================
   Shared 4:3 chart stage constants and screen-enter animation hook.
   Exposes window.ChartStage.
   ========================================================================== */
(function (global) {
  "use strict";

  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var noObserver = !("IntersectionObserver" in window);

  var entered = {};
  var listeners = {};

  function trigger(name) {
    if (!name || entered[name]) return;
    entered[name] = true;
    var fns = listeners[name] || [];
    listeners[name] = [];
    fns.forEach(function (fn) { fn(); });
  }

  window.addEventListener("screenenter", function (e) {
    if (e && e.detail && e.detail.chart) trigger(e.detail.chart);
  });

  global.ChartStage = {
    w: 640,
    h: 480,
    margin: { top: 10, right: 44, bottom: 24, left: 132 },
    rows: 10,
    rowsHeatmap: 12,
    reducedMotion: reduced || noObserver,
    entered: entered,
    onEnter: function (name, fn) {
      if (reduced || noObserver || entered[name]) {
        entered[name] = true;
        fn();
        return;
      }
      (listeners[name] = listeners[name] || []).push(fn);
    }
  };
})(window);
