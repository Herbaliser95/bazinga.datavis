/* ==========================================================================
   Horizontal bar chart: cumulative number of large-scale AI systems by
   country (Top 10), with a year slider (D3 v3).
   Needs: d3.v3, `ChartPalette`, `ChartStage`, and `createTooltip` loaded before this file.
   ========================================================================== */
(function () {
  "use strict";

  var svg = d3.select("#bar-chart");
  if (svg.empty()) return;

  /* ------------------------------------------------------------ raw data */
  var largeScaleAI = [{"Entity":"Australia","Year":2019,"systems":0},{"Entity":"Australia","Year":2020,"systems":0},{"Entity":"Australia","Year":2021,"systems":0},{"Entity":"Australia","Year":2022,"systems":0},{"Entity":"Australia","Year":2023,"systems":0},{"Entity":"Australia","Year":2024,"systems":1},{"Entity":"Australia","Year":2025,"systems":1},{"Entity":"Bulgaria","Year":2019,"systems":0},{"Entity":"Bulgaria","Year":2020,"systems":0},{"Entity":"Bulgaria","Year":2021,"systems":0},{"Entity":"Bulgaria","Year":2022,"systems":0},{"Entity":"Bulgaria","Year":2023,"systems":0},{"Entity":"Bulgaria","Year":2024,"systems":0},{"Entity":"Bulgaria","Year":2025,"systems":1},{"Entity":"Canada","Year":2019,"systems":0},{"Entity":"Canada","Year":2020,"systems":0},{"Entity":"Canada","Year":2021,"systems":0},{"Entity":"Canada","Year":2022,"systems":0},{"Entity":"Canada","Year":2023,"systems":2},{"Entity":"Canada","Year":2024,"systems":5},{"Entity":"Canada","Year":2025,"systems":7},{"Entity":"China","Year":2019,"systems":0},{"Entity":"China","Year":2020,"systems":0},{"Entity":"China","Year":2021,"systems":3},{"Entity":"China","Year":2022,"systems":5},{"Entity":"China","Year":2023,"systems":53},{"Entity":"China","Year":2024,"systems":112},{"Entity":"China","Year":2025,"systems":194},{"Entity":"Finland","Year":2019,"systems":0},{"Entity":"Finland","Year":2020,"systems":0},{"Entity":"Finland","Year":2021,"systems":0},{"Entity":"Finland","Year":2022,"systems":0},{"Entity":"Finland","Year":2023,"systems":1},{"Entity":"Finland","Year":2024,"systems":2},{"Entity":"Finland","Year":2025,"systems":2},{"Entity":"France","Year":2019,"systems":0},{"Entity":"France","Year":2020,"systems":0},{"Entity":"France","Year":2021,"systems":0},{"Entity":"France","Year":2022,"systems":2},{"Entity":"France","Year":2023,"systems":7},{"Entity":"France","Year":2024,"systems":17},{"Entity":"France","Year":2025,"systems":20},{"Entity":"Germany","Year":2019,"systems":0},{"Entity":"Germany","Year":2020,"systems":0},{"Entity":"Germany","Year":2021,"systems":0},{"Entity":"Germany","Year":2022,"systems":2},{"Entity":"Germany","Year":2023,"systems":2},{"Entity":"Germany","Year":2024,"systems":3},{"Entity":"Germany","Year":2025,"systems":4},{"Entity":"Hong Kong","Year":2019,"systems":0},{"Entity":"Hong Kong","Year":2020,"systems":0},{"Entity":"Hong Kong","Year":2021,"systems":0},{"Entity":"Hong Kong","Year":2022,"systems":1},{"Entity":"Hong Kong","Year":2023,"systems":3},{"Entity":"Hong Kong","Year":2024,"systems":5},{"Entity":"Hong Kong","Year":2025,"systems":7},{"Entity":"Israel","Year":2019,"systems":0},{"Entity":"Israel","Year":2020,"systems":0},{"Entity":"Israel","Year":2021,"systems":1},{"Entity":"Israel","Year":2022,"systems":1},{"Entity":"Israel","Year":2023,"systems":3},{"Entity":"Israel","Year":2024,"systems":4},{"Entity":"Israel","Year":2025,"systems":4},{"Entity":"Japan","Year":2019,"systems":0},{"Entity":"Japan","Year":2020,"systems":0},{"Entity":"Japan","Year":2021,"systems":0},{"Entity":"Japan","Year":2022,"systems":0},{"Entity":"Japan","Year":2023,"systems":3},{"Entity":"Japan","Year":2024,"systems":4},{"Entity":"Japan","Year":2025,"systems":4},{"Entity":"Poland","Year":2019,"systems":0},{"Entity":"Poland","Year":2020,"systems":0},{"Entity":"Poland","Year":2021,"systems":0},{"Entity":"Poland","Year":2022,"systems":0},{"Entity":"Poland","Year":2023,"systems":0},{"Entity":"Poland","Year":2024,"systems":0},{"Entity":"Poland","Year":2025,"systems":1},{"Entity":"Russia","Year":2019,"systems":0},{"Entity":"Russia","Year":2020,"systems":0},{"Entity":"Russia","Year":2021,"systems":0},{"Entity":"Russia","Year":2022,"systems":1},{"Entity":"Russia","Year":2023,"systems":2},{"Entity":"Russia","Year":2024,"systems":3},{"Entity":"Russia","Year":2025,"systems":4},{"Entity":"Saudi Arabia","Year":2019,"systems":0},{"Entity":"Saudi Arabia","Year":2020,"systems":0},{"Entity":"Saudi Arabia","Year":2021,"systems":0},{"Entity":"Saudi Arabia","Year":2022,"systems":0},{"Entity":"Saudi Arabia","Year":2023,"systems":0},{"Entity":"Saudi Arabia","Year":2024,"systems":2},{"Entity":"Saudi Arabia","Year":2025,"systems":2},{"Entity":"Singapore","Year":2019,"systems":0},{"Entity":"Singapore","Year":2020,"systems":0},{"Entity":"Singapore","Year":2021,"systems":0},{"Entity":"Singapore","Year":2022,"systems":0},{"Entity":"Singapore","Year":2023,"systems":1},{"Entity":"Singapore","Year":2024,"systems":1},{"Entity":"Singapore","Year":2025,"systems":2},{"Entity":"South Korea","Year":2019,"systems":0},{"Entity":"South Korea","Year":2020,"systems":0},{"Entity":"South Korea","Year":2021,"systems":3},{"Entity":"South Korea","Year":2022,"systems":3},{"Entity":"South Korea","Year":2023,"systems":11},{"Entity":"South Korea","Year":2024,"systems":14},{"Entity":"South Korea","Year":2025,"systems":18},{"Entity":"Switzerland","Year":2019,"systems":0},{"Entity":"Switzerland","Year":2020,"systems":0},{"Entity":"Switzerland","Year":2021,"systems":0},{"Entity":"Switzerland","Year":2022,"systems":0},{"Entity":"Switzerland","Year":2023,"systems":0},{"Entity":"Switzerland","Year":2024,"systems":0},{"Entity":"Switzerland","Year":2025,"systems":2},{"Entity":"Ukraine","Year":2019,"systems":0},{"Entity":"Ukraine","Year":2020,"systems":0},{"Entity":"Ukraine","Year":2021,"systems":0},{"Entity":"Ukraine","Year":2022,"systems":0},{"Entity":"Ukraine","Year":2023,"systems":0},{"Entity":"Ukraine","Year":2024,"systems":0},{"Entity":"Ukraine","Year":2025,"systems":1},{"Entity":"United Arab Emirates","Year":2019,"systems":0},{"Entity":"United Arab Emirates","Year":2020,"systems":0},{"Entity":"United Arab Emirates","Year":2021,"systems":0},{"Entity":"United Arab Emirates","Year":2022,"systems":0},{"Entity":"United Arab Emirates","Year":2023,"systems":3},{"Entity":"United Arab Emirates","Year":2024,"systems":7},{"Entity":"United Arab Emirates","Year":2025,"systems":8},{"Entity":"United Kingdom","Year":2019,"systems":1},{"Entity":"United Kingdom","Year":2020,"systems":1},{"Entity":"United Kingdom","Year":2021,"systems":2},{"Entity":"United Kingdom","Year":2022,"systems":4},{"Entity":"United Kingdom","Year":2023,"systems":5},{"Entity":"United Kingdom","Year":2024,"systems":8},{"Entity":"United Kingdom","Year":2025,"systems":8},{"Entity":"United States","Year":2019,"systems":0},{"Entity":"United States","Year":2020,"systems":2},{"Entity":"United States","Year":2021,"systems":4},{"Entity":"United States","Year":2022,"systems":27},{"Entity":"United States","Year":2023,"systems":74},{"Entity":"United States","Year":2024,"systems":155},{"Entity":"United States","Year":2025,"systems":221}];

  /* ------------------------------------------------------------- data prep */
  var data = largeScaleAI;
  var value = {};
  data.forEach(function (d) { (value[d.Entity] = value[d.Entity] || {})[d.Year] = d.systems; });

  var countries = Object.keys(value);
  var yearExtent = d3.extent(data, function (d) { return d.Year; });
  var years = d3.range(yearExtent[0], yearExtent[1] + 1); 
  var maxValue = d3.max(data, function (d) { return d.systems; });
  var N = ChartStage.rows;

  function valueOf(country, year) { return value[country][year] || 0; }

  function topCountries(year) {
    return countries.slice().sort(function (a, b) {
      return d3.descending(valueOf(a, year), valueOf(b, year)) || d3.ascending(a, b);
    }).slice(0, N);
  }

  /* ------------------------------------------------------------ dimensions */
  var W = ChartStage.w; 
  var H = ChartStage.h;
  var margin = { top: 8, right: 44, bottom: 22, left: 156 }; 
  svg.attr("viewBox", "0 0 " + W + " " + H);

  var innerW = W - margin.left - margin.right;
  var innerH = H - margin.top - margin.bottom;

  var x = d3.scale.linear().domain([0, maxValue]).range([0, innerW]);
  var y = d3.scale.ordinal().domain(d3.range(N)).rangeBands([margin.top, H - margin.bottom], 0.24);

  var DURATION = 700;
  var COLOR = ChartPalette.bars.default;
  var COLOR_TOP = ChartPalette.bars.leader;

  /* --------------------------------------------------------------- tooltip */
  var tip = createTooltip();
  svg.on("mouseleave", tip.hide);

  function showTip(country) {
    tip.show(
      "<strong>" + country + "</strong> &middot; " + currentYear + "<br>" +
      valueOf(country, currentYear) + " <span>large-scale AI systems</span>"
    );
  }

  /* ------------------------------------------------------------- grid/axis */
  var xGrid = d3.svg.axis().scale(x).orient("bottom").ticks(5).tickSize(-innerH, 0)
    .tickFormat(function () { return ""; });
  var xAxis = d3.svg.axis().scale(x).orient("bottom").ticks(5).tickSize(3, 0);

  svg.append("g").attr("class", "grid")
    .attr("transform", "translate(" + margin.left + "," + (H - margin.bottom) + ")")
    .call(xGrid);
  svg.append("g").attr("class", "axis")
    .attr("transform", "translate(" + margin.left + "," + (H - margin.bottom) + ")")
    .call(xAxis);

  /* ------------------------------------------------------------- bar rows */
  var currentYear = years[years.length - 1];
  var rowsG = svg.append("g").attr("class", "bar-rows");
  var hasEntered = false;

  svg.append("line").attr("class", "bar-axis")
    .attr("x1", margin.left).attr("x2", margin.left)
    .attr("y1", margin.top).attr("y2", H - margin.bottom);

  /* ---------------------------------------------------------------- update */
  function update(year, animate) {
    currentYear = year;
    var ranked = topCountries(year);
    var leader = ranked[0];

    var sel = rowsG.selectAll("g.bar-row").data(ranked, function (d) { return d; });

    var enter = sel.enter().append("g")
      .attr("class", "bar-row")
      .attr("transform", function (d, i) { return "translate(0," + y(i) + ")"; })
      .on("mouseover", function (d) { this.parentNode.appendChild(this); showTip(d); })
      .on("mousemove", tip.move)
      .on("mouseout", tip.hide);

    enter.append("rect").attr("class", "bar-hit")
      .attr("x", 0).attr("width", W).attr("height", y.rangeBand());

    enter.append("text").attr("class", "bar-label")
      .attr("x", margin.left - 8).attr("y", y.rangeBand() / 2).attr("dy", "0.35em")
      .attr("text-anchor", "end")
      .text(function (d) { return d; });

    enter.append("rect").attr("class", "bar chart-hover")
      .attr("x", margin.left).attr("y", 0)
      .attr("height", y.rangeBand())
      .attr("width", 0);

    enter.append("text").attr("class", "bar-val")
      .attr("y", y.rangeBand() / 2).attr("dy", "0.35em")
      .attr("x", margin.left + 6);

    var exit = sel.exit();
    if (animate && hasEntered) {
      exit.transition().duration(DURATION / 2).style("opacity", 0).remove();
    } else {
      exit.remove();
    }

    var rowT = (animate && hasEntered) ? sel.transition().duration(DURATION).ease("cubic-in-out") : sel;
    rowT.attr("transform", function (d, i) { return "translate(0," + y(i) + ")"; });

    var barSel = sel.select(".bar")
      .style("fill", function (d) { return d === leader ? COLOR_TOP : COLOR; });

    var valSel = sel.select(".bar-val")
      .text(function (d) { return valueOf(d, year); });

    if (!hasEntered) {
      barSel.attr("width", 0);
      valSel.attr("x", margin.left + 6);
    } else {
      var barT = animate ? barSel.transition().duration(DURATION).ease("cubic-in-out") : barSel;
      barT.attr("width", function (d) { return x(valueOf(d, year)); });

      var valT = animate ? valSel.transition().duration(DURATION).ease("cubic-in-out") : valSel;
      valT.attr("x", function (d) { return margin.left + x(valueOf(d, year)) + 6; });
    }

    sel.classed("bar-zero", function (d) { return valueOf(d, year) === 0; });

    d3.select("#bar-year").text(year);
    slider.property("value", year);
    slider.attr("aria-valuetext", String(year));
    ticks.classed("is-active", function (d) { return d === year; });
  }

  /* ---------------------------------------------------------- year slider */
  var slider = d3.select("#bar-year-slider")
    .attr("min", years[0]).attr("max", years[years.length - 1]).attr("step", 1)
    .property("value", currentYear);

  var ticks = d3.select("#bar-ticks").selectAll("span").data(years).enter().append("span")
    .text(function (d) { return d; })
    .on("click", function (d) { update(d, true); });

  slider.on("input", function () { update(+this.value, true); });

  update(currentYear, false);

  ChartStage.onEnter("bars", function () {
    hasEntered = true;
    var dur = ChartStage.reducedMotion ? 0 : DURATION;
    var ranked = topCountries(currentYear);
    var posMap = {};
    ranked.forEach(function (c, i) { posMap[c] = i; });

    rowsG.selectAll("g.bar-row").select(".bar")
      .transition().duration(dur)
      .delay(function (d) { return ChartStage.reducedMotion ? 0 : (posMap[d] || 0) * 40; })
      .ease("cubic-out")
      .attr("width", function (d) { return x(valueOf(d, currentYear)); });

    rowsG.selectAll("g.bar-row").select(".bar-val")
      .transition().duration(dur)
      .delay(function (d) { return ChartStage.reducedMotion ? 0 : (posMap[d] || 0) * 40; })
      .ease("cubic-out")
      .attr("x", function (d) { return margin.left + x(valueOf(d, currentYear)) + 6; });
  });
})();
