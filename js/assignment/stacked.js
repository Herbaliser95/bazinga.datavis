/* ==========================================================================
   100% stacked bar chart: rare earth element (REE) occurrences by country and
   deposit type (D3 v3).
   Needs: d3.v3, `ChartPalette`, `ChartStage`, and `createTooltip` loaded before this file.
   ========================================================================== */
(function () {
  "use strict";

  var svg = d3.select("#stacked-chart");
  if (svg.empty()) return;

  /* ------------------------------------------------------------ raw data */
  var EMBEDDED_CATEGORIES = ["shoreline placer", "other igneous deposit", "supergene", "alkaline igneous", "carbonatite", "unclassified", "Altro"];

  var EMBEDDED_WIDE = [
    {"country": "Australia", "shoreline placer": 306, "other igneous deposit": 55, "supergene": 5, "alkaline igneous": 10, "carbonatite": 12, "unclassified": 15, "Altro": 124},
    {"country": "China", "shoreline placer": 25, "other igneous deposit": 34, "supergene": 236, "alkaline igneous": 31, "carbonatite": 46, "unclassified": 40, "Altro": 73},
    {"country": "Canada", "shoreline placer": 0, "other igneous deposit": 69, "supergene": 0, "alkaline igneous": 43, "carbonatite": 62, "unclassified": 66, "Altro": 70},
    {"country": "Brazil", "shoreline placer": 61, "other igneous deposit": 10, "supergene": 1, "alkaline igneous": 7, "carbonatite": 7, "unclassified": 8, "Altro": 108},
    {"country": "Russian Federation", "shoreline placer": 2, "other igneous deposit": 28, "supergene": 0, "alkaline igneous": 90, "carbonatite": 32, "unclassified": 7, "Altro": 34},
    {"country": "United States", "shoreline placer": 15, "other igneous deposit": 24, "supergene": 0, "alkaline igneous": 17, "carbonatite": 19, "unclassified": 9, "Altro": 86},
    {"country": "Kazakhstan", "shoreline placer": 0, "other igneous deposit": 39, "supergene": 4, "alkaline igneous": 20, "carbonatite": 2, "unclassified": 3, "Altro": 95},
    {"country": "India", "shoreline placer": 90, "other igneous deposit": 4, "supergene": 2, "alkaline igneous": 1, "carbonatite": 10, "unclassified": 1, "Altro": 26},
    {"country": "Sweden", "shoreline placer": 0, "other igneous deposit": 73, "supergene": 0, "alkaline igneous": 5, "carbonatite": 5, "unclassified": 1, "Altro": 22},
    {"country": "Mongolia", "shoreline placer": 0, "other igneous deposit": 36, "supergene": 3, "alkaline igneous": 19, "carbonatite": 13, "unclassified": 16, "Altro": 12}
  ];

  var categories = (typeof reeCategories !== "undefined") ? reeCategories : EMBEDDED_CATEGORIES;
  var wide = (typeof reeStackedWide !== "undefined") ? reeStackedWide : EMBEDDED_WIDE;

  /* ------------------------------------------------------------- labels */
  var OTHER_KEYS = ["Altro", "Other"];
  var COUNTRY_LABEL = { "Russian Federation": "Russia" };

  function isOther(key) { return OTHER_KEYS.indexOf(key) !== -1; }
  function catLabel(key) {
    if (isOther(key)) return "Other types";
    return key.charAt(0).toUpperCase() + key.slice(1);
  }

  /* ------------------------------------------------------------- colours */
  var COLORS = ChartPalette.stacked;
  var COLOR_OTHER = ChartPalette.stackedOther;

  var color = {};
  categories.forEach(function (k) {
    color[k] = isOther(k) ? COLOR_OTHER : (COLORS[k] || COLOR_OTHER);
  });

  /* ------------------------------------------------------------ data prep */
  var fmt = d3.format(",d");
  var pct = function (v) { return Math.round(v * 100) + "%"; };

  var rows = wide.slice(0, ChartStage.rows).map(function (r) {
    var row = { country: r.country, label: COUNTRY_LABEL[r.country] || r.country, segs: [], total: 0 };
    categories.forEach(function (k) {
      var v = +r[k] || 0;
      row.segs.push({ key: k, value: v, start: row.total, row: row });
      row.total += v;
    });
    row.segs.forEach(function (s) {
      s.share  = row.total ? s.value / row.total : 0;
      s.share0 = row.total ? s.start / row.total : 0;
      s.share1 = row.total ? (s.start + s.value) / row.total : 0;
    });
    return row;
  });

  var typeTotals = categories.map(function (k, i) {
    return { key: k, total: d3.sum(rows, function (r) { return r.segs[i].value; }) };
  });
  function catIndex(k) { return categories.indexOf(k); }

  /* ------------------------------------------------------------ dimensions */
  var W = ChartStage.w;
  var H = ChartStage.h;
  var margin = { top: 8, right: 64, bottom: 22, left: 102 };
  var innerW = W - margin.left - margin.right;
  var innerH = H - margin.top - margin.bottom;
  var step = innerH / rows.length;
  var barH = Math.round(step * 0.72);
  svg.attr("viewBox", "0 0 " + W + " " + H);

  var x = d3.scale.linear().domain([0, 1]).range([0, innerW]);

  var DURATION = 700;
  var MIN_LABEL_W = 24;
  var hovered = null;
  var pinned = null;

  /* ----------------------------------------------------------- row order */
  function sortRows() {
    var idx = pinned ? catIndex(pinned) : -1;
    rows.sort(function (a, b) {
      if (idx >= 0) {
        var d = d3.descending(a.segs[idx].share, b.segs[idx].share);
        if (d) return d;
      }
      return d3.descending(a.total, b.total) || d3.ascending(a.label, b.label);
    });
    rows.forEach(function (r, i) { r.pos = i; });
  }
  function rowY(d) { return d.pos * step + (step - barH) / 2; }
  sortRows();

  /* ---------------------------------------------------------------- axes */
  var g = svg.append("g").attr("transform", "translate(" + margin.left + "," + margin.top + ")");

  var ticks = [0, 0.25, 0.5, 0.75, 1];
  var xAxis = d3.svg.axis().scale(x).orient("bottom").tickValues(ticks).tickSize(3, 0)
    .tickFormat(function (v) { return Math.round(v * 100) + "%"; });
  var xGrid = d3.svg.axis().scale(x).orient("bottom").tickValues(ticks).tickSize(-innerH, 0)
    .tickFormat(function () { return ""; });

  g.append("g").attr("class", "grid").attr("transform", "translate(0," + innerH + ")").call(xGrid);
  g.append("g").attr("class", "axis sb-axis").attr("transform", "translate(0," + innerH + ")").call(xAxis);

  /* --------------------------------------------------------------- tooltip */
  var tip = createTooltip();
  svg.on("mouseleave", tip.hide);

  function showTip(d) {
    tip.show(
      "<strong>" + d.row.label + "</strong><br>" +
      "<span style='display:inline-block;width:9px;height:9px;margin-right:6px;background:" + color[d.key] + "'></span>" +
      catLabel(d.key) + "<br>" +
      pct(d.share) + " <span>&middot; " + fmt(d.value) + " of " + fmt(d.row.total) + " occurrences</span>"
    );
  }

  /* ------------------------------------------------------------- bar rows */
  var rowG = g.append("g").attr("class", "sb-rows")
    .selectAll("g.sb-row").data(rows).enter().append("g")
      .attr("class", "sb-row")
      .attr("transform", function (d) { return "translate(0," + rowY(d) + ")"; });

  rowG.append("text").attr("class", "sb-label")
    .attr("x", -8).attr("y", barH / 2).attr("dy", "0.35em")
    .attr("text-anchor", "end")
    .text(function (d) { return d.label; });

  var segG = rowG.selectAll("g.sb-segwrap")
    .data(function (d) { return d.segs; })
    .enter().append("g").attr("class", "sb-segwrap");

  var segRects = segG.append("rect")
    .attr("class", "sb-seg chart-hover")
    .attr("y", 0).attr("height", barH)
    .attr("x", 0)
    .attr("width", 0)
    .style("fill", function (d) { return color[d.key]; })
    .style("pointer-events", function (d) { return d.value ? null : "none"; })
    .on("mouseover", function (d) { this.parentNode.parentNode.appendChild(this.parentNode); this.parentNode.appendChild(this); hovered = d.key; applyHighlight(); showTip(d); })
    .on("mousemove", tip.move)
    .on("mouseout", function () { hovered = null; applyHighlight(); tip.hide(); });

  var segLabels = segG.append("text").attr("class", "sb-seg-label")
    .attr("x", function (d) { return x((d.share0 + d.share1) / 2); })
    .attr("y", barH / 2).attr("dy", "0.35em").attr("text-anchor", "middle")
    .style("fill", function (d) { return ChartPalette.textOn(color[d.key]); })
    .style("opacity", 0)
    .text(function (d) { return (x(d.share1) - x(d.share0)) >= MIN_LABEL_W ? pct(d.share) : ""; });

  rowG.append("text").attr("class", "sb-total")
    .attr("x", x(1) + 6).attr("y", barH / 2).attr("dy", "0.35em")
    .text(function (d) { return "n=" + fmt(d.total); });

  /* ------------------------------------------------------------- highlight */
  function applyHighlight() {
    var active = hovered || pinned;
    segG.classed("is-dimmed", function (d) { return active !== null && d.key !== active; });
    keys.classed("is-dimmed", function (k) { return active !== null && k !== active; })
        .classed("is-pinned", function (k) { return k === pinned; })
        .attr("aria-pressed", function (k) { return k === pinned ? "true" : "false"; });
  }

  /* ---------------------------------------------------------------- legend */
  var keys = d3.select("#stacked-legend").selectAll("button.legend__key")
    .data(categories).enter().append("button")
      .attr("type", "button").attr("class", "legend__key").attr("aria-pressed", "false")
      .on("mouseenter", function (k) { hovered = k; applyHighlight(); })
      .on("mouseleave", function ()  { hovered = null; applyHighlight(); })
      .on("focus",      function (k) { hovered = k; applyHighlight(); })
      .on("blur",       function ()  { hovered = null; applyHighlight(); })
      .on("click",      function (k) {
        pinned = (pinned === k) ? null : k;
        applyHighlight();
        reorder();
      });

  keys.append("i").style("background", function (k) { return color[k]; });
  keys.append("span").text(catLabel);
  keys.append("em").text(function (k, i) { return fmt(typeTotals[i].total); });

  /* --------------------------------------------------------------- reorder */
  function reorder() {
    sortRows();
    rowG.transition().duration(DURATION).ease("cubic-in-out")
      .attr("transform", function (d) { return "translate(0," + rowY(d) + ")"; });
  }

  applyHighlight();

  ChartStage.onEnter("stacked", function () {
    var dur = ChartStage.reducedMotion ? 0 : DURATION;
    segRects.transition().duration(dur)
      .delay(function (d) { return ChartStage.reducedMotion ? 0 : d.row.pos * 40; })
      .ease("cubic-out")
      .attr("x", function (d) { return x(d.share0); })
      .attr("width", function (d) { return Math.max(0, x(d.share1) - x(d.share0)); });

    segLabels.transition().duration(dur)
      .delay(function (d) { return ChartStage.reducedMotion ? 0 : d.row.pos * 40; })
      .style("opacity", 1);
  });
})();
