// kpiCards.js
// Fills the KPI number cards at the top of the dashboard.
// Data: { revenue, units, target_achievement } (built from /kpis in charts-test.js)
// Answers: "How much did we sell and earn, and are we hitting our target?"
function renderKpiCards(k) {
  const set = function (id, text) { document.getElementById(id).textContent = text; };
  set("kpiRevenue", "$" + ChartUtils.compact(k.revenue));
  set("kpiUnits", ChartUtils.compact(k.units));
  set("kpiTarget", (k.target_achievement * 100).toFixed(1) + "%");
}
