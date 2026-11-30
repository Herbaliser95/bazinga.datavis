/* ==========================================================================
   Shared full-screen modal overlay builder & focus/keyboard manager.
   Exposes window.createChartOverlay(options).
   ========================================================================== */
(function (global) {
  "use strict";

  global.createChartOverlay = function (opts) {
    var overlay = null;
    var lastFocus = null;
    var built = false;

    function build() {
      overlay = d3.select("body").append("div")
        .attr("class", "overlay")
        .attr("hidden", true)
        .attr("role", "dialog")
        .attr("aria-modal", "true")
        .attr("aria-labelledby", opts.titleId);

      var downOnBackdrop = false;
      overlay.on("mousedown", function () {
        downOnBackdrop = (d3.event.target === overlay.node());
      });
      overlay.on("click", function () {
        if (downOnBackdrop && d3.event.target === overlay.node()) close();
        downOnBackdrop = false;
      });

      var panel = overlay.append("div").attr("class", "overlay__panel");
      var head = panel.append("header").attr("class", "overlay__head");
      var top = head.append("div").attr("class", "overlay__head-top");

      top.append("div").html(
        '<h2 id="' + opts.titleId + '">' + opts.title + '</h2>' +
        '<p>' + opts.subtitle + '</p>'
      );

      top.append("button")
        .attr("class", "overlay__close")
        .attr("type", "button")
        .attr("aria-label", "Close")
        .html("&times;")
        .on("click", close);

      var bar = head.append("div").attr("class", "overlay__head-bar");
      bar.append("div")
        .attr("class", "legend " + (opts.legendClass || ""))
        .html(opts.legendHTML);

      var tabs = bar.append("div")
        .attr("class", "tabs")
        .attr("role", "group")
        .attr("aria-label", "Show");

      opts.tabs.forEach(function (t, i) {
        tabs.append("button")
          .attr("type", "button")
          .attr("data-tab", t[0])
          .attr("class", i === 0 ? "is-active" : null)
          .attr("aria-pressed", i === 0)
          .text(t[1])
          .on("click", function () { setTab(t[0]); });
      });

      var body = panel.append("div").attr("class", "overlay__body");

      function section(group, title, note) {
        var s = body.append("section")
          .attr("class", "overlay__section")
          .attr("data-group", group);
        s.append("h3").text(title);
        if (note) s.append("p").attr("class", "overlay__note").text(note);
        return s;
      }

      function grid(parent, cols) {
        return parent.append("div")
          .attr("class", "overlay__grid overlay__grid--" + cols);
      }

      function figure(parent, title, ariaLabel) {
        var box = parent.append("figure").attr("class", "overlay__fig");
        if (title) box.append("figcaption").text(title);
        var svg = box.append("svg")
          .attr("role", "img")
          .attr("aria-label", ariaLabel || title || "");
        return svg;
      }

      if (typeof opts.renderBody === "function") {
        opts.renderBody({
          body: body,
          section: section,
          grid: grid,
          figure: figure
        });
      }

      built = true;
    }

    function setTab(tab) {
      overlay.selectAll(".tabs button")
        .attr("class", function () {
          return this.getAttribute("data-tab") === tab ? "is-active" : null;
        })
        .attr("aria-pressed", function () {
          return this.getAttribute("data-tab") === tab;
        });

      overlay.selectAll(".overlay__section").style("display", function () {
        var g = this.getAttribute("data-group");
        return (tab === "all" || tab === g) ? null : "none";
      });

      overlay.select(".overlay__body").node().scrollTop = 0;
    }

    function onKey(e) {
      if (e.key === "Escape") {
        close();
        return;
      }
      if (e.key === "Tab") {
        var list = overlay.node().querySelectorAll("button");
        var first = list[0];
        var last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    function open() {
      if (!built) build();
      lastFocus = document.activeElement;
      overlay.attr("hidden", null);
      document.body.classList.add("is-scroll-locked");
      overlay.select(".overlay__close").node().focus();
      document.addEventListener("keydown", onKey);
    }

    function close() {
      if (!overlay) return;
      overlay.attr("hidden", true);
      document.body.classList.remove("is-scroll-locked");
      document.removeEventListener("keydown", onKey);
      if (typeof opts.onClose === "function") opts.onClose();
      if (lastFocus) lastFocus.focus();
    }

    return { open: open, close: close, setTab: setTab };
  };
})(window);
