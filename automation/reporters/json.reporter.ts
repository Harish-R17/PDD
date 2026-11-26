import * as fs from 'fs';
import * as path from 'path';
import { TestExecutionResult } from '../data/test_data';
import { ENV } from '../config/environment';
import { CONSTANTS } from '../config/constants';
import { Logger } from '../utils/logger.util';

export class JsonReporter {
  public static generateReports(results: TestExecutionResult[]): void {
    if (!fs.existsSync(ENV.JSON_DIR)) {
      fs.mkdirSync(ENV.JSON_DIR, { recursive: true });
    }

    const passed = results.filter((r) => r.status === 'PASSED').length;
    const failed = results.filter((r) => r.status === 'FAILED').length;
    const skipped = results.filter((r) => r.status === 'SKIPPED').length;
    const blocked = results.filter((r) => r.status === 'BLOCKED').length;

    const payload = {
      metadata: {
        buildNumber: ENV.RUN_ID,
        branch: ENV.BRANCH,
        commit: ENV.COMMIT_SHA,
        executionDate: new Date().toISOString(),
        device: CONSTANTS.DEVICE_NAME,
        androidVersion: CONSTANTS.PLATFORM_VERSION,
        appPackage: CONSTANTS.APP_PACKAGE,
        automationFramework: 'Appium-UiAutomator2-WebdriverIO-TS',
      },
      metrics: {
        total: results.length,
        executed: results.length - skipped,
        passed,
        failed,
        skipped,
        blocked,
        passPercentage: Number(((passed / results.length) * 100).toFixed(2)),
        failPercentage: Number(((failed / results.length) * 100).toFixed(2)),
        totalExecutionTimeMs: results.reduce((acc, r) => acc + r.executionTimeMs, 0),
      },
      results,
    };

    const outPath = path.join(ENV.JSON_DIR, 'execution-results.json');
    fs.writeFileSync(outPath, JSON.stringify(payload, null, 2));
    Logger.info(`Generated raw JSON report at: ${outPath}`);
  }
}
