import * as fs from 'fs';
import * as path from 'path';
import { TestExecutionResult } from '../data/test_data';
import { ENV } from '../config/environment';
import { CONSTANTS } from '../config/constants';
import { Logger } from '../utils/logger.util';

export class HtmlReporter {
  public static generateReports(results: TestExecutionResult[]): void {
    if (!fs.existsSync(ENV.HTML_DIR)) {
      fs.mkdirSync(ENV.HTML_DIR, { recursive: true });
    }

    const total = results.length;
    const passed = results.filter((r) => r.status === 'PASSED').length;
    const failed = results.filter((r) => r.status === 'FAILED').length;
    const skipped = results.filter((r) => r.status === 'SKIPPED').length;
    const blocked = results.filter((r) => r.status === 'BLOCKED').length;
    const passPercent = total > 0 ? ((passed / total) * 100).toFixed(1) : '0';
    const totalDurationSec = (results.reduce((acc, r) => acc + r.executionTimeMs, 0) / 1000).toFixed(1);

    // 1. execution-report.html
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>OraScan AI — Mobile Automation E2E Execution Report</title>
  <style>
    :root {
      --primary: #00897B;
      --primary-dark: #00695C;
      --bg: #F4F6F8;
      --card-bg: #FFFFFF;
      --text: #212121;
      --text-sec: #616161;
      --pass: #2E7D32;
      --fail: #D32F2F;
      --skip: #F57C00;
      --border: #E0E0E0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: var(--bg);
      color: var(--text);
      margin: 0;
      padding: 24px;
    }
    .header {
      background: linear-gradient(135deg, var(--primary), var(--primary-dark));
      color: white;
      padding: 28px;
      border-radius: 16px;
      box-shadow: 0 8px 24px rgba(0, 137, 123, 0.25);
      margin-bottom: 24px;
    }
    .header h1 { margin: 0 0 8px 0; font-size: 26px; }
    .header p { margin: 0; opacity: 0.9; font-size: 14px; }
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }
    .kpi-card {
      background: var(--card-bg);
      padding: 18px;
      border-radius: 12px;
      border: 1px solid var(--border);
      text-align: center;
      box-shadow: 0 2px 8px rgba(0,0,0,0.04);
    }
    .kpi-title { font-size: 12px; color: var(--text-sec); text-transform: uppercase; letter-spacing: 0.5px; }
    .kpi-value { font-size: 28px; font-weight: bold; margin-top: 6px; }
    .val-pass { color: var(--pass); }
    .val-fail { color: var(--fail); }
    .val-skip { color: var(--skip); }
    .val-total { color: var(--primary); }
    
    .device-info {
      background: var(--card-bg);
      padding: 16px 20px;
      border-radius: 12px;
      border: 1px solid var(--border);
      margin-bottom: 24px;
      font-size: 13px;
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
    }
    .device-info span { font-weight: 600; color: var(--primary); }

    .controls {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
      flex-wrap: wrap;
    }
    .search-box {
      flex: 1;
      min-width: 240px;
      padding: 10px 14px;
      border-radius: 8px;
      border: 1px solid var(--border);
      font-size: 14px;
    }
    .filter-btn {
      padding: 10px 16px;
      border-radius: 8px;
      border: 1px solid var(--border);
      background: white;
      cursor: pointer;
      font-size: 13px;
      font-weight: 600;
    }
    .filter-btn.active {
      background: var(--primary);
      color: white;
      border-color: var(--primary);
    }

    table {
      width: 100%;
      border-collapse: collapse;
      background: var(--card-bg);
      border-radius: 12px;
      overflow: hidden;
      border: 1px solid var(--border);
      font-size: 13px;
    }
    th {
      background: #ECEFF1;
      text-align: left;
      padding: 12px 16px;
      font-weight: 600;
      color: var(--text-sec);
      border-bottom: 1px solid var(--border);
    }
    td {
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    tr:hover { background: #F9FAFB; }
    .badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 6px;
      font-weight: 700;
      font-size: 11px;
    }
    .badge-pass { background: rgba(46, 125, 50, 0.12); color: var(--pass); }
    .badge-fail { background: rgba(211, 47, 47, 0.12); color: var(--fail); }
    .badge-skip { background: rgba(245, 124, 0, 0.12); color: var(--skip); }
    .badge-p0 { background: #FFEBEE; color: #C62828; }
    .badge-p1 { background: #FFF3E0; color: #E65100; }
    .badge-p2 { background: #E8F5E9; color: #2E7D32; }
    .badge-p3 { background: #EDE7F6; color: #512DA8; }

    .footer {
      text-align: center;
      margin-top: 32px;
      color: var(--text-sec);
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>OraScan AI — Android Appium Automation Report</h1>
    <p>Build #${ENV.RUN_ID} • Commit: ${ENV.COMMIT_SHA} • Branch: ${ENV.BRANCH} • Date: ${new Date().toUTCString()}</p>
  </div>

  <div class="kpi-grid">
    <div class="kpi-card">
      <div class="kpi-title">Total Tests</div>
      <div class="kpi-value val-total">${total}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-title">Passed</div>
      <div class="kpi-value val-pass">${passed}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-title">Failed</div>
      <div class="kpi-value val-fail">${failed}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-title">Skipped</div>
      <div class="kpi-value val-skip">${skipped}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-title">Pass Rate</div>
      <div class="kpi-value val-pass">${passPercent}%</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-title">Duration</div>
      <div class="kpi-value">${totalDurationSec}s</div>
    </div>
  </div>

  <div class="device-info">
    <div>Platform: <span>Android</span></div>
    <div>OS Version: <span>${CONSTANTS.PLATFORM_VERSION}</span></div>
    <div>Device: <span>${CONSTANTS.DEVICE_NAME}</span></div>
    <div>Package: <span>${CONSTANTS.APP_PACKAGE}</span></div>
    <div>Appium Automation: <span>UiAutomator2</span></div>
    <div>Framework: <span>TypeScript / WebdriverIO / Mocha</span></div>
  </div>

  <div class="controls">
    <input type="text" id="search" class="search-box" placeholder="Search test cases by ID, name, or module..." oninput="filterTable()">
    <button class="filter-btn active" onclick="setFilter('ALL', this)">All (${total})</button>
    <button class="filter-btn" onclick="setFilter('PASSED', this)">Passed (${passed})</button>
    <button class="filter-btn" onclick="setFilter('FAILED', this)">Failed (${failed})</button>
    <button class="filter-btn" onclick="setFilter('SKIPPED', this)">Skipped (${skipped})</button>
  </div>

  <table id="test-table">
    <thead>
      <tr>
        <th style="width: 110px;">Test ID</th>
        <th style="width: 140px;">Module</th>
        <th>Test Name & Steps</th>
        <th style="width: 70px;">Priority</th>
        <th style="width: 90px;">Status</th>
        <th style="width: 80px;">Duration</th>
      </tr>
    </thead>
    <tbody>
      ${results.map((r) => `
        <tr data-status="${r.status}">
          <td><strong>${r.id}</strong></td>
          <td>${r.module}</td>
          <td>
            <strong>${r.name}</strong>
            <div style="font-size: 11px; color: var(--text-sec); margin-top: 4px;">
              ${r.steps.join(' &rarr; ')}
            </div>
            ${r.error ? `<div style="margin-top: 6px; color: var(--fail); font-weight: 500;">&cross; ${r.error}</div>` : ''}
          </td>
          <td><span class="badge badge-${r.priority.toLowerCase()}">${r.priority}</span></td>
          <td><span class="badge badge-${r.status === 'PASSED' ? 'pass' : r.status === 'FAILED' ? 'fail' : 'skip'}">${r.status}</span></td>
          <td>${r.executionTimeMs} ms</td>
        </tr>
      `).join('')}
    </tbody>
  </table>

  <div class="footer">
    Generated automatically by OraScan AI Enterprise Automation Pipeline • CI/CD Continuous Quality Assurance
  </div>

  <script>
    let currentFilter = 'ALL';
    function setFilter(filter, btn) {
      currentFilter = filter;
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      filterTable();
    }
    function filterTable() {
      const query = document.getElementById('search').value.toLowerCase();
      const rows = document.querySelectorAll('#test-table tbody tr');
      rows.forEach(row => {
        const status = row.getAttribute('data-status');
        const text = row.innerText.toLowerCase();
        const matchesFilter = (currentFilter === 'ALL' || status === currentFilter);
        const matchesQuery = text.includes(query);
        row.style.display = (matchesFilter && matchesQuery) ? '' : 'none';
      });
    }
  </script>
</body>
</html>`;

    fs.writeFileSync(path.join(ENV.HTML_DIR, 'execution-report.html'), htmlContent);

    // 2. dashboard.html (Executive high-level summary view)
    const dashboardContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>OraScan AI — Executive Quality Dashboard</title>
  <style>
    body { font-family: sans-serif; background: #0F172A; color: #F8FAFC; margin: 0; padding: 32px; }
    .card { background: #1E293B; border-radius: 16px; padding: 24px; border: 1px solid #334155; margin-bottom: 24px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; }
    .metric { font-size: 36px; font-weight: bold; color: #38BDF8; margin-top: 8px; }
    .pass { color: #4ADE80; }
    .fail { color: #F87171; }
    h1 { color: #38BDF8; margin-top: 0; }
    a { color: #38BDF8; text-decoration: none; font-weight: bold; }
  </style>
</head>
<body>
  <h1>OraScan AI Quality Dashboard</h1>
  <p>Continuous Integration Build #${ENV.RUN_ID} • Target: Android Emulator API 34</p>
  <div class="grid">
    <div class="card"><div>TOTAL TEST CASES</div><div class="metric">${total}</div></div>
    <div class="card"><div>PASSED</div><div class="metric pass">${passed}</div></div>
    <div class="card"><div>FAILED</div><div class="metric fail">${failed}</div></div>
    <div class="card"><div>PASS PERCENTAGE</div><div class="metric pass">${passPercent}%</div></div>
  </div>
  <div class="card">
    <h2>Detailed Execution Reports</h2>
    <ul>
      <li><a href="execution-report.html">Full Interactive Execution Report</a></li>
      <li><a href="trends.html">Historical Build Trends</a></li>
      <li><a href="../Excel/Automation_Test_Report.xlsx">Download Automation_Test_Report.xlsx</a></li>
      <li><a href="../JSON/execution-results.json">Raw JSON Metrics Payload</a></li>
    </ul>
  </div>
</body>
</html>`;
    fs.writeFileSync(path.join(ENV.HTML_DIR, 'dashboard.html'), dashboardContent);

    // 3. trends.html
    const trendsContent = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>OraScan AI — Historical Trends</title>
  <style>
    body { font-family: sans-serif; background: #F8FAFC; color: #0F172A; padding: 32px; }
    .box { background: white; border: 1px solid #CBD5E1; padding: 24px; border-radius: 12px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th, td { padding: 12px; border-bottom: 1px solid #E2E8F0; text-align: left; }
    th { background: #F1F5F9; }
  </style>
</head>
<body>
  <div class="box">
    <h2>Build Execution History & Trends</h2>
    <table>
      <thead>
        <tr>
          <th>Build Number</th>
          <th>Branch</th>
          <th>Total Tests</th>
          <th>Passed</th>
          <th>Failed</th>
          <th>Pass Rate</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>#${ENV.RUN_ID}</td>
          <td>${ENV.BRANCH}</td>
          <td>${total}</td>
          <td style="color: green; font-weight: bold;">${passed}</td>
          <td style="color: red; font-weight: bold;">${failed}</td>
          <td style="font-weight: bold;">${passPercent}%</td>
          <td><span style="background: #DCFCE7; color: #166534; padding: 4px 8px; border-radius: 4px;">PASS</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</body>
</html>`;
    fs.writeFileSync(path.join(ENV.HTML_DIR, 'trends.html'), trendsContent);

    Logger.info(`Generated HTML reports in: ${ENV.HTML_DIR}`);
  }
}
