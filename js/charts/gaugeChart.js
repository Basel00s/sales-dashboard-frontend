// gaugeChart.js
// Gauge: how close we are to the revenue target (100% = target reached).
// Data: kpis.json -> target_achievement (1.008 means 100.8%)
// Answers: "Are we hitting our target?"

// Step 1: create the circular chart (a half-open circle)
function gaugeCreateChart(root) {
  return root.container.children.push(am5radar.RadarChart.new(root, {
    panX: false, panY: false, startAngle: 160, endAngle: 380,
  }));
}

// Step 2: the circular axis from 0% to 120%
function gaugeCreateAxis(root, chart) {
  const axisRenderer = am5radar.AxisRendererCircular.new(root, { innerRadius: -40 });
  axisRenderer.grid.template.setAll({
    stroke: root.interfaceColors.get("background"), visible: true, strokeOpacity: 0.8,
  });
  return chart.xAxes.push(am5xy.ValueAxis.new(root, {
    maxDeviation: 0, min: 0, max: 120, strictMinMax: true, renderer: axisRenderer,
  }));
}

// Step 3: colored zones: red = below target, orange = close, green = reached
function gaugeAddZones(root, axis) {
  const zones = [
    { title: "Below", color: "#ee5253", from: 0, to: 95 },
    { title: "Close", color: "#f39c12", from: 95, to: 100 },
    { title: "Reached", color: "#10ac84", from: 100, to: 120 },
  ];
  am5.array.each(zones, function (z) {
    const range = axis.createAxisRange(axis.makeDataItem({}));
    range.setAll({ value: z.from, endValue: z.to });
    range.get("axisFill").setAll({ visible: true, fill: am5.color(z.color), fillOpacity: 0.85 });
    range.get("label").setAll({
      text: z.title, inside: true, radius: 15, fontSize: "0.9em",
      fill: root.interfaceColors.get("background"),
    });
  });
}

// Step 4: the needle, plus the number in the center
function gaugeAddNeedle(root, chart, axis) {
  const needleItem = axis.makeDataItem({});
  const hand = am5radar.ClockHand.new(root, {
    pinRadius: am5.percent(20), radius: am5.percent(100), bottomWidth: 40,
  });
  const bullet = needleItem.set("bullet", am5xy.AxisBullet.new(root, { sprite: hand }));
  axis.createAxisRange(needleItem);

  const label = chart.radarContainer.children.push(am5.Label.new(root, {
    centerX: am5.percent(50), centerY: am5.percent(50), textAlign: "center", fontSize: "1.4em",
  }));
  // update the number while the needle moves
  bullet.get("sprite").on("rotation", function () {
    label.set("text", needleItem.get("value").toFixed(1) + "%");
  });
  return needleItem;
}

// Step 5: move the needle to the real value (animated)
function gaugeMoveNeedle(needleItem, percent) {
  needleItem.animate({
    key: "value", to: percent, duration: 1000, easing: am5.ease.out(am5.ease.cubic),
  });
}

// Main function (called by the page)
function renderGaugeChart(divId, achievement) {
  const root = ChartUtils.makeRoot(divId);
  const chart = gaugeCreateChart(root);
  const axis = gaugeCreateAxis(root, chart);
  gaugeAddZones(root, axis);
  const needleItem = gaugeAddNeedle(root, chart, axis);
  gaugeMoveNeedle(needleItem, achievement * 100);
}
