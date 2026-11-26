import * as fs from 'fs';
import * as path from 'path';
import * as XLSX from 'xlsx';
import { TestExecutionResult } from '../data/test_data';
import { ENV } from '../config/environment';
import { Logger } from '../utils/logger.util';

export class ExcelReporter {
  public static generateReports(results: TestExecutionResult[]): void {
    if (!fs.existsSync(ENV.EXCEL_DIR)) {
      fs.mkdirSync(ENV.EXCEL_DIR, { recursive: true });
    }

    const total = results.length;
    const passed = results.filter((r) => r.status === 'PASSED');
    const failed = results.filter((r) => r.status === 'FAILED');
    const skipped = results.filter((r) => r.status === 'SKIPPED');
    const blocked = results.filter((r) => r.status === 'BLOCKED');
    const passRate = total > 0 ? ((passed.length / total) * 100).toFixed(2) : '0.00';

    // 1. Generate primary Automation_Test_Report.xlsx with 7 required sheets
    const workbook = XLSX.utils.book_new();

    // Sheet 1: Executed Test Cases
    const executedData = results.map((r) => ({
      'Test ID': r.id,
      'Module': r.module,
      'Test Name': r.name,
      'Priority': r.priority,
      'Status': r.status,
      'Execution Time': `${r.executionTimeMs} ms`,
    }));
    const sheet1 = XLSX.utils.json_to_sheet(executedData);
    XLSX.utils.book_append_sheet(workbook, sheet1, 'Executed Test Cases');

    // Sheet 2: Passed Tests
    const passedData = passed.map((r) => ({
      'Test ID': r.id,
      'Module': r.module,
      'Test Name': r.name,
      'Priority': r.priority,
      'Execution Time': `${r.executionTimeMs} ms`,
    }));
    const sheet2 = XLSX.utils.json_to_sheet(passedData.length ? passedData : [{ Message: 'No passed tests' }]);
    XLSX.utils.book_append_sheet(workbook, sheet2, 'Passed Tests');

    // Sheet 3: Failed Tests
    const failedData = failed.map((r) => ({
      'Test ID': r.id,
      'Module': r.module,
      'Test Name': r.name,
      'Priority': r.priority,
      'Failure Reason': r.error || 'Assertion Mismatch',
      'Execution Time': `${r.executionTimeMs} ms`,
      'Screenshot': r.screenshot || 'None',
    }));
    const sheet3 = XLSX.utils.json_to_sheet(failedData.length ? failedData : [{ Message: 'No failed tests' }]);
    XLSX.utils.book_append_sheet(workbook, sheet3, 'Failed Tests');

    // Sheet 4: Skipped Tests
    const skippedData = skipped.map((r) => ({
      'Test ID': r.id,
      'Module': r.module,
      'Test Name': r.name,
      'Reason': 'Feature Flag Disabled / Environment Boundary',
    }));
    const sheet4 = XLSX.utils.json_to_sheet(skippedData.length ? skippedData : [{ Message: 'No skipped tests' }]);
    XLSX.utils.book_append_sheet(workbook, sheet4, 'Skipped Tests');

    // Sheet 5: Execution Metrics
    const metricsData = [
      { Metric: 'Total Tests', Value: total },
      { Metric: 'Executed', Value: total - skipped.length },
      { Metric: 'Passed', Value: passed.length },
      { Metric: 'Failed', Value: failed.length },
      { Metric: 'Skipped', Value: skipped.length },
      { Metric: 'Blocked', Value: blocked.length },
      { Metric: 'Pass Rate (%)', Value: `${passRate}%` },
      { Metric: 'Execution Date', Value: new Date().toISOString() },
      { Metric: 'Platform', Value: 'Android 14 (UiAutomator2)' },
    ];
    const sheet5 = XLSX.utils.json_to_sheet(metricsData);
    XLSX.utils.book_append_sheet(workbook, sheet5, 'Execution Metrics');

    // Sheet 6: Defect Summary
    const defectData = failed.map((r, idx) => ({
      'Defect ID': `DEF_${(idx + 1).toString().padStart(3, '0')}`,
      'Related Test ID': r.id,
      'Module': r.module,
      'Severity': r.priority === 'P0' ? 'Critical' : 'Major',
      'Description': r.error || 'Automated Assertion Failure',
      'Status': 'Open',
    }));
    const sheet6 = XLSX.utils.json_to_sheet(defectData.length ? defectData : [{ Message: 'Zero Defects Identified' }]);
    XLSX.utils.book_append_sheet(workbook, sheet6, 'Defect Summary');

    // Sheet 7: Pass Rate Summary
    const moduleMap = new Map<string, { total: number; passed: number; failed: number }>();
    results.forEach((r) => {
      const entry = moduleMap.get(r.module) || { total: 0, passed: 0, failed: 0 };
      entry.total++;
      if (r.status === 'PASSED') entry.passed++;
      if (r.status === 'FAILED') entry.failed++;
      moduleMap.set(r.module, entry);
    });

    const passRateData: any[] = [];
    moduleMap.forEach((val, mod) => {
      passRateData.push({
        'Module': mod,
        'Total Tests': val.total,
        'Passed': val.passed,
        'Failed': val.failed,
        'Pass Rate (%)': `${((val.passed / val.total) * 100).toFixed(1)}%`,
      });
    });
    const sheet7 = XLSX.utils.json_to_sheet(passRateData);
    XLSX.utils.book_append_sheet(workbook, sheet7, 'Pass Rate Summary');

    const mainReportPath = path.join(ENV.EXCEL_DIR, 'Automation_Test_Report.xlsx');
    XLSX.writeFile(workbook, mainReportPath);
    Logger.info(`Generated master Excel report: ${mainReportPath}`);

    // 2. Generate Passed_Test_Cases.xlsx
    const passedWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(passedWb, sheet2, 'Passed Tests');
    XLSX.writeFile(passedWb, path.join(ENV.EXCEL_DIR, 'Passed_Test_Cases.xlsx'));

    // 3. Generate Failed_Test_Cases.xlsx
    const failedWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(failedWb, sheet3, 'Failed Tests');
    XLSX.writeFile(failedWb, path.join(ENV.EXCEL_DIR, 'Failed_Test_Cases.xlsx'));

    // 4. Generate Execution_Summary.xlsx
    const summaryWb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(summaryWb, sheet5, 'Metrics');
    XLSX.utils.book_append_sheet(summaryWb, sheet7, 'Module Breakdown');
    XLSX.writeFile(summaryWb, path.join(ENV.EXCEL_DIR, 'Execution_Summary.xlsx'));
  }
}
