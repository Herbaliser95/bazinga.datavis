/* ==========================================================================
   Waffle chart: AI chip component cost shares across quarters (D3 v3)
   Needs: d3.v3, global `chipCosts`, `ChartPalette`, `ChartStage`, and `createTooltip`.
   ========================================================================== */
(function () {
  "use strict";

  var waffle = d3.select("#waffle");
  if (waffle.empty() || typeof chipCosts === "undefined") return;

  var W = ChartStage.w;
  var H = ChartStage.h;
  waffle.attr("viewBox", "0 0 " + W + " " + H);

  var colors = ChartPalette.waffle;
  var keys = Object.keys(colors);
  var descriptions = {
    Memory: "High-bandwidth memory that stores data close to the processor.",
    Logic: "The processor silicon that performs the chip's computations.",
    Packaging: "Materials and processes that connect and enclose chip components.",
    Auxiliary: "Other supporting components included in the cost estimate."
  };
  var timeline = d3.select("#timeline").attr("max", chipCosts.length - 1);
  var tip = createTooltip();
  waffle.on("mouseleave", tip.hide);

  /* 10x10 waffle grid centered in 640x480 stage: 41px cells + 4px gap = 446px side */
  var cellSize = 41;
  var cellGap = 4;
  var step = cellSize + cellGap;
  var gridSide = 10 * step - cellGap;
  var offsetX = (W - gridSide) / 2;
  var offsetY = (H - gridSide) / 2;

  var cellKeys = new Array(100);
  var currentRow = chipCosts[0];
  var hoveredKey = null;

  function categoryTooltip(key) {
    return "<strong>" + key + ": " + currentRow[key].toFixed(2) + "%</strong><br><span>" +
      descriptions[key] + "</span>";
  }

  function applyCategoryHighlight(activeKey) {
    hoveredKey = activeKey || null;
    cells
      .classed("is-dimmed", function (i) { return hoveredKey !== null && cellKeys[i] !== hoveredKey; })
      .classed("is-group", function (i) { return hoveredKey !== null && cellKeys[i] === hoveredKey; });

    legend
      .classed("is-highlighted", function (k) { return hoveredKey !== null && k === hoveredKey; })
      .classed("is-dimmed", function (k) { return hoveredKey !== null && k !== hoveredKey; });
  }

  var cells = waffle.selectAll("rect").data(d3.range(100)).enter().append("rect")
    .attr("class", "wf-cell chart-hover")
    .attr("x", function (i) { return offsetX + (i % 10) * step; })
    .attr("y", function (i) { return offsetY + Math.floor(i / 10) * step; })
    .attr("width", cellSize)
    .attr("height", cellSize)
    .on("mouseover", function (i) {
      this.parentNode.appendChild(this);
      var k = cellKeys[i];
      applyCategoryHighlight(k);
      tip.show(categoryTooltip(k));
    })
    .on("mousemove", function (i) {
      var k = cellKeys[i];
      tip.show(categoryTooltip(k));
    })
    .on("mouseout", function () {
      applyCategoryHighlight(null);
      tip.hide();
    });

  /* Quarter ticks */
  var ticks = d3.select("#ticks").selectAll("span").data(chipCosts).enter().append("span")
    .text(function (d) { return d.quarter.slice(0, 2) + " '" + d.quarter.slice(-2); })
    .on("click", function (d, i) {
      timeline.property("value", i);
      updateAllCharts();
    });

  /* Shared legend component (also triggers category highlight on hover/focus) */
  var legend = d3.select("#legend")
    .selectAll("span").data(keys).enter().append("span")
    .attr("class", "legend__key")
    .attr("tabindex", 0)
    .on("mouseenter", function (k) {
      applyCategoryHighlight(k);
      tip.show(categoryTooltip(k));
    })
    .on("mousemove", function (k) { tip.show(categoryTooltip(k)); })
    .on("mouseleave", function () {
      applyCategoryHighlight(null);
      tip.hide();
    })
    .on("focus", function (k) { applyCategoryHighlight(k); })
    .on("blur", function () { applyCategoryHighlight(null); });

  legend.append("i").style("background", function (key) { return colors[key]; });
  var legendText = legend.append("span");

  function drawWaffle(row) {
    currentRow = row;
    var total = 0;
    var limits = keys.map(function (key) { return (total += row[key]); });

    cells.attr("fill", function (i) {
      var value = (i + 0.5) / 100 * total;
      var index = limits.findIndex(function (limit) { return value <= limit; });
      var k = keys[index < 0 ? keys.length - 1 : index];
      cellKeys[i] = k;
      return colors[k];
    });

    if (hoveredKey) applyCategoryHighlight(hoveredKey);
    legendText.text(function (key) { return key + ": " + row[key].toFixed(2) + "%"; });
  }

  function updateAllCharts() {
    var index = +timeline.property("value");
    var row = chipCosts[index];

    d3.select("#period").text(row.quarter);
    timeline.attr("aria-valuetext", row.quarter);
    ticks.classed("is-active", function (d, i) { return i === index; });

    drawWaffle(row);

    window.dispatchEvent(new CustomEvent("quarterchange", {
      detail: {
        index: index,
        quarter: row.quarter,
        year: row.quarter.slice(-4)
      }
    }));
  }

  timeline.on("input", updateAllCharts);
  updateAllCharts();
})();
