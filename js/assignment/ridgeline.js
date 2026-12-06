/* ==========================================================================
   Ridgeline plot: weekly Google search interest for AI tools (D3 v3).
   Each ridge is one search term, scaled 0-100 to its own peak week, and
   ridges are ordered by the date of that peak.
   Needs: d3.v3, `aiSearchTrends`, `ChartPalette`, `ChartStage`, `createTooltip`.
   ========================================================================== */
(function () {
  "use strict";

  var svg = d3.select("#ridgeline-chart");
  if (svg.empty() || typeof aiSearchTrends === "undefined") return;

  /* ------------------------------------------------------------- data prep */
  var parse = d3.time.format("%Y-%m-%d").parse;
  var fmtWeek = d3.time.format("%-d %b %Y");
  var weeks = aiSearchTrends.weeks.map(parse);

  var terms = Object.keys(aiSearchTrends.series).map(function (name) {
    var values = aiSearchTrends.series[name];
    var peakIdx = values.indexOf(d3.max(values));
    return { name: name, values: values, peakIdx: peakIdx, peak: weeks[peakIdx] };
  }).sort(function (a, b) { return d3.ascending(a.peakIdx, b.peakIdx); });

  /* ------------------------------------------------------------ dimensions */
  var W = ChartStage.w;
  var H = ChartStage.h;
  var margin = { top: 40, right: 24, bottom: 30, left: 104 };
  svg.attr("viewBox", "0 0 " + W + " " + H);

  var innerW = W - margin.left - margin.right;
  var innerH = H - margin.top - margin.bottom;

  var OVERLAP = 1.45; /* ridge height at 100, in row steps: > 1 means ridges overlap */
  var step = innerH / (terms.length - 1 + OVERLAP);
  var ridgeH = step * OVERLAP;

  var x = d3.time.scale().domain(d3.extent(weeks)).range([margin.left, W - margin.right]);
  var yRow = function (i) { return margin.top + ridgeH + i * step; }; /* baseline of row i */
  var yVal = d3.scale.linear().domain([0, 100]).range([0, ridgeH]);

  var COLORS = [
    ChartPalette.cssVar("--pop-lavender", "#B8A9FA"),
    ChartPalette.cssVar("--pop-coral", "#FF6B6B"),
    ChartPalette.cssVar("--pop-orange", "#FFA552"),
    ChartPalette.cssVar("--pop-blue", "#74B9FF"),
    ChartPalette.cssVar("--pop-yellow", "#FFD23F"),
    ChartPalette.cssVar("--pop-green", "#88D498"),
    ChartPalette.cssVar("--pop-indigo", "#042e59"),
    ChartPalette.cssVar("--pop-red", "#bc2020")
  ];

  /* ------------------------------------------------------------- grid/axis */
  var xAxis = d3.svg.axis().scale(x).orient("bottom")
    .ticks(d3.time.year).tickFormat(d3.time.format("%Y")).tickSize(3, 0);
  var xGrid = d3.svg.axis().scale(x).orient("bottom")
    .ticks(d3.time.year).tickSize(-(innerH + 6), 0).tickFormat(function () { return ""; });

  svg.append("g").attr("class", "grid")
    .attr("transform", "translate(0," + (H - margin.bottom) + ")").call(xGrid);
  svg.append("g").attr("class", "axis")
    .attr("transform", "translate(0," + (H - margin.bottom) + ")").call(xAxis);

  /* -------------------------------------------------------------- ridges */
  function areaFor(i, k) {
    return d3.svg.area()
      .interpolate("monotone")
      .x(function (d, j) { return x(weeks[j]); })
      .y0(yRow(i))
      .y1(function (d) { return yRow(i) - yVal(d) * k; });
  }

  var rows = svg.append("g").attr("class", "rl-rows")
    .selectAll("g.rl-row").data(terms).enter().append("g")
    .attr("class", "rl-row");

  rows.append("path").attr("class", "rl-area")
    .style("fill", function (d, i) { return COLORS[i % COLORS.length]; })
    .attr("d", function (d, i) { return areaFor(i, 0)(d.values); });

  rows.append("line").attr("class", "rl-base")
    .attr("x1", margin.left).attr("x2", W - margin.right)
    .attr("y1", function (d, i) { return yRow(i); })
    .attr("y2", function (d, i) { return yRow(i); });

  rows.append("text").attr("class", "rl-label")
    .attr("x", margin.left - 8)
    .attr("y", function (d, i) { return yRow(i); })
    .attr("dy", "-0.25em")
    .attr("text-anchor", "end")
    .text(function (d) { return d.name; });

  /* Peak marker: small tick + month label above each ridge's highest week */
  var peaks = svg.append("g").attr("class", "rl-peaks")
    .selectAll("g.rl-peak").data(terms).enter().append("g").attr("class", "rl-peak")
    .attr("transform", function (d, i) { return "translate(" + x(d.peak) + "," + (yRow(i) - ridgeH) + ")"; })
    .style("opacity", 0);
  peaks.append("circle").attr("r", 3.5);
  peaks.append("text").attr("dy", "-0.6em").attr("text-anchor", function (d) {
      return x(d.peak) > W - margin.right - 40 ? "end" : "middle";
    })
    .text(function (d) { return "peak " + d3.time.format("%b %y")(d.peak); });

  /* Note on scaling */
  svg.append("text").attr("class", "rl-note")
    .attr("x", W - margin.right).attr("y", 12).attr("text-anchor", "end")
    //.text("Each ridge scaled to its own peak week = 100 · ordered by peak date");

  /* --------------------------------------------------------------- hover */
  var tip = createTooltip();
  var rule = svg.append("line").attr("class", "rl-rule")
    .attr("y1", margin.top - 6).attr("y2", H - margin.bottom).style("opacity", 0);

  var bisect = d3.bisector(function (d) { return d; }).left;

  svg.append("rect").attr("class", "rl-hit")
    .attr("x", margin.left).attr("y", margin.top - 6)
    .attr("width", innerW).attr("height", innerH + 6)
    .on("mousemove", function () {
      var mx = d3.mouse(this)[0];
      var date = x.invert(mx);
      var j = bisect(weeks, date);
      if (j > 0 && (j >= weeks.length || date - weeks[j - 1] < weeks[j] - date)) j -= 1;
      j = Math.max(0, Math.min(weeks.length - 1, j));
      rule.attr("x1", x(weeks[j])).attr("x2", x(weeks[j])).style("opacity", 1);

      var lines = terms.slice().sort(function (a, b) { return d3.descending(a.values[j], b.values[j]); })
        .map(function (t) { return t.name + " <strong>" + t.values[j] + "</strong>"; });
      tip.show("<strong>Week of " + fmtWeek(weeks[j]) + "</strong><br><span>Interest (own peak = 100)</span><br>" +
        lines.join("<br>"));
    })
    .on("mouseout", function () { rule.style("opacity", 0); tip.hide(); });

  /* ---------------------------------------------------------- enter anim */
  ChartStage.onEnter("ridgeline", function () {
    var dur = ChartStage.reducedMotion ? 0 : 900;
    rows.select(".rl-area")
      .transition().duration(dur)
      .delay(function (d, i) { return ChartStage.reducedMotion ? 0 : i * 70; })
      .ease("cubic-out")
      .attrTween("d", function (d) {
        var i = terms.indexOf(d);
        return function (t) { return areaFor(i, t)(d.values); };
      });
    peaks.transition().duration(dur / 2)
      .delay(function (d, i) { return ChartStage.reducedMotion ? 0 : 600 + i * 70; })
      .style("opacity", 1);
  });
})();
