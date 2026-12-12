/* ==========================================================================
   Dot map: global rare earth element occurrences (USGS) on an Equal Earth
   projection, with a linked stacked bar chart of the top countries (D3 v3).
   - Colour by production status (default) or by deposit type.
   - Legend items filter categories; hovering a country bar highlights its sites.
   - Drag to pan, double-click or the +/- buttons to zoom.
   Country outlines: world-atlas countries-110m TopoJSON, loaded from
   data/geo/countries-110m.json if present, otherwise from the jsDelivr CDN.
   Needs: d3.v3, `reePoints`, `ChartPalette`, `ChartStage`, `createTooltip`.
   ========================================================================== */
(function () {
  "use strict";

  var svg = d3.select("#ree-map");
  if (svg.empty() || typeof reePoints === "undefined") return;

  var GEO_LOCAL = "data/geo/countries-110m.json";
  var GEO_CDN = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

  /* ------------------------------------------------------------ categories */
  var C = function (name, fallback) { return ChartPalette.cssVar(name, fallback); };

  var MODES = {
    status: {
      field: 3,
      keys: reePoints.statuses,
      labels: { producing: "Producing", past: "Past producer", none: "No production", unknown: "Not known" },
      colors: {
        producing: C("--pop-coral", "#FF6B6B"),
        past:      C("--pop-yellow", "#FFD23F"),
        none:      C("--neutral-mid", "#9A9A9A"),
        unknown:   C("--surface", "#FFFFFF")
      }
    },
    type: {
      field: 2,
      keys: reePoints.types,
      labels: {
        placer: "Placer (mineral sands)", carbonatite: "Carbonatite", alkaline: "Alkaline igneous",
        igneous: "Other igneous", weathering: "Weathering (bauxite, supergene)", other: "Other / unclassified"
      },
      colors: {
        placer:      C("--pop-yellow", "#FFD23F"),
        carbonatite: C("--pop-coral", "#FF6B6B"),
        alkaline:    C("--pop-lavender", "#B8A9FA"),
        igneous:     C("--pop-blue", "#74B9FF"),
        weathering:  C("--pop-green", "#88D498"),
        other:       C("--neutral-mid", "#9A9A9A")
      }
    }
  };

  var points = reePoints.points.map(function (r) {
    return {
      lon: r[0], lat: r[1],
      type: reePoints.types[r[2]], status: reePoints.statuses[r[3]],
      name: r[4], country: r[5]
    };
  });

  var countrySiteCounts = {};
  points.forEach(function (d) {
    countrySiteCounts[d.country] = (countrySiteCounts[d.country] || 0) + 1;
  });
  var countryRadius = d3.scale.sqrt()
    .domain([1, d3.max(points, function (d) { return countrySiteCounts[d.country]; })])
    .range([1.2, 4]);

  var mode = "status";
  var hidden = {};          /* category key -> true when filtered out */
  var focusCountry = null;
  var hoveredCountry = null;
  var pinnedCountry = null;
  var zoomK = 1;

  function catOf(d) { return mode === "status" ? d.status : d.type; }
  function isVisible(d) { return !hidden[catOf(d)]; }

  /* ------------------------------------------------------------ layout */
  var W = ChartStage.w;   /* 640 */
  var H = ChartStage.h;   /* 480 */
  var MAP_H = 300;
  var BAR_TOP = MAP_H + 34;
  svg.attr("viewBox", "0 0 " + W + " " + H);

  /* ------------------------------------------------ Equal Earth projection */
  /* d3 v3 has no Equal Earth, so we define the raw projection
     (Šavrič, Patterson & Jenny 2018). It is equal-area, so dot density
     compares fairly between high and low latitudes. */
  var A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
  function equalEarthRaw(lambda, phi) {
    var l = Math.asin(M * Math.sin(phi)), l2 = l * l, l6 = l2 * l2 * l2;
    return [
      lambda * Math.cos(l) / (M * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2))),
      l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2))
    ];
  }

  /* Fit longitudes -180..180 and latitudes -57..84 (crops Antarctica) into the map box */
  var LAT_TOP = 84, LAT_BOTTOM = -57, PAD = 6;
  var rad = Math.PI / 180;
  var xMax = equalEarthRaw(Math.PI, 0)[0];
  var yTop = equalEarthRaw(0, LAT_TOP * rad)[1];
  var yBot = equalEarthRaw(0, LAT_BOTTOM * rad)[1];
  var k = Math.min((W - 2 * PAD) / (2 * xMax), (MAP_H - 2 * PAD) / (yTop - yBot));

  var projection = d3.geo.projection(equalEarthRaw)
    .scale(k)
    .translate([W / 2, PAD + yTop * k + ((MAP_H - 2 * PAD) - (yTop - yBot) * k) / 2])
    .precision(0.3);
  var path = d3.geo.path().projection(projection);

  /* ------------------------------------------------------------ map layers */
  var defs = svg.append("defs");
  defs.append("clipPath").attr("id", "ree-map-clip")
    .append("rect").attr("width", W).attr("height", MAP_H);

  var mapFrame = svg.append("g").attr("class", "rm-frame").attr("clip-path", "url(#ree-map-clip)");
  mapFrame.append("rect").attr("class", "rm-bg").attr("width", W).attr("height", MAP_H);
  var zoomLayer = mapFrame.append("g").attr("class", "rm-zoom");

  zoomLayer.append("path").datum({ type: "Sphere" }).attr("class", "rm-sphere").attr("d", path);
  zoomLayer.append("path").datum(d3.geo.graticule().step([30, 30])()).attr("class", "rm-graticule").attr("d", path);
  var landG = zoomLayer.append("g").attr("class", "rm-land");
  var dotsG = zoomLayer.append("g").attr("class", "rm-dots");

  var loading = svg.append("text").attr("class", "rm-status")
    .attr("x", W / 2).attr("y", MAP_H / 2).attr("text-anchor", "middle")
    .text("Loading world map…");

  svg.append("line").attr("class", "rm-divider")
    .attr("x1", 0).attr("x2", W).attr("y1", MAP_H).attr("y2", MAP_H);

  /* ------------------------------------------------------------ dots */
  var tip = createTooltip();

  points.forEach(function (d) { d.xy = projection([d.lon, d.lat]); });

  var dots = dotsG.selectAll("circle").data(points).enter().append("circle")
    .attr("class", "rm-dot")
    .attr("cx", function (d) { return d.xy[0]; })
    .attr("cy", function (d) { return d.xy[1]; })
    .on("mouseover", function (d) {
      d3.select(this).classed("is-hot", true);
      tip.show("<strong>" + d.name + "</strong><br>" + d.country + "<br>" +
        "<span>Type</span> " + MODES.type.labels[d.type] + "<br>" +
        "<span>Status</span> " + MODES.status.labels[d.status]);
    })
    .on("mousemove", tip.move)
    .on("mouseout", function () { d3.select(this).classed("is-hot", false); tip.hide(); });

  /* ------------------------------------------------------------ bar chart */
  var TOP_N = 10;
  var barsG = svg.append("g").attr("class", "rm-bars");
  var barTitle = svg.append("text").attr("class", "rm-bar-title")
    .attr("x", 0).attr("y", MAP_H + 22);

  var countries = d3.nest().key(function (d) { return d.country; }).entries(points)
    .sort(function (a, b) { return d3.descending(a.values.length, b.values.length); })
    .slice(0, TOP_N);

  var colW = W / TOP_N;
  var barMaxH = H - BAR_TOP - 34;
  var yBar = d3.scale.linear()
    .domain([0, d3.max(countries, function (c) { return c.values.length; })])
    .range([0, barMaxH]);
  var baseY = BAR_TOP + barMaxH;

  var cols = barsG.selectAll("g.rm-col").data(countries).enter().append("g")
    .attr("class", "rm-col")
    .attr("role", "button")
    .attr("tabindex", 0)
    .attr("aria-label", function (c) { return "Highlight sites in " + c.key; })
    .attr("transform", function (c, i) { return "translate(" + (i * colW) + ",0)"; })
    .on("mouseenter", function (c) {
      hoveredCountry = c.key;
      updateFocus();
      var counts = countBy(c.values);
      var keys = MODES[mode].keys;
      tip.show("<strong>" + c.key + "</strong> · " + c.values.length + " sites<br>" +
        keys.map(function (k) {
          return "<span>" + MODES[mode].labels[k] + "</span> " + (counts[k] || 0);
        }).join("<br>"));
    })
    .on("mousemove", tip.move)
    .on("mouseleave", function () { hoveredCountry = null; updateFocus(); tip.hide(); })
    .on("click", togglePinnedCountry)
    .on("keydown", function (c) {
      if (d3.event.key === "Enter" || d3.event.key === " ") {
        d3.event.preventDefault();
        togglePinnedCountry(c);
      }
    });

  cols.append("rect").attr("class", "rm-col-hit")
    .attr("x", 0).attr("width", colW).attr("y", BAR_TOP - 4).attr("height", H - BAR_TOP + 4);

  cols.append("text").attr("class", "rm-col-label")
    .attr("x", colW / 2).attr("y", baseY + 14).attr("text-anchor", "middle")
    .text(function (c) { return shortName(c.key); });
  cols.append("text").attr("class", "rm-col-total")
    .attr("x", colW / 2).attr("text-anchor", "middle");

  function shortName(n) {
    return ({ "Russian Federation": "Russia", "United States": "USA", "South Africa": "S. Africa" })[n] || n;
  }

  function countBy(values) {
    var out = {};
    values.forEach(function (d) { var key = catOf(d); out[key] = (out[key] || 0) + 1; });
    return out;
  }

  function renderBars(animate) {
    var m = MODES[mode];
    var dur = animate && !ChartStage.reducedMotion ? 500 : 0;
    barTitle.text("Top " + TOP_N + " countries by number of sites, split by " +
      (mode === "status" ? "production status" : "deposit type"));

    cols.each(function (c) {
      var counts = countBy(c.values);
      var y0 = baseY;
      var segs = m.keys.map(function (key) {
        var n = hidden[key] ? 0 : (counts[key] || 0);
        var seg = { key: key, n: n, y: y0 - yBar(n), h: yBar(n) };
        y0 -= seg.h;
        return seg;
      });
      var bw = colW * 0.56;
      var rects = d3.select(this).selectAll("rect.rm-seg").data(segs, function (s) { return s.key; });
      rects.enter().append("rect").attr("class", "rm-seg")
        .attr("x", (colW - bw) / 2).attr("width", bw)
        .attr("y", baseY).attr("height", 0);
      rects.exit().remove();
      rects.style("fill", function (s) { return m.colors[s.key]; })
        .transition().duration(dur)
        .attr("y", function (s) { return s.y; })
        .attr("height", function (s) { return s.h; })
        .style("stroke-width", function (s) { return s.h > 0 ? null : 0; });

      var shown = d3.sum(segs, function (s) { return s.n; });
      d3.select(this).select(".rm-col-total")
        .transition().duration(dur)
        .attr("y", y0 - 5)
        .text(shown);
    });
  }

  /* ------------------------------------------------------------ dot styling */
  function styleDots() {
    var m = MODES[mode];
    dots
      .style("fill", function (d) { return m.colors[catOf(d)]; })
      .attr("r", function (d) { return countryRadius(countrySiteCounts[d.country]) / Math.sqrt(zoomK); })
      .style("display", function (d) { return isVisible(d) ? null : "none"; });
    /* producers on top in status mode */
    if (mode === "status") {
      dots.sort(function (a, b) {
        return d3.descending(reePoints.statuses.indexOf(a.status), reePoints.statuses.indexOf(b.status));
      });
    }
    updateFocus();
  }

  function updateFocus() {
    focusCountry = hoveredCountry || pinnedCountry;
    dots.classed("is-dim", function (d) { return focusCountry !== null && d.country !== focusCountry; });
    dots.classed("is-focus", function (d) { return focusCountry !== null && d.country === focusCountry; });
    cols.classed("is-dim", function (c) { return focusCountry !== null && c.key !== focusCountry; });
    cols.classed("is-selected", function (c) { return c.key === pinnedCountry; })
      .attr("aria-pressed", function (c) { return String(c.key === pinnedCountry); });
  }

  function togglePinnedCountry(c) {
    pinnedCountry = pinnedCountry === c.key ? null : c.key;
    updateFocus();
  }

  /* ------------------------------------------------------------ legend & tabs */
  var legend = d3.select("#ree-legend");

  function renderLegend() {
    var m = MODES[mode];
    var items = legend.selectAll("button").data(m.keys, function (k) { return mode + k; });
    items.exit().remove();
    items.enter().append("button").attr("type", "button").attr("class", "legend__key rm-legend-item")
      .on("click", function (key) {
        hidden[key] = !hidden[key];
        /* never allow everything to be hidden */
        if (m.keys.every(function (k2) { return hidden[k2]; })) hidden[key] = false;
        renderLegend();
        styleDots();
        renderBars(true);
      });
    items
      .classed("is-off", function (key) { return !!hidden[key]; })
      .attr("aria-pressed", function (key) { return String(!hidden[key]); })
      .html(function (key) {
        var n = points.filter(function (d) { return catOf(d) === key; }).length;
        return '<i style="background:' + m.colors[key] + '"></i>' + m.labels[key] +
          ' <span class="rm-legend-n">' + d3.format(",")(n) + "</span>";
      });
    items.order();
  }

  d3.selectAll("#ree-tabs button").on("click", function () {
    var next = this.getAttribute("data-mode");
    if (next === mode) return;
    mode = next;
    hidden = {};
    d3.selectAll("#ree-tabs button")
      .classed("is-active", function () { return this.getAttribute("data-mode") === mode; })
      .attr("aria-pressed", function () { return String(this.getAttribute("data-mode") === mode); });
    renderLegend();
    styleDots();
    renderBars(true);
  });

  /* ------------------------------------------------------------ zoom & pan */
  var zoom = d3.behavior.zoom()
    .scaleExtent([1, 8])
    .on("zoom", function () {
      var t = clampTranslate(zoom.translate(), zoom.scale());
      zoom.translate(t);
      zoomK = zoom.scale();
      zoomLayer.attr("transform", "translate(" + t + ")scale(" + zoomK + ")");
      styleDots();
    });

  function clampTranslate(t, s) {
    return [
      Math.min(0, Math.max(W * (1 - s), t[0])),
      Math.min(0, Math.max(MAP_H * (1 - s), t[1]))
    ];
  }

  mapFrame.call(zoom)
    .on("wheel.zoom", null)       /* keep page scrolling working: no wheel zoom */
    .on("mousewheel.zoom", null)
    .on("DOMMouseScroll.zoom", null);

  function zoomBy(factor) {
    var s0 = zoom.scale();
    var s1 = Math.max(1, Math.min(8, s0 * factor));
    var c = [W / 2, MAP_H / 2];
    var t0 = zoom.translate();
    var t1 = [c[0] - (c[0] - t0[0]) * s1 / s0, c[1] - (c[1] - t0[1]) * s1 / s0];
    zoom.scale(s1).translate(t1);
    mapFrame.transition().duration(ChartStage.reducedMotion ? 0 : 400).call(zoom.event);
  }

  d3.select("#ree-zoom-in").on("click", function () { zoomBy(2); });
  d3.select("#ree-zoom-out").on("click", function () { zoomBy(0.5); });
  d3.select("#ree-zoom-reset").on("click", function () {
    zoom.scale(1).translate([0, 0]);
    mapFrame.transition().duration(ChartStage.reducedMotion ? 0 : 400).call(zoom.event);
  });

  /* ------------------------------------------------------------ TopoJSON */
  /* Minimal TopoJSON -> GeoJSON decoder (Polygon / MultiPolygon only),
     so the page needs no extra library. */
  function topoFeatures(topo, objectName) {
    var tf = topo.transform;
    var arcs = topo.arcs.map(function (arc) {
      var x = 0, y = 0;
      return arc.map(function (p) {
        if (!tf) return [p[0], p[1]];
        x += p[0]; y += p[1];
        return [x * tf.scale[0] + tf.translate[0], y * tf.scale[1] + tf.translate[1]];
      });
    });
    function ring(indexes) {
      var pts = [];
      indexes.forEach(function (i, n) {
        var a = i < 0 ? arcs[~i].slice().reverse() : arcs[i];
        pts = pts.concat(n ? a.slice(1) : a);
      });
      return pts;
    }
    return topo.objects[objectName].geometries
      .filter(function (g) { return g.type === "Polygon" || g.type === "MultiPolygon"; })
      .map(function (g) {
        return {
          type: "Feature",
          id: g.id,
          properties: g.properties || {},
          geometry: {
            type: g.type,
            coordinates: g.type === "Polygon"
              ? g.arcs.map(ring)
              : g.arcs.map(function (poly) { return poly.map(ring); })
          }
        };
      });
  }

  function drawLand(topo) {
    loading.remove();
    landG.selectAll("path")
      .data(topoFeatures(topo, "countries"))
      .enter().append("path")
      .attr("class", "rm-country")
      .attr("d", path);
  }

  d3.json(GEO_LOCAL, function (err, topo) {
    if (!err && topo) return drawLand(topo);
    d3.json(GEO_CDN, function (err2, topo2) {
      if (!err2 && topo2) return drawLand(topo2);
      loading.text("World outlines could not be loaded (offline?) — the sites are still shown.");
    });
  });

  /* ------------------------------------------------------------ init */
  renderLegend();
  styleDots();
  renderBars(false);

  ChartStage.onEnter("reemap", function () {
    var dur = ChartStage.reducedMotion ? 0 : 900;
    dots.style("opacity", 0)
      .transition().duration(dur)
      .delay(function (d) { return ChartStage.reducedMotion ? 0 : (d.lon + 180) * 2.5; })
      .style("opacity", null);
    renderBars(true);
  });
})();