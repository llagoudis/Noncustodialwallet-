let sessionMnemonic: string | null = null;

export function setSessionMnemonic(mnemonic: string | null): void {
  sessionMnemonic = mnemonic;
}

export function getSessionMnemonic(): string | null {
  return sessionMnemonic;
}

export function clearSessionMnemonic(): void {
  sessionMnemonic = null;
}
