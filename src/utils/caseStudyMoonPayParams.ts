import { CaseStudyTokenKey, moonPayCodeForToken } from './caseStudyCrypto';

function moonPayEnvironment(): 'sandbox' | 'production' {
  return process.env.REACT_APP_MOONPAY_ENVIRONMENT === 'production' ? 'production' : 'sandbox';
}

function formatFiatAmount(amount: number): string {
  return String(Math.max(20, Math.round(amount * 100) / 100));
}

export function buildCaseStudyMoonPayParams(
  walletAddress: string,
  fiatAmount: number,
  fiatCurrency: string,
  tokenKey: CaseStudyTokenKey,
): Record<string, string> {
  const env = moonPayEnvironment();
  const fiat = fiatCurrency.trim().toLowerCase() || 'usd';

  return {
    baseCurrencyCode: fiat,
    baseCurrencyAmount: formatFiatAmount(fiatAmount),
    defaultCurrencyCode: moonPayCodeForToken(tokenKey, env === 'sandbox'),
    walletAddress,
  };
}

export function caseStudyMoonPayEnvironment(): 'sandbox' | 'production' {
  return moonPayEnvironment();
}
