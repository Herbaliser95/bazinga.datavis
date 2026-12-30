/* ==========================================================================
   Shared colour palette & CSS token reader for charts.
   Exposes window.ChartPalette so all charts draw from one colour source.
   ========================================================================== */
(function (global) {
  "use strict";

  function cssVar(name, fallback) {
    var val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return val || fallback;
  }

  function ink() { return cssVar("--ink", "#000000"); }
  function surface() { return cssVar("--surface", "#ffffff"); }

  function textOn() {
    return ink();
  }

  global.ChartPalette = {
    cssVar: cssVar,
    textOn: textOn,

    /* Theme tokens */
    ink:        ink,
    surface:    surface,
    accent:     function () { return cssVar("--accent", "#FF6B6B"); },
    blue:       function () { return cssVar("--pop-blue", "#74B9FF"); },
    rose:       function () { return cssVar("--pop-coral", "#FF6B6B"); },
    lineStrong: function () { return cssVar("--ink", "#000000"); },

    /* Waffle: AI chip component costs */
    waffle: {
      Memory:    cssVar("--pop-blue", "#74B9FF"),
      Logic:     cssVar("--pop-green", "#88D498"),
      Packaging: cssVar("--pop-yellow", "#FFD23F"),
      Auxiliary: cssVar("--pop-lavender", "#B8A9FA")
    },

    /* Heatmap: AI job postings sequential scale */
    heatmapScale: [
      "#FFF4C2",
      cssVar("--pop-yellow", "#FFD23F"),
      cssVar("--pop-orange", "#FFA552"),
      cssVar("--pop-coral", "#FF6B6B")
    ],

    /* Horizontal bars: large-scale AI systems */
    bars: {
      default: cssVar("--pop-blue", "#74B9FF"),
      leader:  cssVar("--pop-coral", "#FF6B6B")
    },

    /* 100% stacked bars: rare earth deposit types */
    stacked: {
      "shoreline placer":      cssVar("--pop-yellow", "#FFD23F"),
      "other igneous deposit": cssVar("--pop-blue", "#74B9FF"),
      "supergene":             cssVar("--pop-coral", "#FF6B6B"),
      "alkaline igneous":      cssVar("--pop-green", "#88D498"),
      "carbonatite":           cssVar("--pop-lavender", "#B8A9FA"),
      "unclassified":          cssVar("--neutral-mid", "#B9B4A5")
    },
    stackedOther: cssVar("--neutral-light", "#E8E3D3"),

    /* Grouped bars: employment rate years */
    groupedYears: {
      "2020": cssVar("--pop-yellow", "#FFD23F"),
      "2022": cssVar("--pop-blue", "#74B9FF"),
      "2025": cssVar("--pop-coral", "#FF6B6B")
    },

    /* Networks: rare earth bipartite graph */
    network: {
      countries: [
        cssVar("--pop-blue", "#74B9FF"),
        cssVar("--pop-coral", "#FF6B6B"),
        cssVar("--pop-green", "#88D498"),
        cssVar("--pop-orange", "#FFA552"),
        cssVar("--pop-lavender", "#B8A9FA"),
        cssVar("--neutral-mid", "#B9B4A5")
      ],
      producingLink: cssVar("--ink", "#000000"),
      otherLink:     cssVar("--neutral-mid", "#B9B4A5")
    }
  };
})(window);