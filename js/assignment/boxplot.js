/* ==========================================================================
   Box plot + jittered points: distribution of reported annualized revenue
   or valuation for each AI lab (D3 v3, log scale).
   Boxes are drawn only for companies with at least MIN_BOX reported figures;
   with fewer, only the individual points are shown.
   Needs: d3.v3, `aiCompaniesBudget`, `ChartPalette`, `ChartStage`, `createTooltip`.
   ========================================================================== */
(function () {
  "use strict";

  var svg = d3.select("#box-chart");
  if (svg.empty() || typeof aiCompaniesBudget === "undefined") return;

  var MIN_BOX = 5;

  var REGION = {
    "OpenAI": "United States", "Anthropic": "United States", "xAI": "United States",
    "Google": "United States", "Meta": "United States",
    "Cohere": "Canada", "Mistral AI": "Europe",
    "DeepSeek": "China", "Z.ai (Zhipu)": "China", "MiniMax": "China", "Moonshot AI": "China"
  };
  var REGION_COLORS = {
    "United States": ChartPalette.cssVar("--pop-blue", "#74B9FF"),
    "Canada":        ChartPalette.cssVar("--pop-green", "#88D498"),
    "Europe":        ChartPalette.cssVar("--pop-yellow", "#FFD23F"),
    "China":         ChartPalette.cssVar("--pop-coral", "#FF6B6B")
  };

  var METRICS = {
    revenue:   { field: "annualizedRevenueUsd", label: "Annualized revenue" },
    valuation: { field: "valuation",            label: "Valuation" }
  };

  /* ------------------------------------------------------------- helpers */
  function quantile(sorted, p) { return d3.quantile(sorted, p); }

  function fmtUsd(v) {
    if (v >= 1e12) return "$" + d3.round(v / 1e12, 2) + "T";
    if (v >= 1e9)  return "$" + d3.round(v / 1e9, v >= 1e10 ? 0 : 1) + "B";
    return "$" + d3.round(v / 1e6, 0) + "M";
  }

  /* deterministic jitter so points do not move between renders */
  function jitter(name, k) {
    var h = 0, s = name + ":" + k;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
    return ((Math.abs(h) % 1000) / 1000) - 0.5;
  }

  function statsFor(metric) {
    var field = METRICS[metric].field;
    return aiCompaniesBudget
      .filter(function (c) { return c[field] && c[field].length; })
      .map(function (c) {
        var vals = c[field].slice().sort(d3.ascending);
        return {
          name: c.name,
          region: REGION[c.name] || "Other",
          values: c[field],
          n: vals.length,
          min: vals[0], max: vals[vals.length - 1],
          q1: quantile(vals, 0.25), median: quantile(vals, 0.5), q3: quantile(vals, 0.75),
          hasBox: vals.length >= MIN_BOX
        };
      })
      .sort(function (a, b) { return d3.descending(a.median, b.median); });
  }

  /* ------------------------------------------------------------ dimensions */
  var W = ChartStage.w;
  var H = ChartStage.h;
  var margin = { top: 12, right: 28, bottom: 40, left: 132 };
  svg.attr("viewBox", "0 0 " + W + " " + H);
  var innerH = H - margin.top - margin.bottom;

  var x = d3.scale.log().range([margin.left, W - margin.right]);
  var y = d3.scale.ordinal().rangeBands([margin.top, H - margin.bottom], 0.28);

  var xAxis = d3.svg.axis().scale(x).orient("bottom").tickSize(3, 0);
  var xGrid = d3.svg.axis().scale(x).orient("bottom").tickSize(-innerH, 0).tickFormat(function () { return ""; });

  var gridG = svg.append("g").attr("class", "grid")
    .attr("transform", "translate(0," + (H - margin.bottom) + ")");
  var axisG = svg.append("g").attr("class", "axis")
    .attr("transform", "translate(0," + (H - margin.bottom) + ")");
  var axisTitle = svg.append("text").attr("class", "bx-axis-title")
    .attr("x", W - margin.right).attr("y", H - 4).attr("text-anchor", "end");

  var rowsG = svg.append("g");
  var tip = createTooltip();

  var current = "revenue";
  var hasEntered = false;

  /* -------------------------------------------------------------- render */
  function render(metric, animate) {
    current = metric;
    var data = statsFor(metric);
    var allVals = d3.merge(data.map(function (d) { return d.values; }));
    var lo = Math.pow(10, Math.floor(Math.log10(d3.min(allVals))));
    var hi = Math.pow(10, Math.ceil(Math.log10(d3.max(allVals))));
    x.domain([lo, hi]);
    y.domain(data.map(function (d) { return d.name; }));

    var tickVals = d3.range(Math.log10(lo), Math.log10(hi) + 1).map(function (e) { return Math.pow(10, e); });
    xAxis.tickValues(tickVals).tickFormat(fmtUsd);
    xGrid.tickValues(tickVals);

    var dur = (animate && hasEntered && !ChartStage.reducedMotion) ? 650 : 0;

    gridG.transition().duration(dur).call(xGrid);
    axisG.transition().duration(dur).call(xAxis);
    //axisTitle.text(METRICS[metric].label + " (US$, log scale)");

    var bw = y.rangeBand();
    var boxH = bw * 0.62;

    var rows = rowsG.selectAll("g.bx-row").data(data, function (d) { return d.name; });

    var enter = rows.enter().append("g").attr("class", "bx-row")
      .attr("transform", function (d) { return "translate(0," + y(d.name) + ")"; })
      .style("opacity", 0);

    enter.append("text").attr("class", "bx-label")
      .attr("x", margin.left - 10).attr("dy", "0.35em").attr("text-anchor", "end");
    enter.append("text").attr("class", "bx-n")
      .attr("x", margin.left - 10).attr("dy", "1.5em").attr("text-anchor", "end");
    enter.append("line").attr("class", "bx-whisker");
    enter.append("line").attr("class", "bx-cap bx-cap--lo");
    enter.append("line").attr("class", "bx-cap bx-cap--hi");
    enter.append("rect").attr("class", "bx-box chart-hover")
      .on("mouseover", function (d) {
        tip.show("<strong>" + d.name + "</strong> &middot; " + METRICS[current].label + "<br>" +
          "<span>Median</span> " + fmtUsd(d.median) + "<br>" +
          "<span>Middle 50%</span> " + fmtUsd(d.q1) + " – " + fmtUsd(d.q3) + "<br>" +
          "<span>Range</span> " + fmtUsd(d.min) + " – " + fmtUsd(d.max) + "<br>" +
          "<span>" + d.n + " reported figures</span>");
      })
      .on("mousemove", tip.move).on("mouseout", tip.hide);
    enter.append("line").attr("class", "bx-median");
    enter.append("g").attr("class", "bx-dots");

    rows.exit().transition().duration(dur / 2).style("opacity", 0).remove();

    rows.transition().duration(dur)
      .attr("transform", function (d) { return "translate(0," + y(d.name) + ")"; })
      .style("opacity", 1);

    rows.select(".bx-label").attr("y", bw / 2).text(function (d) { return d.name; });
    rows.select(".bx-n").attr("y", bw / 2).text(function (d) { return "n = " + d.n; });

    var mid = bw / 2;
    rows.select(".bx-whisker").style("display", function (d) { return d.hasBox ? null : "none"; })
      .transition().duration(dur)
      .attr("x1", function (d) { return x(d.min); }).attr("x2", function (d) { return x(d.max); })
      .attr("y1", mid).attr("y2", mid);
    rows.select(".bx-cap--lo").style("display", function (d) { return d.hasBox ? null : "none"; })
      .transition().duration(dur)
      .attr("x1", function (d) { return x(d.min); }).attr("x2", function (d) { return x(d.min); })
      .attr("y1", mid - boxH / 4).attr("y2", mid + boxH / 4);
    rows.select(".bx-cap--hi").style("display", function (d) { return d.hasBox ? null : "none"; })
      .transition().duration(dur)
      .attr("x1", function (d) { return x(d.max); }).attr("x2", function (d) { return x(d.max); })
      .attr("y1", mid - boxH / 4).attr("y2", mid + boxH / 4);

    rows.select(".bx-box").style("display", function (d) { return d.hasBox ? null : "none"; })
      .style("fill", function (d) { return REGION_COLORS[d.region]; })
      .transition().duration(dur)
      .attr("x", function (d) { return x(d.q1); })
      .attr("width", function (d) { return Math.max(2, x(d.q3) - x(d.q1)); })
      .attr("y", mid - boxH / 2).attr("height", boxH);

    rows.select(".bx-median").style("display", function (d) { return d.hasBox ? null : "none"; })
      .transition().duration(dur)
      .attr("x1", function (d) { return x(d.median); }).attr("x2", function (d) { return x(d.median); })
      .attr("y1", mid - boxH / 2).attr("y2", mid + boxH / 2);

    /* jittered points */
    rows.each(function (row) {
      var dots = d3.select(this).select(".bx-dots").selectAll("circle")
        .data(row.values.map(function (v, k) { return { v: v, k: k, row: row }; }), function (d) { return d.k; });
      dots.enter().append("circle").attr("class", "bx-dot").attr("r", 4)
        .attr("cx", function (d) { return x(d.v); })
        .on("mouseover", function (d) {
          d3.select(this).classed("is-hot", true);
          tip.show("<strong>" + d.row.name + "</strong><br>" + fmtUsd(d.v) +
            " <span>" + METRICS[current].label.toLowerCase() + "</span>");
        })
        .on("mousemove", tip.move)
        .on("mouseout", function () { d3.select(this).classed("is-hot", false); tip.hide(); });
      dots.exit().remove();
      dots
        .style("fill", function (d) { return d.row.hasBox ? ChartPalette.surface() : REGION_COLORS[d.row.region]; })
        .attr("cy", function (d) { return mid + jitter(d.row.name, d.k) * boxH * 0.9; })
        .transition().duration(dur)
        .attr("cx", function (d) { return x(d.v); });
    });

    d3.selectAll("#box-tabs button").classed("is-active", function () {
      return this.getAttribute("data-metric") === metric;
    }).attr("aria-pressed", function () { return String(this.getAttribute("data-metric") === metric); });
  }

  /* ---------------------------------------------------------- controls */
  d3.selectAll("#box-tabs button").on("click", function () {
    render(this.getAttribute("data-metric"), true);
  });

  d3.select("#box-legend").html(Object.keys(REGION_COLORS).map(function (r) {
    return '<span class="legend__key"><i style="background:' + REGION_COLORS[r] + '"></i>' + r + "</span>";
  }).join(""));

  render(current, false);

  ChartStage.onEnter("boxplot", function () {
    hasEntered = true;
    var dur = ChartStage.reducedMotion ? 0 : 500;
    rowsG.selectAll("g.bx-row").style("opacity", 0)
      .transition().duration(dur)
      .delay(function (d, i) { return ChartStage.reducedMotion ? 0 : i * 60; })
      .style("opacity", 1);
  });
})();
