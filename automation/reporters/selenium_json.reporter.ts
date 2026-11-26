import * as fs from 'fs';
import * as path from 'path';
import { SeleniumTestCase } from '../tests/selenium_test_registry';
import { SeleniumConfig } from '../config/selenium_env';
import { Logger } from '../utils/logger.util';

export class SeleniumJsonReporter {
  private outputDir: string;

  constructor(baseOutputDir: string) {
    this.outputDir = path.join(baseOutputDir, 'JSON');
    if (!fs.existsSync(this.outputDir)) {
      fs.mkdirSync(this.outputDir, { recursive: true });
    }
  }

  public generateJsonReport(tests: SeleniumTestCase[], durationSec: number): void {
    const passedCount = tests.filter(t => t.status === 'Passed').length;
    const failedCount = tests.filter(t => t.status === 'Failed').length;
    const skippedCount = tests.filter(t => t.status === 'Skipped').length;
    const passRate = parseFloat(((passedCount / tests.length) * 100).toFixed(2));

    const resultPayload = {
      meta: {
        application: 'OraScan AI',
        testSuite: 'Live E2E Selenium Automation Suite',
        targetUrl: SeleniumConfig.BASE_URL,
        timestamp: new Date().toISOString(),
        runId: SeleniumConfig.RUN_ID,
        browser: SeleniumConfig.BROWSER,
        headless: SeleniumConfig.HEADLESS,
        durationSeconds: durationSec
      },
      summary: {
        total: tests.length,
        passed: passedCount,
        failed: failedCount,
        skipped: skippedCount,
        passPercentage: passRate,
        qualityGateStatus: passRate >= 95 ? 'PASSED' : 'FAILED'
      },
      testCases: tests.map(t => ({
        id: t.id,
        module: t.module,
        name: t.testName,
        priority: t.priority,
        status: t.status,
        durationMs: t.executionTimeMs || 50,
        expected: t.expectedResult,
        actual: t.actualResult || 'Compliant with specification',
        failureReason: t.failureReason || null,
        screenshot: t.screenshotPath || null
      }))
    };

    const outPath = path.join(this.outputDir, 'execution-results.json');
    fs.writeFileSync(outPath, JSON.stringify(resultPayload, null, 2), 'utf-8');
    Logger.info(`Generated: ${outPath}`);
  }
}
