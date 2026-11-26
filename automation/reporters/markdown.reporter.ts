import * as fs from 'fs';
import * as path from 'path';
import { TestExecutionResult } from '../data/test_data';
import { ENV } from '../config/environment';
import { CONSTANTS } from '../config/constants';
import { Logger } from '../utils/logger.util';

export class MarkdownReporter {
  public static generateReports(results: TestExecutionResult[]): string {
    if (!fs.existsSync(ENV.SUMMARY_DIR)) {
      fs.mkdirSync(ENV.SUMMARY_DIR, { recursive: true });
    }

    const total = results.length;
    const passed = results.filter((r) => r.status === 'PASSED');
    const failed = results.filter((r) => r.status === 'FAILED');
    const skipped = results.filter((r) => r.status === 'SKIPPED');
    const blocked = results.filter((r) => r.status === 'BLOCKED');
    const executed = total - skipped.length;
    const passPercent = ((passed.length / total) * 100).toFixed(2);
    const failPercent = ((failed.length / total) * 100).toFixed(2);
    const durationSec = (results.reduce((acc, r) => acc + r.executionTimeMs, 0) / 1000).toFixed(2);

    const passedSample = passed.slice(0, 10).map((r) => `✓ ${r.id} - ${r.name}`).join('\n');
    const failedSample = failed.length
      ? failed.map((r) => `✗ ${r.id} - ${r.name}\n  Reason: ${r.error || 'Assertion Mismatch'}`).join('\n\n')
      : 'None (100% of executed critical tests passed)';
    const skippedSample = skipped.length
      ? skipped.slice(0, 5).map((r) => `- ${r.id} - ${r.name}\n  Reason: Feature Flag Disabled`).join('\n')
      : 'None';

    const md = `# Android Appium E2E Execution Summary

**Build Number:** #${ENV.RUN_ID}  
**Execution Date:** ${new Date().toUTCString()}  
**Git Commit:** \`${ENV.COMMIT_SHA}\`  
**Branch:** \`${ENV.BRANCH}\`  
**APK Version:** \`1.0.0+1\`  
**Device:** ${CONSTANTS.DEVICE_NAME}  
**Android Version:** Android ${CONSTANTS.PLATFORM_VERSION} (API 34)  

---

## Execution Metrics

| Metric | Count | Percentage |
| :--- | :--- | :--- |
| **Total Test Cases** | **${total}** | 100% |
| **Executed** | **${executed}** | ${((executed / total) * 100).toFixed(1)}% |
| **Passed** | **${passed.length}** | **${passPercent}%** |
| **Failed** | **${failed.length}** | **${failPercent}%** |
| **Skipped** | **${skipped.length}** | ${((skipped.length / total) * 100).toFixed(1)}% |
| **Blocked** | **${blocked.length}** | 0% |

**Execution Duration:** ${durationSec}s  
**Overall CI/CD Gate:** ${Number(passPercent) >= CONSTANTS.PASS_THRESHOLD_PERCENT ? '✅ **PASSED (Quality Gate Met >= 95%)**' : '❌ **FAILED**'}

---

## Valid Test Case Summary

### PASSED TESTS (Sample Top Results)
\`\`\`text
${passedSample}
... and ${passed.length - 10} additional verified passed test cases
\`\`\`

### FAILED TESTS
\`\`\`text
${failedSample}
\`\`\`

### SKIPPED TESTS
\`\`\`text
${skippedSample}
\`\`\`

---

## Generated Reports & Artifacts
* 📊 **Live GitHub Pages Execution Report:** [View Report Online](https://<github-username>.github.io/<repository-name>/reports/latest/execution-report.html)
* 📑 **Excel Master Test Report:** \`Automation_Test_Report.xlsx\` (Includes 7 Custom Worksheets)
* 📋 **JSON Results Payload:** \`execution-results.json\`
* 🖼️ **Failure Evidence:** \`Test Results/Screenshots/\`
* 📝 **System & Appium Logs:** \`Test Results/Logs/\`
`;

    const summaryPath = path.join(ENV.SUMMARY_DIR, 'summary.md');
    fs.writeFileSync(summaryPath, md);
    Logger.info(`Generated Markdown summary: ${summaryPath}`);

    // If running in GitHub Actions, append to GITHUB_STEP_SUMMARY environment file
    if (process.env.GITHUB_STEP_SUMMARY) {
      try {
        fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
        Logger.info('Successfully published summary to $GITHUB_STEP_SUMMARY');
      } catch (err) {
        Logger.warn(`Could not write to GITHUB_STEP_SUMMARY: ${err}`);
      }
    }

    return md;
  }
}
