/** MoonPay publishable sandbox key — safe to expose client-side; override via REACT_APP_MOONPAY_API_KEY. */
const SANDBOX_PUBLISHABLE_KEY = 'pk_test_wJaRtpg2Iy5Vv4foxNHKAeULumtgI8x';

export function getMoonPayEnvironment(): 'sandbox' | 'production' {
  return process.env.REACT_APP_MOONPAY_ENVIRONMENT === 'production' ? 'production' : 'sandbox';
}

export function getMoonPayApiKey(): string {
  const fromEnv = (process.env.REACT_APP_MOONPAY_API_KEY ?? '').trim();
  if (fromEnv) return fromEnv;

  if (getMoonPayEnvironment() === 'sandbox') {
    return SANDBOX_PUBLISHABLE_KEY;
  }

  return '';
}

const MOONPAY_WIDGET_BASE_URL = 'https://buy.moonpay.com';

export function getMoonPayWidgetBaseUrl(): string {
  // Sandbox uses pk_test on buy.moonpay.com (official MoonPay path). The SDK default
  // buy-sandbox.moonpay.com fails DNS on some networks/regions.
  return MOONPAY_WIDGET_BASE_URL;
}

export function isMoonPayConfigured(): boolean {
  return getMoonPayApiKey().length > 0;
}
