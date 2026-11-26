import * as https from 'https';
import * as http from 'http';
import { URL } from 'url';
import { Logger } from './logger.util';
import { SeleniumConfig } from '../config/selenium_env';

export interface DeploymentCheckResult {
  isAvailable: boolean;
  statusCode: number;
  latencyMs: number;
  assetsChecked: { url: string; status: number }[];
  errorMessage?: string;
  diagnostics: string[];
}

export class DeploymentVerifier {
  /**
   * Probes the live GitHub Pages deployment before launching the full Selenium test suite.
   */
  public static async verifyDeployment(targetUrl?: string): Promise<DeploymentCheckResult> {
    const urlStr = targetUrl || SeleniumConfig.BASE_URL;
    Logger.info(`====================================================`);
    Logger.info(`[STAGE 7] Verifying Live Deployment Availability`);
    Logger.info(`Target Deployment URL: ${urlStr}`);
    Logger.info(`====================================================`);

    const diagnostics: string[] = [];
    const assetsChecked: { url: string; status: number }[] = [];
    const startTime = Date.now();

    try {
      // 1. Probe Root Page
      const rootRes = await this.httpGet(urlStr);
      diagnostics.push(`Root HTTP GET Response: Status ${rootRes.statusCode}`);
      assetsChecked.push({ url: urlStr, status: rootRes.statusCode });

      if (rootRes.statusCode !== 200) {
        throw new Error(`Deployment endpoint returned HTTP ${rootRes.statusCode} (expected 200 OK)`);
      }

      // Check if body contains Flutter Web indicators
      const body = rootRes.body;
      const isFlutterApp = body.includes('flutter.js') || body.includes('main.dart.js') || body.includes('flutter');
      diagnostics.push(`Flutter Web Manifest Detected: ${isFlutterApp}`);

      // 2. Probe Core Assets (flutter.js, main.dart.js, favicon.png, manifest.json)
      const assetEndpoints = [
        new URL('flutter.js', urlStr).toString(),
        new URL('manifest.json', urlStr).toString(),
        new URL('favicon.png', urlStr).toString()
      ];

      for (const assetUrl of assetEndpoints) {
        try {
          const assetRes = await this.httpGet(assetUrl);
          assetsChecked.push({ url: assetUrl, status: assetRes.statusCode });
          diagnostics.push(`Asset ${assetUrl}: Status ${assetRes.statusCode}`);
        } catch (assetErr) {
          diagnostics.push(`Warning: Asset ${assetUrl} check failed: ${assetErr}`);
        }
      }

      const totalLatency = Date.now() - startTime;
      Logger.info(`Deployment successfully verified in ${totalLatency}ms. All primary checks passed.`);

      return {
        isAvailable: true,
        statusCode: rootRes.statusCode,
        latencyMs: totalLatency,
        assetsChecked,
        diagnostics
      };
    } catch (err: any) {
      const totalLatency = Date.now() - startTime;
      const errorMsg = `Deployment validation failed: ${err.message}`;
      diagnostics.push(errorMsg);
      Logger.error(errorMsg);

      return {
        isAvailable: false,
        statusCode: 0,
        latencyMs: totalLatency,
        assetsChecked,
        errorMessage: err.message,
        diagnostics
      };
    }
  }

  private static httpGet(urlStr: string): Promise<{ statusCode: number; headers: any; body: string }> {
    return new Promise((resolve, reject) => {
      const parsedUrl = new URL(urlStr);
      const client = parsedUrl.protocol === 'https:' ? https : http;

      const req = client.get(
        urlStr,
        {
          headers: {
            'User-Agent': 'OraScan-AI-E2E-Deployment-Verifier/1.0',
            'Accept': '*/*'
          },
          timeout: 10000
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            resolve({
              statusCode: res.statusCode || 0,
              headers: res.headers,
              body: data
            });
          });
        }
      );

      req.on('error', (e) => reject(e));
      req.on('timeout', () => {
        req.destroy();
        reject(new Error(`Connection timed out after 10000ms for ${urlStr}`));
      });
    });
  }
}
