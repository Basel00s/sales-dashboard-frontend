// charts-common.js
// Shared helpers used by every chart file (owner: Person C).
// Plain JS, no modules: everything lives in the global object ChartUtils.

const ChartUtils = {

  // One fixed color per product category, so a category has the same
  // color in every chart (donut, stacked columns, scatter, top products).
  CATEGORY_COLORS: {
    "Laptops": "#2e86de",
    "Smartphones": "#10ac84",
    "Accessories": "#f39c12",
    "Software": "#e84393",
    "Cloud Services": "#8e44ad",
  },

  // Target status colors (target reached / below target)
  COLORS_OK: "#10ac84",
  COLORS_BAD: "#ee5253",

  // Returns the color for a category name (grey if the name is not in the list)
  categoryColor(name) {
    return ChartUtils.CATEGORY_COLORS[name] || "#7f8c8d";
  },

  // Text shown on axes for each metric
  METRIC_LABEL: {
    revenue: "Revenue (USD)",
    profit: "Profit (USD)",
    units: "Units sold",
  },

  // Creates a fresh amCharts root inside <div id=divId>.
  // Any old chart in the same div is disposed first, so a chart can be
  // redrawn (filters, radio buttons) without leaking memory.
  makeRoot(divId) {
    // Loop over a COPY of the list: dispose() removes the root from the
    // original list while we are looping, which would break the loop.
    am5.registry.rootElements.slice().forEach(function (r) {
      if (r && r.dom && r.dom.id === divId) r.dispose();
    });
    const root = am5.Root.new(divId);
    root.setThemes([am5themes_Animated.new(root)]);
    return root;
  },

  // "2024-03-01" -> timestamp (amCharts date axes need timestamps)
  toTime(dateStr) {
    const p = dateStr.split("-").map(Number);
    return new Date(p[0], p[1] - 1, p[2] || 1).getTime();
  },

  // 35176510 -> "35.2M"
  compact(n) {
    return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);
  },

  // Adds a title to an axis. vertical = true for axes on the left side.
  axisTitle(root, axis, text, vertical) {
    if (vertical) {
      axis.children.unshift(am5.Label.new(root, { text: text, rotation: -90, y: am5.p50, centerX: am5.p50 }));
    } else {
      axis.children.push(am5.Label.new(root, { text: text, x: am5.p50, centerX: am5.p50 }));
    }
  },
};
