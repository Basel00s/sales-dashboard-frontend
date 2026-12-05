// charts-test.js
// Loads the data from the API and draws every chart on charts-test.html.
// Open the page through the server (http://localhost:3000/charts-test.html),
// not by double-clicking, otherwise fetch() is blocked by the browser.

// ONE place to change where the data comes from.
const API_BASE = "https://sales-dashboard-production-d8104612.up.railway.app/api";

// The API does not send map positions, so we keep them here (latitude, longitude, country).
const BRANCH_PLACES = {
    "Nexora Cairo": { latitude: 30.04, longitude: 31.24, country: "Egypt" },
    "Nexora Dubai": { latitude: 25.2, longitude: 55.27, country: "UAE" },
    "Nexora London": { latitude: 51.51, longitude: -0.13, country: "United Kingdom" },
    "Nexora Berlin": { latitude: 52.52, longitude: 13.4, country: "Germany" },
    "Nexora Paris": { latitude: 48.86, longitude: 2.35, country: "France" },
    "Nexora New York": { latitude: 40.71, longitude: -74.01, country: "United States" },
    "Nexora Toronto": { latitude: 43.65, longitude: -79.38, country: "Canada" },
    "Nexora Sao Paulo": { latitude: -23.55, longitude: -46.63, country: "Brazil" },
    "Nexora Singapore": { latitude: 1.35, longitude: 103.82, country: "Singapore" },
    "Nexora Tokyo": { latitude: 35.68, longitude: 139.69, country: "Japan" },
};

// Here we keep all the data after it is loaded (an empty object at the start)
let DATA = {};   // all loaded data, filled once at start

// Load all the API endpoints at the same time
Promise.all([
    fetch(API_BASE + "/kpis").then(function (r) { return r.json(); }),
    fetch(API_BASE + "/filters").then(function (r) { return r.json(); }),
    fetch(API_BASE + "/sales/monthly").then(function (r) { return r.json(); }),
    fetch(API_BASE + "/sales/by-branch").then(function (r) { return r.json(); }),
    fetch(API_BASE + "/sales/by-category").then(function (r) { return r.json(); }),
    fetch(API_BASE + "/sales/by-branch-category").then(function (r) { return r.json(); }),
    fetch(API_BASE + "/sales/by-product").then(function (r) { return r.json(); }),
    fetch(API_BASE + "/targets/monthly").then(function (r) { return r.json(); }),
])
    // When all the fetch calls are done, "results" holds the answers in the same order
    .then(function (results) {
        const kpis = results[0];
        DATA.filters = results[1];

        // KPI numbers: the API sends the attainment as a percent (99.81), the cards want 0.9981
        DATA.kpis = {
            revenue: kpis.total_revenue,
            units: kpis.total_units,
            top_branch: kpis.top_branch.name,
            target_achievement: kpis.target_attainment_pct / 100,
        };

        // The charts want a date like "2024-01-01", the API sends the month like "2024-01"
        DATA.monthly = results[2].map(function (r) {
            return { date: r.month + "-01", revenue: r.revenue, units: r.units };
        });
        DATA.targetsMonthly = results[7].map(function (r) {
            return { date: r.month + "-01", revenue: r.actual, target: r.target };
        });

        // Branches: add the map position and country
        DATA.byBranch = results[3].map(function (r) {
            const place = BRANCH_PLACES[r.branch];
            return {
                branch: r.branch, revenue: r.revenue, units: r.units,
                latitude: place.latitude, longitude: place.longitude, country: place.country,
            };
        });

        DATA.byCategory = results[4];

        // Stacked chart: the API sends one row per branch and category,
        // the chart wants one row per branch with a field for each category
        DATA.byBranchCategory = [];
        results[5].forEach(function (r) {
            let row = DATA.byBranchCategory.find(function (x) { return x.branch === r.branch; });
            if (!row) {
                row = { branch: r.branch };
                DATA.byBranchCategory.push(row);
            }
            row[r.category] = r.revenue;
        });

        // Products: unit price = revenue / units
        DATA.byProduct = results[6].map(function (r) {
            return {
                product: r.product, category: r.category, revenue: r.revenue, units: r.units,
                unit_price: Math.round(r.revenue / r.units),
            };
        });

        document.getElementById("status").textContent = "Data loaded successfully.";

        // Fill the year dropdown from /filters
        DATA.filters.years.forEach(function (y) {
            document.getElementById("yearFilter").add(new Option(y, y));
        });

        drawAll();

        // Redraw the time charts when the year changes
        document.getElementById("yearFilter").onchange = drawTimeCharts;

        // Redraw one chart when its radio button changes
        document.querySelectorAll('input[name="productMetric"]').forEach(function (r) {
            r.onchange = drawProducts;
        });
    })
    // If anything above fails, show a message on the page
    .catch(function (error) {
        document.getElementById("status").textContent =
            "Could not load data. Is the API running? Check API_BASE in this file.";
        console.error("Dashboard data error:", error);
    });

// Returns the value of the checked radio button of a group
function radioValue(name) {
    return document.querySelector('input[name="' + name + '"]:checked').value;
}

// Draws the trend and target charts (filtered by the selected year)
function drawTimeCharts() {
    const year = document.getElementById("yearFilter").value;
    const inYear = function (r) { return !year || r.date.indexOf(year) === 0; };
    renderTrendChart("trendDiv", DATA.monthly.filter(inYear));
    renderTargetsChart("targetsDiv", DATA.targetsMonthly.filter(inYear));
}

// Draws the stacked chart (revenue only, the API has no profit)
function drawStacked() {
    renderStackedChart("stackedDiv", DATA.byBranchCategory, "revenue");
}

// Draws the top products chart with the chosen metric
function drawProducts() {
    renderTopProductsChart("productsDiv", DATA.byProduct, radioValue("productMetric"));
}

// Draws everything once
function drawAll() {
    renderKpiCards(DATA.kpis);
    drawTimeCharts();
    renderBranchRankingChart("rankDiv", DATA.byBranch);
    renderCategoryChart("categoryDiv", DATA.byCategory);
    renderMapChart("mapDiv", DATA.byBranch);
    drawStacked();
    drawProducts();
    renderScatterChart("scatterDiv", DATA.byProduct);
    renderGaugeChart("gaugeDiv", DATA.kpis.target_achievement);
}
