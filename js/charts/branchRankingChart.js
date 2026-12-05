// branchRankingChart.js
// Horizontal bars: total revenue per branch, best branch on top.
// Data: by-branch.json = [{ branch, country, revenue, profit, units, ... }, ...]
// Answers: "Which branches perform best and worst?"

// Step 1: sort from highest to lowest revenue
function rankPrepareData(rows) {
  return rows.slice().sort(function (a, b) { return b.revenue - a.revenue; });
}

// Step 2: create the empty chart
function rankCreateChart(root) {
  return root.container.children.push(am5xy.XYChart.new(root, {
    panX: false, panY: false, layout: root.verticalLayout, paddingRight: 50,
  }));
}

// Step 3: axes (Y = branch names, X = revenue)
function rankCreateAxes(root, chart) {
  // inversed: true puts the first item at the top
  const yAxis = chart.yAxes.push(am5xy.CategoryAxis.new(root, {
    categoryField: "branch",
    renderer: am5xy.AxisRendererY.new(root, { inversed: true, minGridDistance: 20 }),
  }));
  const xAxis = chart.xAxes.push(am5xy.ValueAxis.new(root, {
    min: 0,
    renderer: am5xy.AxisRendererX.new(root, {}),
  }));
  ChartUtils.axisTitle(root, xAxis, "Revenue (USD)", false);
  ChartUtils.axisTitle(root, yAxis, "Branch", true);
  return { xAxis: xAxis, yAxis: yAxis };
}

// Step 4: the bars
function rankAddSeries(root, chart, axes, data) {
  const series = chart.series.push(am5xy.ColumnSeries.new(root, {
    name: "Revenue", xAxis: axes.xAxis, yAxis: axes.yAxis,
    valueXField: "revenue", categoryYField: "branch",
    fill: am5.color("#2e86de"), stroke: am5.color("#2e86de"),
    tooltip: am5.Tooltip.new(root, { labelText: "{categoryY}: ${valueX.formatNumber('#,###')}" }),
  }));
  series.columns.template.setAll({ cornerRadiusTR: 5, cornerRadiusBR: 5, height: am5.percent(70) });

  axes.yAxis.data.setAll(data);
  series.data.setAll(data);
  series.appear(800);
}

// Main function (called by the page)
function renderBranchRankingChart(divId, rows) {
  const root = ChartUtils.makeRoot(divId);
  const data = rankPrepareData(rows);
  const chart = rankCreateChart(root);
  const axes = rankCreateAxes(root, chart);
  rankAddSeries(root, chart, axes, data);
}
