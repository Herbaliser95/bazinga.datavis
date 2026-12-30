/* ==========================================================================
   Two-column network: tech companies and leaders <-> political destinations
   (D3 v3). Fixed layout: people sit under their company.
   Needs: d3.v3, `politicalNetwork`, `ChartPalette`, `ChartStage`, `createTooltip`.
   ========================================================================== */
(function () {
  "use strict";

  var svg = d3.select("#politics-network");
  if (svg.empty() || typeof politicalNetwork === "undefined") return;

  var W = 640, H = 480, X1 = 200, X2 = 430, TOP = 28;
  var ink = ChartPalette.ink();
  var STYLE = {
    donation:    { color: ink, dash: null, verb: "Donation" },
    settlement:  { color: ChartPalette.rose(), dash: "8,4", verb: "Legal settlement" },
    appointment: { color: ChartPalette.blue(), dash: "3,3", verb: "Appointment" }
  };
  var DESTINATIONS = [
    { title: "White House", ids: ["inaugural", "ballroom", "library", "pcast"] },
    { title: "AI political groups", ids: ["ltf", "pfa", "pfpac"] }
  ];
  var tooltip = createTooltip();
  var sources = d3.select("#politics-sources");
  var active = { donation: true, settlement: true, appointment: true };
  var pinned = null;

  var byId = {};
  politicalNetwork.nodes.forEach(function (n) { byId[n.id] = n; });
  var links = politicalNetwork.links.filter(function (l) { return STYLE[l.relation]; });

  /* ---- left column: one block per company, ordered by where its links go ---- */
  var order = [].concat.apply([], DESTINATIONS.map(function (g) { return g.ids; }));
  var blocks = politicalNetwork.nodes.filter(function (n) { return n.type === "company"; }).map(function (c) {
    var rows = [c].concat(politicalNetwork.nodes.filter(function (n) { return n.group === c.id; }));
    var targets = links.filter(function (l) {
      return rows.some(function (r) { return r.id === l.source; });
    }).map(function (l) { return order.indexOf(l.target); });
    return { rows: rows, key: d3.mean(targets) };
  }).sort(function (a, b) { return a.key - b.key || d3.ascending(a.rows[0].label, b.rows[0].label); });

  var rows = [].concat.apply([], blocks.map(function (b) { return b.rows; }));
  var gap = 3;
  var step = (H - TOP - 6 - gap * blocks.length) / rows.length;
  var pos = {}, y = TOP;
  blocks.forEach(function (b) {
    b.rows.forEach(function (r) { pos[r.id] = y + step / 2; y += step; });
    y += gap;
  });

  var heads = [], dy = 70;
  DESTINATIONS.forEach(function (g) {
    heads.push({ title: g.title, y: dy - 30 });
    g.ids.forEach(function (id) { if (byId[id]) { pos[id] = dy; dy += 48; } });
    dy += 52;
  });

  var amounts = links.map(function (l) { return l.amount_usd; }).filter(Boolean);
  var width = d3.scale.log().domain(d3.extent(amounts)).range([1.5, 6]);

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function money(v) {
    if (!v) return "amount not reported";
    return v >= 1e6 ? "$" + (v / 1e6) + "M" : "$" + (v / 1e3) + "K";
  }

  /* a company stands for itself and its people */
  function members(id) {
    var set = {};
    set[id] = true;
    politicalNetwork.nodes.forEach(function (n) { if (n.group === id) set[n.id] = true; });
    return set;
  }

  function highlight(id) {
    var own = id ? members(id) : {};
    var near = {};
    Object.keys(own).forEach(function (k) { near[k] = true; });
    svg.selectAll(".network-link").classed("is-dimmed", function (l) {
      var hit = own[l.source] || own[l.target];
      if (hit) { near[l.source] = true; near[l.target] = true; }
      return !!id && !hit;
    });
    svg.selectAll(".network-node").classed("is-dimmed", function (d) { return !!id && !near[d.id]; });
  }

  function showSources() {
    if (!pinned) { sources.html(""); return; }
    var own = members(pinned);
    var items = links.filter(function (l) { return active[l.relation] && (own[l.source] || own[l.target]); })
      .map(function (l) {
        var url = /^https:\/\//.test(l.source_url) ? esc(l.source_url) : "#";
        return "<li>" + esc(byId[l.source].label) + " → " + esc(byId[l.target].label) + ": " +
          STYLE[l.relation].verb.toLowerCase() +
          (l.relation === "appointment" ? "" : ", " + money(l.amount_usd)) +
          (l.note ? " (" + esc(l.note) + ")" : "") +
          ' · <a href="' + url + '" target="_blank" rel="noopener noreferrer">' + esc(l.source_name) + "</a></li>";
      });
    sources.html("<strong>" + esc(byId[pinned].label) + "</strong>" +
      (items.length ? "<ul>" + items.join("") + "</ul>" : "<p>No links in the types shown.</p>"));
  }

  function pin(id) {
    pinned = pinned === id ? null : id;
    highlight(pinned);
    showSources();
  }

  function filter() {
    svg.selectAll(".network-link").classed("is-hidden", function (l) { return !active[l.relation]; });
    showSources();
  }

  function render() {
    svg.selectAll("*").remove();

    svg.append("text").attr("class", "network-column").attr("x", X1).attr("y", 14).attr("text-anchor", "end")
      .text("Companies and people");
    svg.selectAll(".dest-head").data(heads).enter().append("text")
      .attr("class", "network-column").attr("x", X2 - 7).attr("y", function (d) { return d.y; })
      .text(function (d) { return d.title; });

    svg.selectAll(".network-link").data(links).enter().append("path")
      .attr("class", "network-link")
      .attr("d", function (l) {
        var a = pos[l.source], b = pos[l.target], m = (X1 + X2) / 2;
        return "M" + (X1 + 8) + "," + a + "C" + m + "," + a + " " + m + "," + b + " " + (X2 - 9) + "," + b;
      })
      .attr("stroke", function (l) { return STYLE[l.relation].color; })
      .attr("stroke-dasharray", function (l) { return STYLE[l.relation].dash; })
      .attr("stroke-opacity", 0.65)
      .attr("stroke-width", function (l) {
        if (l.relation === "appointment") return 1.8;
        return l.amount_usd ? width(l.amount_usd) : 1.5;
      })
      .on("mouseover", function (l) {
        tooltip.show("<strong>" + esc(byId[l.source].label) + " → " + esc(byId[l.target].label) + "</strong><br>" +
          STYLE[l.relation].verb + (l.relation === "appointment" ? "" : " · " + money(l.amount_usd)));
      })
      .on("mousemove", tooltip.move)
      .on("mouseout", tooltip.hide);

    var node = svg.selectAll(".network-node")
      .data(politicalNetwork.nodes.filter(function (n) { return pos[n.id] !== undefined; }))
      .enter().append("g")
      .attr("class", "network-node")
      .attr("transform", function (d) {
        return "translate(" + (d.type === "destination" ? X2 : X1) + "," + pos[d.id] + ")";
      })
      .attr("tabindex", 0).attr("role", "button")
      .attr("aria-label", function (d) { return d.label + ": show sources"; })
      .on("mouseover", function (d) { if (!pinned) highlight(d.id); })
      .on("mouseout", function () { if (!pinned) highlight(null); })
      .on("click", function (d) { pin(d.id); })
      .on("keydown", function (d) { if (d3.event.keyCode === 13) pin(d.id); });

    node.append("rect").attr("class", "network-hit")
      .attr("x", function (d) { return d.type === "destination" ? -8 : -150; })
      .attr("y", -step / 2).attr("width", 160).attr("height", step);

    node.each(function (d) {
      var el = d3.select(this);
      if (d.type === "company") {
        el.append("rect").attr("x", -5).attr("y", -5).attr("width", 10).attr("height", 10).attr("fill", ink);
      } else if (d.type === "person") {
        el.append("circle").attr("r", 4).attr("fill", ChartPalette.surface()).attr("stroke", ink).attr("stroke-width", 1.5);
      } else {
        el.append("path").attr("d", d3.svg.symbol().type("diamond").size(170))
          .attr("fill", ChartPalette.cssVar("--pop-yellow", "#FFD23F")).attr("stroke", ink).attr("stroke-width", 1.5);
      }
    });

    node.append("text")
      .attr("class", function (d) { return "network-label" + (d.type === "company" ? " network-label--head" : ""); })
      .attr("dy", ".35em")
      .attr("x", function (d) { return d.type === "destination" ? 12 : (d.type === "person" ? -10 : -11); })
      .attr("text-anchor", function (d) { return d.type === "destination" ? "start" : "end"; })
      .text(function (d) { return d.label; });

    filter();
  }

  d3.selectAll("[data-rel-filter]").on("change", function () {
    active[this.getAttribute("data-rel-filter")] = this.checked;
    filter();
  });

  d3.select(window).on("keydown.politics", function () {
    if (d3.event.keyCode === 27) { pinned = null; highlight(null); showSources(); }
  });

  ChartStage.onEnter("politics", render);
})();
