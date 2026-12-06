/* ==========================================================================
   Line chart (log scale): historical price of memory (RAM) and storage,
   constant 2020 US$ per terabyte, 1956-2023 (D3 v3).
   Needs: d3.v3, `memoryPrices`, `ChartPalette`, `ChartStage`, `createTooltip`.
   ========================================================================== */
(function () {
  "use strict";

  var svg = d3.select("#memory-chart");
  if (svg.empty() || typeof memoryPrices === "undefined") return;

  var FOCUS = "Memory (RAM)";
  var COLORS = {
    "Memory (RAM)":      ChartPalette.cssVar("--pop-coral", "#FF6B6B"),
    "Disk drives":       ChartPalette.cssVar("--pop-blue", "#74B9FF"),
    "Flash":             ChartPalette.cssVar("--pop-lavender", "#B8A9FA"),
    "Solid state (SSD)": ChartPalette.cssVar("--pop-green", "#88D498")
  };

  var series = memoryPrices.map(function (s) {
    return { name: s.name, values: s.values, byYear: d3.map(s.values, function (d) { return d.year; }) };
  });
  /* draw the highlighted RAM line last so it sits on top */
  series.sort(function (a, b) { return (a.name === FOCUS) - (b.name === FOCUS); });

  function fmtUsd(v) {
    if (v >= 1e12) return "$" + d3.format(",.0f")(v / 1e12) + " trillion";
    if (v >= 1e9)  return "$" + d3.format(",.0f")(v / 1e9) + " billion";
    if (v >= 1e6)  return "$" + d3.format(",.0f")(v / 1e6) + " million";
    return "$" + d3.format(",.0f")(v);
  }
  var superscript = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  function fmtPow(v) {
    var e = Math.round(Math.log10(v));
    if (e <= 3) return "$" + d3.format(",")(v);
    return "$10" + String(e).split("").map(function (c) { return superscript[c]; }).join("");
  }

  /* ------------------------------------------------------------ dimensions */
  var W = ChartStage.w;
  var H = ChartStage.h;
  var margin = { top: 16, right: 104, bottom: 30, left: 60 };
  svg.attr("viewBox", "0 0 " + W + " " + H);
  var innerW = W - margin.left - margin.right;
  var innerH = H - margin.top - margin.bottom;

  var allYears = d3.merge(series.map(function (s) { return s.values.map(function (d) { return d.year; }); }));
  var allPrices = d3.merge(series.map(function (s) { return s.values.map(function (d) { return d.price; }); }));

  var x = d3.scale.linear().domain([1955, 2025]).range([margin.left, W - margin.right]);
  var y = d3.scale.log()
    .domain([Math.pow(10, Math.floor(Math.log10(d3.min(allPrices)))), Math.pow(10, Math.ceil(Math.log10(d3.max(allPrices))))])
    .range([H - margin.bottom, margin.top]);

  var yTicks = d3.range(Math.log10(y.domain()[0]), Math.log10(y.domain()[1]) + 1, 3).map(function (e) { return Math.pow(10, e); });

  var xAxis = d3.svg.axis().scale(x).orient("bottom").tickValues(d3.range(1960, 2030, 10)).tickFormat(d3.format("d")).tickSize(3, 0);
  var yAxis = d3.svg.axis().scale(y).orient("left").tickValues(yTicks).tickFormat(fmtPow).tickSize(3, 0);
  var yGrid = d3.svg.axis().scale(y).orient("left").tickValues(yTicks).tickSize(-innerW, 0).tickFormat(function () { return ""; });

  svg.append("g").attr("class", "grid").attr("transform", "translate(" + margin.left + ",0)").call(yGrid);
  svg.append("g").attr("class", "axis").attr("transform", "translate(0," + (H - margin.bottom) + ")").call(xAxis);
  svg.append("g").attr("class", "axis").attr("transform", "translate(" + margin.left + ",0)").call(yAxis);
  svg.append("text").attr("class", "ml-axis-title")
    .attr("x", W - margin.right).attr("y", margin.top).attr("dy", "0.7em").attr("text-anchor", "end")
    //.text("US$ per terabyte (2020 prices, log scale)");

  /* -------------------------------------------------------------- lines */
  var line = d3.svg.line()
    .x(function (d) { return x(d.year); })
    .y(function (d) { return y(d.price); });

  var lines = svg.append("g").selectAll("g.ml-series").data(series).enter().append("g")
    .attr("class", function (d) { return "ml-series" + (d.name === FOCUS ? " is-focus" : ""); });

  var paths = lines.append("path").attr("class", "ml-line")
    .style("stroke", function (d) { return COLORS[d.name]; })
    .attr("d", function (d) { return line(d.values); });

  /* end labels, nudged apart vertically so they never overlap */
  var labels = series.map(function (s) {
    var last = s.values[s.values.length - 1];
    return { s: s, y: y(last.price), x: x(last.year) };
  }).sort(function (a, b) { return a.y - b.y; });
  for (var i = 1; i < labels.length; i++) {
    if (labels[i].y - labels[i - 1].y < 15) labels[i].y = labels[i - 1].y + 15;
  }
  var endLabels = svg.append("g").selectAll("text.ml-end").data(labels).enter().append("text")
    .attr("class", function (d) { return "ml-end" + (d.s.name === FOCUS ? " is-focus" : ""); })
    .attr("x", function (d) { return d.x + 6; })
    .attr("y", function (d) { return d.y; })
    .attr("dy", "0.35em")
    .text(function (d) { return d.s.name; })
    .style("opacity", 0);

  /* annotation for RAM's latest value */
  var ram = series.filter(function (s) { return s.name === FOCUS; })[0];
  var ramLast = ram.values[ram.values.length - 1];
  var ramFirst = ram.values[0];
  var note = svg.append("g").attr("class", "ml-note").style("opacity", 0)
    .attr("transform", "translate(" + x(ramFirst.year) + "," + y(ramFirst.price) + ")");
  note.append("circle").attr("r", 4.5);
  note.append("text").attr("x", 9).attr("dy", "0.35em")
    .text(ramFirst.year + ": " + fmtUsd(ramFirst.price) + " per TB");
  var note2 = svg.append("g").attr("class", "ml-note").style("opacity", 0)
    .attr("transform", "translate(" + x(ramLast.year) + "," + y(ramLast.price) + ")");
  note2.append("circle").attr("r", 4.5);
  note2.append("text").attr("x", -9).attr("y", -16).attr("text-anchor", "end")
    .text(ramLast.year + ": " + fmtUsd(ramLast.price));

  /* --------------------------------------------------------------- hover */
  var tip = createTooltip();
  var rule = svg.append("line").attr("class", "ml-rule")
    .attr("y1", margin.top).attr("y2", H - margin.bottom).style("opacity", 0);
  var dots = svg.append("g").selectAll("circle").data(series).enter().append("circle")
    .attr("class", "ml-dot").attr("r", 4.5)
    .style("fill", function (d) { return COLORS[d.name]; })
    .style("opacity", 0);

  var yearList = d3.set(allYears).values().map(Number).sort(d3.ascending);

  svg.append("rect").attr("class", "ml-hit")
    .attr("x", margin.left).attr("y", margin.top).attr("width", innerW).attr("height", innerH)
    .on("mousemove", function () {
      var yr = Math.round(x.invert(d3.mouse(this)[0]));
      /* snap to the closest year that has any data */
      var best = yearList.reduce(function (p, c) { return Math.abs(c - yr) < Math.abs(p - yr) ? c : p; });
      rule.attr("x1", x(best)).attr("x2", x(best)).style("opacity", 1);
      dots.each(function (s) {
        var d = s.byYear.get(best);
        d3.select(this).style("opacity", d ? 1 : 0)
          .attr("cx", x(best)).attr("cy", d ? y(d.price) : 0);
      });
      var rows = series.slice().reverse().filter(function (s) { return s.byYear.has(best); })
        .map(function (s) {
          return '<i class="ml-swatch" style="background:' + COLORS[s.name] + '"></i>' + s.name +
            " <strong>" + fmtUsd(s.byYear.get(best).price) + "</strong>";
        });
      tip.show("<strong>" + best + "</strong> <span>per terabyte</span><br>" + rows.join("<br>"));
    })
    .on("mouseout", function () { rule.style("opacity", 0); dots.style("opacity", 0); tip.hide(); });

  /* ---------------------------------------------------------- enter anim */
  paths.each(function () {
    var len = this.getTotalLength();
    d3.select(this).attr("stroke-dasharray", len + " " + len).attr("stroke-dashoffset", len);
  });

  ChartStage.onEnter("memory", function () {
    var dur = ChartStage.reducedMotion ? 0 : 1400;
    paths.transition().duration(dur).ease("cubic-in-out")
      .attr("stroke-dashoffset", 0)
      .each("end", function () { d3.select(this).attr("stroke-dasharray", null); });
    endLabels.transition().delay(dur).duration(300).style("opacity", 1);
    note.transition().delay(ChartStage.reducedMotion ? 0 : 200).duration(300).style("opacity", 1);
    note2.transition().delay(dur).duration(300).style("opacity", 1);
  });
})();
