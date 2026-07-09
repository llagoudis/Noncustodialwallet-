import { getMoonPayWidgetBaseUrl } from './moonPayConfig';

const SDK_SRC = 'https://static.moonpay.com/web-sdk/v1/moonpay-web-sdk.min.js';
const POLL_MS = 100;
const MAX_POLLS = 100;

function waitForMoonPayInit(): Promise<NonNullable<Window['MoonPayWebSdk']>['init']> {
  return new Promise((resolve, reject) => {
    let polls = 0;

    const check = () => {
      const init = window.MoonPayWebSdk?.init;
      if (init) {
        resolve(init);
        return;
      }

      polls += 1;
      if (polls > MAX_POLLS) {
        reject(new Error('MoonPay SDK loaded but did not initialize. Try disabling ad blockers.'));
        return;
      }

      setTimeout(check, POLL_MS);
    };

    check();
  });
}

function injectMoonPayScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${SDK_SRC}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener(
        'error',
        () => reject(new Error('Failed to load MoonPayWebSdk script.')),
        { once: true },
      );
      if (window.MoonPayWebSdk?.init) {
        resolve();
      }
      return;
    }

    const script = document.createElement('script');
    script.async = true;
    script.src = SDK_SRC;
    script.addEventListener('load', () => resolve(), { once: true });
    script.addEventListener(
      'error',
      () =>
        reject(
          new Error(
            'Failed to load MoonPayWebSdk script. Disable ad blockers or privacy extensions and reload.',
          ),
        ),
      { once: true },
    );
    document.head.appendChild(script);
  });
}

export async function ensureMoonPaySdk(): Promise<NonNullable<Window['MoonPayWebSdk']>['init']> {
  if (window.MoonPayWebSdk?.init) {
    return window.MoonPayWebSdk.init;
  }

  await injectMoonPayScript();
  return waitForMoonPayInit();
}

export function buildMoonPayHostedCheckoutUrl(params: Record<string, string>): string {
  const base = getMoonPayWidgetBaseUrl();
  const query = new URLSearchParams(params);
  return `${base}?${query.toString()}`;
}

export function openMoonPayHostedCheckout(params: Record<string, string>): boolean {
  const url = buildMoonPayHostedCheckoutUrl(params);
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  return opened != null;
}
