import * as path from 'path';

export const ENV = {
  IS_CI: process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true',
  RUN_ID: process.env.GITHUB_RUN_NUMBER || 'local-' + Date.now(),
  BRANCH: process.env.GITHUB_REF_NAME || 'main',
  COMMIT_SHA: (process.env.GITHUB_SHA || 'dev-local').substring(0, 7),
  REPORTS_DIR: path.resolve(__dirname, '../../Test Results'),
  PAGES_REPORTS_DIR: path.resolve(__dirname, '../../reports'),
  SCREENSHOTS_DIR: path.resolve(__dirname, '../../Test Results/Screenshots'),
  LOGS_DIR: path.resolve(__dirname, '../../Test Results/Logs'),
  EXCEL_DIR: path.resolve(__dirname, '../../Test Results/Excel'),
  HTML_DIR: path.resolve(__dirname, '../../Test Results/HTML'),
  JSON_DIR: path.resolve(__dirname, '../../Test Results/JSON'),
  SUMMARY_DIR: path.resolve(__dirname, '../../Test Results/Summary'),
};
