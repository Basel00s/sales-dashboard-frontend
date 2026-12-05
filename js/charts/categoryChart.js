// categoryChart.js
// Donut chart: share of revenue per product category.
// Data: by-category.json = [{ category, revenue, profit, units }, ...]
// Answers: "Which product categories bring the most revenue?"

// Step 1: sort the categories from highest to lowest revenue
function categoryPrepareData(rows) {
  return rows.slice().sort(function (a, b) { return b.revenue - a.revenue; });
}

// Step 2: create the donut (innerRadius 50% makes the hole)
function categoryCreateChart(root) {
  return root.container.children.push(am5percent.PieChart.new(root, {
    layout: root.verticalLayout,
    innerRadius: am5.percent(50),
    paddingBottom: 30, // room under the legend so it does not touch the amCharts logo
  }));
}

// Step 3: the slices, with the same colors used in the other charts
function categoryAddSeries(root, chart, data) {
  const series = chart.series.push(am5percent.PieSeries.new(root, {
    valueField: "revenue",
    categoryField: "category",
  }));
  series.get("colors").set("colors", data.map(function (d) {
    return am5.color(ChartUtils.categoryColor(d.category));
  }));
  // only the percent on the slice (the legend shows the names), so the labels fit
  series.labels.template.set("text", "{valuePercentTotal.formatNumber('0.0')}%");
  series.slices.template.set("tooltipText", "{category}: ${value.formatNumber('#,###')}");
  series.data.setAll(data);
  series.appear(800);
  return series;
}

// Step 4: the legend under the donut
function categoryAddLegend(root, chart, series) {
  const legend = chart.children.push(am5.Legend.new(root, {
    centerX: am5.p50, x: am5.p50, marginTop: 15,
  }));
  legend.valueLabels.template.set("forceHidden", true); // names only
  legend.data.setAll(series.dataItems);
}

// Main function (called by the page)
function renderCategoryChart(divId, rows) {
  const root = ChartUtils.makeRoot(divId);
  const data = categoryPrepareData(rows);
  const chart = categoryCreateChart(root);
  const series = categoryAddSeries(root, chart, data);
  categoryAddLegend(root, chart, series);
}
