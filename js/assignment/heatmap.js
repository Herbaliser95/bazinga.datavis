/* ==========================================================================
   Heatmap: share of AI job postings, country (rows) x year (columns)  (D3 v3)
   Needs: d3.v3, `aiJobPostings`, `ChartPalette`, `ChartStage`, `createTooltip`,
   and `createChartOverlay` loaded before this file.
   ========================================================================== */
(function () {
  "use strict";

  var smallSvg = d3.select("#heatmap");
  if (smallSvg.empty()) return;

  if (typeof aiJobPostings === "undefined" || !aiJobPostings.length) {
    var stage = smallSvg.node().parentNode;
    smallSvg.remove();
    d3.select(stage).append("p")
      .attr("class", "chart-error")
      .text("AI job postings data not found.");
    return;
  }

  var N = ChartStage.rowsHeatmap;

  /* ------------------------------------------------------- classification */
  var CONTINENTS = {
    "Africa": [],
    "Asia": ["Hong Kong", "Singapore", "United Arab Emirates"],
    "Europe": ["Austria", "Belgium", "Croatia", "France", "Germany", "Italy", "Luxembourg",
               "Netherlands", "Poland", "Spain", "Sweden", "Switzerland", "United Kingdom"],
    "North America": ["Canada", "Mexico", "United States"],
    "Oceania": ["Australia", "New Zealand"],
    "South America": ["Chile"]
  };

  var REGIONS = [
    { label: "East Asia & Pacific",           members: ["Australia", "New Zealand", "Hong Kong", "Singapore"] },
    { label: "Europe & Central Asia",         members: CONTINENTS["Europe"] },
    { label: "Latin America & Caribbean",     members: ["Chile", "Mexico"] },
    { label: "MENA, Afghanistan & Pakistan",  members: ["United Arab Emirates"] },
    { label: "North America",                 members: ["Canada", "United States"] },
    { label: "South Asia",                    members: [] },
    { label: "Sub-Saharan Africa",            members: [] }
  ];

  /* ------------------------------------------------------------- data prep */
  var value = {};
  aiJobPostings.forEach(function (d) {
    (value[d.Entity] = value[d.Entity] || {})[d.Year] = d.aiJobShare;
  });

  var yearExtent = d3.extent(aiJobPostings, function (d) { return d.Year; });
  var years = d3.range(yearExtent[0], yearExtent[1] + 1);
  var LAST = years[years.length - 1];
  var maxValue = d3.max(aiJobPostings, function (d) { return d.aiJobShare; });

  function countryRow(name) { return { name: name, label: name, values: value[name] }; }

  function highest(rows, n) {
    return rows.slice().sort(function (a, b) {
      return d3.descending(a.values[LAST] || 0, b.values[LAST] || 0) || d3.ascending(a.name, b.name);
    }).slice(0, n);
  }

  function lowest(rows, n) {
    return rows.slice().sort(function (a, b) {
      return d3.ascending(a.values[LAST] || 0, b.values[LAST] || 0) || d3.ascending(a.name, b.name);
    }).slice(0, n);
  }

  var allCountries = Object.keys(value).map(countryRow);

  function regionRow(r) {
    var rows = r.members.filter(function (c) { return value[c]; });
    if (!rows.length) return null;
    var values = {};
    years.forEach(function (y) {
      var vals = rows.map(function (c) { return value[c][y]; });
      if (vals.every(function (v) { return v != null; })) values[y] = d3.mean(vals);
    });
    return {
      name: r.label,
      label: r.label + " (" + rows.length + ")",
      values: values,
      note: "Average of " + rows.length + (rows.length === 1 ? " country" : " countries")
    };
  }

  /* ----------------------------------------------------------------- color */
  var INK = ChartPalette.ink();
  var SURFACE = ChartPalette.surface();
  var LINE_STRONG = ChartPalette.lineStrong();

  var scaleColors = ChartPalette.heatmapScale;
  var color = d3.scale.sqrt()
    .domain(scaleColors.map(function (_, i) { return maxValue * (i / (scaleColors.length - 1)); }))
    .range(scaleColors)
    .interpolate(d3.interpolateHcl);

  function gradientStops() {
    return d3.range(0, 1.0001, 0.1).map(function (t) { return { t: t, c: color(t * maxValue) }; });
  }

  /* --------------------------------------------------------------- tooltip */
  var tip = createTooltip();

  function showTip(row, year, v) {
    var head = "<strong>" + row.name + "</strong> &middot; " + year + "<br>";
    tip.show(head + (v == null
      ? "<span>No data</span>"
      : v.toFixed(2) + "% <span>of job postings</span>" + (row.note ? "<br><span>" + row.note + "</span>" : "")));
  }

  /* ------------------------------------------------------- heatmap drawing */
  var uid = 0;

  function drawHeatmap(svg, rows, o) {
    var id = ++uid;
    svg.selectAll("*").remove();
    svg.on("mouseleave", tip.hide);

    var W = o.width, left = o.left, top = o.top, right = 8, gap = o.gap || 2;
    var legendH = o.legend ? 56 : 8;
    var H = o.height || (top + rows.length * o.cellH + legendH);
    var gridH = o.height ? (H - top - legendH) : (rows.length * o.cellH);
    svg.attr("viewBox", "0 0 " + W + " " + H);

    var x = d3.scale.ordinal().domain(years).rangeBands([left, W - right]);
    var y = d3.scale.ordinal().domain(rows.map(function (r) { return r.name; })).rangeBands([top, top + gridH]);

    var defs = svg.append("defs");
    var hatchId = "hm-nodata-" + id;
    var hatch = defs.append("pattern").attr("id", hatchId)
      .attr("width", 4).attr("height", 4).attr("patternUnits", "userSpaceOnUse")
      .attr("patternTransform", "rotate(45)");
    hatch.append("rect").attr("width", 4).attr("height", 4).attr("fill", SURFACE);
    hatch.append("line").attr("x1", 0).attr("y1", 0).attr("x2", 0).attr("y2", 4)
      .attr("stroke", LINE_STRONG).attr("stroke-width", 1.2);

    var yearLabels = svg.append("g").selectAll("text").data(years).enter().append("text")
      .attr("class", "hm-year")
      .style("font-size", o.yearFont ? o.yearFont + "px" : null)
      .attr("x", function (d) { return x(d) + x.rangeBand() / 2; })
      .attr("y", top - 10)
      .attr("text-anchor", "middle")
      .text(function (d) { return o.shortYears ? "'" + String(d).slice(-2) : d; });

    var rowLabels = svg.append("g").selectAll("text").data(rows).enter().append("text")
      .attr("class", "hm-country")
      .style("font-size", o.font ? o.font + "px" : null)
      .attr("x", left - 8)
      .attr("y", function (r) { return y(r.name) + y.rangeBand() / 2; })
      .attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .text(function (r) { return r.label; });

    var cells = [];
    rows.forEach(function (r) {
      years.forEach(function (yr) { cells.push({ row: r, year: yr, v: r.values[yr] }); });
    });

    var cellG = svg.append("g");
    var valSel = null;
    var cellSel = cellG.selectAll("rect").data(cells).enter().append("rect")
      .attr("class", "hm-cell chart-hover")
      .attr("x", function (d) { return x(d.year) + gap / 2; })
      .attr("y", function (d) { return y(d.row.name) + gap / 2; })
      .attr("width", x.rangeBand() - gap)
      .attr("height", y.rangeBand() - gap)
      .attr("fill", function (d) { return d.v == null ? "url(#" + hatchId + ")" : color(d.v); })
      .classed("hm-empty", function (d) { return d.v == null; })
      .on("mouseover", function (d) {
        this.parentNode.appendChild(this);
        if (valSel) valSel.each(function () { this.parentNode.appendChild(this); });
        function other(c) { return c.row !== d.row && c.year !== d.year; }
        cellSel.classed("is-dimmed", other);
        if (valSel) valSel.classed("is-dimmed", other);
        rowLabels.classed("is-active", function (r) { return r === d.row; });
        yearLabels.classed("is-active", function (yr) { return yr === d.year; });
        showTip(d.row, d.year, d.v);
      })
      .on("mousemove", tip.move)
      .on("mouseout", function () {
        cellSel.classed("is-dimmed", false);
        if (valSel) valSel.classed("is-dimmed", false);
        rowLabels.classed("is-active", false);
        yearLabels.classed("is-active", false);
        tip.hide();
      });

    if (o.cellValues) {
      valSel = cellG.selectAll("text").data(cells.filter(function (d) { return d.v != null; })).enter().append("text")
        .attr("class", "hm-cell-val")
        .attr("x", function (d) { return x(d.year) + x.rangeBand() / 2; })
        .attr("y", function (d) { return y(d.row.name) + y.rangeBand() / 2; })
        .attr("dy", "0.35em").attr("text-anchor", "middle")
        .style("font-size", (o.valueFont || 9) + "px")
        .style("fill", INK)
        .text(function (d) { return d.v.toFixed(2); });
    }

    if (o.legend) {
      var lw = W - left - right, ly = top + gridH + 14;
      var grad = defs.append("linearGradient").attr("id", "hm-gradient-" + id)
        .attr("x1", "0%").attr("x2", "100%").attr("y1", "0%").attr("y2", "0%");
      gradientStops().forEach(function (s) {
        grad.append("stop").attr("offset", (s.t * 100) + "%").attr("stop-color", s.c);
      });
      var lscale = d3.scale.linear().domain([0, maxValue]).range([left, left + lw]);
      var g = svg.append("g");

      g.append("rect").attr("x", left).attr("y", ly).attr("width", lw).attr("height", 8)
        .attr("fill", "url(#hm-gradient-" + id + ")");
      g.selectAll(".t").data(d3.range(0, Math.floor(maxValue) + 1)).enter().append("text")
        .attr("class", "hm-legend-tick")
        .attr("x", function (d) { return lscale(d); }).attr("y", ly + 22)
        .attr("text-anchor", function (d) { return d === 0 ? "start" : "middle"; })
        .text(function (d) { return d + "%"; });
      g.append("text").attr("class", "hm-legend-title")
        .attr("x", left - 8).attr("y", ly + 7).attr("text-anchor", "end").text("Share of postings");
      g.append("rect").attr("x", left).attr("y", ly + 30).attr("width", 12).attr("height", 10)
        .attr("fill", "url(#" + hatchId + ")").attr("stroke", LINE_STRONG).attr("stroke-width", .6);
      g.append("text").attr("class", "hm-legend-tick")
        .attr("x", left + 18).attr("y", ly + 38).text("No data");
    }
  }

  /* ----------------------------------------------------------- small chart */
  var smallRows = highest(allCountries, N);
  drawHeatmap(smallSvg, smallRows, {
    width: ChartStage.w,
    height: ChartStage.h,
    left: 154,
    top: 24,
    shortYears: true,
    legend: true
  });
  smallSvg.attr("aria-label",
    "Heatmap of the share of AI job postings by country (top 12 rows) and year (columns), " +
    years[0] + " to " + LAST + ". Darker squares mean a higher share.");

  /* ------------------------------------------------------ expanded overlay */
  function legendHTML() {
    var css = "linear-gradient(to right," + gradientStops().map(function (s) {
      return s.c + " " + Math.round(s.t * 100) + "%";
    }).join(",") + ")";
    return '<span class="hm-scale"><span class="hm-scale-bar" style="background:' + css + '"></span>' +
           '<span class="hm-scale-ticks"><span>0%</span><span>' + (maxValue / 2).toFixed(1) +
           '%</span><span>' + maxValue.toFixed(1) + '%</span></span></span>' +
           '<span class="legend__key"><i class="hm-key-empty"></i>No data</span>';
  }

  var overlayCtrl = createChartOverlay({
    titleId: "hm-title",
    title: "AI job postings by country and year",
    subtitle: "Share of all job postings that ask for AI skills (%), " + years[0] + "–" + LAST +
              ". Countries are ranked on " + LAST + ". All charts share one color scale.",
    legendClass: "hm-legend-html",
    legendHTML: legendHTML(),
    tabs: [["all", "All"], ["world", "World"], ["continents", "Continents"], ["regions", "Macro regions"]],
    onClose: tip.hide,
    renderBody: function (ui) {
      var BIG = { width: 560, left: 150, top: 24, cellH: 26, font: 12, yearFont: 11, cellValues: true, valueFont: 10 };
      var MID = { width: 440, left: 118, top: 22, cellH: 22, font: 10.5, yearFont: 10, shortYears: true,
                  cellValues: true, valueFont: 8.5 };
      var WIDE = { width: 940, left: 230, top: 26, cellH: 40, font: 12.5, yearFont: 12, cellValues: true, valueFont: 11 };

      function chartBox(parent, title, rows, opts) {
        var svg = ui.figure(parent, title, "Heatmap of AI job postings share, " + (title || ""));
        drawHeatmap(svg, rows, opts);
      }

      /* 1 + 2: world */
      var overlap = Math.max(0, 2 * N - allCountries.length);
      var w = ui.section("world", "World: highest and lowest AI job share",
        "Top " + N + " and bottom " + N + " of the " + allCountries.length + " countries in the data" +
        (overlap ? " (the two lists share " + overlap + " countries, because there are only " + allCountries.length + ")." : "."));
      var wg = ui.grid(w, 2);
      chartBox(wg, "Highest " + N, highest(allCountries, N), BIG);
      chartBox(wg, "Lowest " + N, lowest(allCountries, N), BIG);

      /* 3: continents */
      var withData = Object.keys(CONTINENTS).filter(function (c) { return CONTINENTS[c].length; });
      var without = Object.keys(CONTINENTS).filter(function (c) { return !CONTINENTS[c].length; });
      var conRows = {};
      withData.forEach(function (c) { conRows[c] = CONTINENTS[c].filter(function (n) { return value[n]; }).map(countryRow); });

      var ch = ui.section("continents", "Continents: highest " + N,
        "A continent with " + N + " countries or fewer shows all of them, ordered from highest to lowest." +
        (without.length ? " No country of " + without.join(", ") + " is in the data." : ""));
      var cgh = ui.grid(ch, 3);
      withData.forEach(function (c) {
        var n = conRows[c].length;
        chartBox(cgh, c + " (" + n + (n === 1 ? " country)" : " countries)"), highest(conRows[c], N), MID);
      });

      var big = withData.filter(function (c) { return conRows[c].length > N; });
      if (big.length) {
        var cl = ui.section("continents", "Continents: lowest " + N,
          "Only continents with more than " + N + " countries; the others are already fully shown above.");
        var cgl = ui.grid(cl, 3);
        big.forEach(function (c) { chartBox(cgl, c + " (" + conRows[c].length + " countries)", lowest(conRows[c], N), MID); });
      }

      /* 4: macro regions */
      var regionRows = REGIONS.map(regionRow).filter(Boolean);
      var emptyRegions = REGIONS.filter(function (r) { return !regionRows.some(function (x) { return x.name === r.label; }); })
                                .map(function (r) { return r.label; });
      var r = ui.section("regions", "World Bank macro regions",
        "The AI job postings data has no regional aggregates, so each value is the plain average of the countries of the " +
        "region that are in the data (number in brackets). A year is shown only when all of them have data. " +
        (emptyRegions.length ? "No country in the data for: " + emptyRegions.join(", ") + "." : ""));
      var rg = ui.grid(r, 1);
      chartBox(rg, null, regionRows, WIDE);
    }
  });

  d3.select("#hm-expand").on("click", function () {
    try { overlayCtrl.open(); } catch (e) { console.error("Heatmap overlay failed:", e); }
  });
})();
