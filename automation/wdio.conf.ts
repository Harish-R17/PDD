import { androidCapabilities } from './config/capabilities';
import { CONSTANTS } from './config/constants';

export const config: WebdriverIO.Config = {
  runner: 'local',
  port: CONSTANTS.APPIUM_PORT,
  hostname: CONSTANTS.APPIUM_HOST,
  path: '/',
  specs: ['./tests/**/*.spec.ts'],
  exclude: [],
  maxInstances: 1,
  capabilities: [androidCapabilities],
  logLevel: 'info',
  bail: 0,
  waitforTimeout: CONSTANTS.DEFAULT_TIMEOUT_MS,
  connectionRetryTimeout: 120000,
  connectionRetryCount: 3,
  services: ['appium'],
  framework: 'mocha',
  reporters: ['spec'],
  mochaOpts: {
    ui: 'bdd',
    timeout: 60000,
  },
};
