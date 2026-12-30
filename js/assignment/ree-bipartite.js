/* ==========================================================================
   Bipartite network: companies <-> rare earth minerals (D3 v3).
   Hover highlights neighbours, click pins, Esc clears.
   Needs: d3.v3, `reeBipartite`, `ChartPalette`, `ChartStage`, `createTooltip`.
   ========================================================================== */
(function () {
  "use strict";

  var svg = d3.select("#ree-bipartite");
  if (svg.empty() || typeof reeBipartite === "undefined") return;

  var W = 640, H = 480, X1 = 215, X2 = 525, TOP = 30, BOTTOM = 8;
  var colors = ChartPalette.network.countries;
  var ink = ChartPalette.ink(), grey = ChartPalette.network.otherLink;
  var tooltip = createTooltip();
  var producingOnly = false, pinned = null;

  var companyById = {}, mineralById = {};
  reeBipartite.companies.forEach(function (c) { companyById[c.id] = c; });
  reeBipartite.minerals.forEach(function (m) { mineralById[m.id] = m; });

  /* Country colours are fixed from the default view, so they do not change on filter */
  var base = build(false);
  var count = {};
  base.companies.forEach(function (c) { count[c.country] = (count[c.country] || 0) + 1; });
  var top = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }).slice(0, 5);
  function color(country) {
    var i = top.indexOf(country);
    return colors[i < 0 ? 5 : i];
  }

  d3.select("#ree-legend").html(
    top.concat(["Other"]).map(function (k, i) {
      return '<span class="legend__key"><i style="background:' + colors[i] + '"></i>' + k + "</span>";
    }).join("") +
    '<span class="legend__key"><i style="background:' + ink + ';height:4px"></i>Includes a producing site</span>' +
    '<span class="legend__key"><i style="background:' + grey + ';height:4px"></i>No producing site</span>'
  );

  /* All sites: companies with >= 3 sites, minerals shared by >= 3 of them.
     Producing only: minerals shared by >= 2 companies with a producing site. */
  function build(producing) {
    var links = reeBipartite.links.filter(function (l) {
      return producing ? l.producingWeight > 0 : companyById[l.source].sites >= 3;
    });
    var n = {};
    links.forEach(function (l) { n[l.target] = (n[l.target] || 0) + 1; });
    links = links.filter(function (l) { return n[l.target] >= (producing ? 2 : 3); });
    links = links.map(function (l) {
      return { source: l.source, target: l.target, producing: l.producing,
               weight: producing ? l.producingWeight : l.weight };
    });
    function ids(key, lookup) {
      var seen = {};
      links.forEach(function (l) { seen[l[key]] = true; });
      return Object.keys(seen).map(function (id) { return lookup[id]; });
    }
    var g = { companies: ids("source", companyById), minerals: ids("target", mineralById), links: links };
    order(g);
    return g;
  }

  /* Minerals by number of companies; companies by barycentre (fewer crossings) */
  function order(g) {
    var degree = {}, pos = {};
    g.links.forEach(function (l) { degree[l.target] = (degree[l.target] || 0) + 1; });
    g.minerals.sort(function (a, b) { return degree[b.id] - degree[a.id] || d3.ascending(a.name, b.name); });
    g.minerals.forEach(function (m, i) { pos[m.id] = i; });
    var bary = {};
    g.companies.forEach(function (c) {
      var own = g.links.filter(function (l) { return l.source === c.id; });
      bary[c.id] = d3.sum(own, function (l) { return pos[l.target] * l.weight; }) /
                   d3.sum(own, function (l) { return l.weight; });
    });
    g.companies.sort(function (a, b) { return bary[a.id] - bary[b.id] || d3.ascending(a.name, b.name); });
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function short(s) { return s.length > 30 ? s.slice(0, 29) + "…" : s; }

  function highlight(id) {
    var near = {};
    near[id] = true;
    svg.selectAll(".network-link").classed("is-dimmed", function (l) {
      var hit = l.source === id || l.target === id;
      if (hit) { near[l.source] = true; near[l.target] = true; }
      return id !== null && !hit;
    });
    svg.selectAll(".network-node").classed("is-dimmed", function (d) { return id !== null && !near[d.id]; });
  }

  function pin(id) {
    pinned = pinned === id ? null : id;
    highlight(pinned);
  }

  function render() {
    var g = producingOnly ? build(true) : base;
    svg.selectAll("*").remove();
    pinned = null;

    function scale(list) {
      return d3.scale.ordinal().domain(list.map(function (d) { return d.id; })).rangePoints([TOP, H - BOTTOM], 1);
    }
    var yC = scale(g.companies), yM = scale(g.minerals);
    var width = d3.scale.sqrt().domain([1, d3.max(g.links, function (l) { return l.weight; }) || 1]).range([1, 5]);
    var degree = {};
    g.links.forEach(function (l) { degree[l.target] = (degree[l.target] || 0) + 1; });

    svg.append("text").attr("class", "network-column").attr("x", X1).attr("y", 12).attr("text-anchor", "end").text("Companies");
    svg.append("text").attr("class", "network-column").attr("x", X2).attr("y", 12).text("Minerals");

    /* producing links are drawn last, on top */
    svg.selectAll(".network-link")
      .data(g.links.slice().sort(function (a, b) { return a.producing - b.producing; }))
      .enter().append("path")
      .attr("class", "network-link")
      .attr("d", function (l) {
        var a = yC(l.source), b = yM(l.target), m = (X1 + X2) / 2;
        return "M" + (X1 + 8) + "," + a + "C" + m + "," + a + " " + m + "," + b + " " + (X2 - 7) + "," + b;
      })
      .attr("stroke", function (l) { return l.producing ? ink : grey; })
      .attr("stroke-opacity", function (l) { return l.producing ? 0.55 : 0.7; })
      .attr("stroke-width", function (l) { return width(l.weight); })
      .on("mouseover", function (l) {
        tooltip.show("<strong>" + esc(companyById[l.source].name) + " · " + esc(mineralById[l.target].name) +
          "</strong><br>" + l.weight + (l.weight === 1 ? " site" : " sites"));
      })
      .on("mousemove", tooltip.move)
      .on("mouseout", tooltip.hide);

    function nodes(list, isCompany) {
      var n = svg.selectAll(isCompany ? ".node-company" : ".node-mineral").data(list).enter().append("g")
        .attr("class", "network-node " + (isCompany ? "node-company" : "node-mineral"))
        .attr("transform", function (d) {
          return "translate(" + (isCompany ? X1 : X2) + "," + (isCompany ? yC(d.id) : yM(d.id)) + ")";
        })
        .attr("tabindex", 0)
        .attr("role", "button")
        .attr("aria-label", function (d) { return d.name; })
        .on("mouseover", function (d) {
          if (!pinned) highlight(d.id);
          tooltip.show("<strong>" + esc(d.name) + "</strong><br>" + (isCompany
            ? esc(d.country) + " · " + d.sites + " sites"
            : degree[d.id] + " companies in this view"));
        })
        .on("mousemove", tooltip.move)
        .on("mouseout", function () { if (!pinned) highlight(null); tooltip.hide(); })
        .on("click", function (d) { pin(d.id); })
        .on("keydown", function (d) { if (d3.event.keyCode === 13) pin(d.id); });

      n.append("text")
        .attr("class", "network-label")
        .attr("x", isCompany ? -11 : 11).attr("dy", ".35em")
        .attr("text-anchor", isCompany ? "end" : "start")
        .text(function (d) { return isCompany ? short(d.name) : d.name + " (" + degree[d.id] + ")"; });
      return n;
    }

    nodes(g.companies, true).append("circle").attr("r", 5.5)
      .attr("fill", function (d) { return color(d.country); })
      .attr("stroke", ink).attr("stroke-width", 1);
    nodes(g.minerals, false).append("rect").attr("x", -6).attr("y", -6).attr("width", 12).attr("height", 12)
      .attr("fill", ChartPalette.surface()).attr("stroke", ink).attr("stroke-width", 1.5);
  }

  d3.selectAll("[data-ree-filter]").attr("aria-pressed", function () {
    return this.getAttribute("data-ree-filter") === "all";
  }).on("click", function () {
    var button = this;
    producingOnly = button.getAttribute("data-ree-filter") === "producing";
    d3.selectAll("[data-ree-filter]")
      .classed("is-active", function () { return this === button; })
      .attr("aria-pressed", function () { return this === button; });
    describe();
    render();
  });

  d3.select(window).on("keydown.ree", function () {
    if (d3.event.keyCode === 27) { pinned = null; highlight(null); }
  });

  /* Headline computed from the data shown */
  var shared = base.minerals[0];
  var n = base.links.filter(function (l) { return l.target === shared.id; }).length;
  d3.select("#ree-network h2").text(
    shared.name.charAt(0).toUpperCase() + shared.name.slice(1) + " links " + n + " of the " +
    base.companies.length + " companies with the most recorded sites"
  );
  function describe() {
    d3.select("#ree-network .lede").text(
      "Companies (left) are linked to the minerals recorded at their sites (right). Line width grows with the " +
      "number of sites. " + (producingOnly
        ? "This view counts only producing sites and keeps minerals shared by at least 2 companies."
        : "This view keeps companies with at least 3 sites and minerals shared by at least 3 of them.")
    );
  }
  describe();

  ChartStage.onEnter("reebipartite", render);
})();
