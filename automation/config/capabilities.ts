import { CONSTANTS } from './constants';
import * as path from 'path';

export const androidCapabilities = {
  platformName: 'Android',
  'appium:automationName': 'UiAutomator2',
  'appium:deviceName': CONSTANTS.DEVICE_NAME,
  'appium:platformVersion': CONSTANTS.PLATFORM_VERSION,
  'appium:app': path.resolve(__dirname, CONSTANTS.APK_PATH),
  'appium:appPackage': CONSTANTS.APP_PACKAGE,
  'appium:appActivity': CONSTANTS.APP_ACTIVITY,
  'appium:noReset': false,
  'appium:fullReset': false,
  'appium:autoGrantPermissions': true,
  'appium:newCommandTimeout': 300,
  'appium:adbExecTimeout': 60000,
  'appium:uiautomator2ServerInstallTimeout': 60000,
  'appium:ensureWebviewsHavePages': true,
  'appium:nativeWebScreenshot': true,
  'appium:connectHardwareKeyboard': true,
};
