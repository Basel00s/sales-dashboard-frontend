Nexora Global - Charts dashboard (amCharts 5)

HOW TO RUN
1. Unzip this folder.
2. In VS Code: right click charts-test.html -> Open with Live Server
   (or run:  py -m http.server 8000   inside this folder, then open
   http://localhost:8000/charts-test.html).
3. Do NOT double-click the html file: the browser blocks loading the JSON files.
4. Internet is needed because amCharts is loaded from a CDN.

FOLDERS
  charts-test.html, charts-test.css   the page
  js/charts/                          one JavaScript file per chart
  mock/                               the JSON data files

CODE STYLE
  Each chart file is split into small step functions
  (prepare data -> create chart -> axes -> series -> legend)
  and one main function renderXxxChart() that calls them in order.
