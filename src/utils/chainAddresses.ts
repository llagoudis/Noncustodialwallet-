import { bech32 } from 'bech32';
import { HDKey } from '@scure/bip32';
import { mnemonicToSeedSync } from '@scure/bip39';
import { ripemd160 } from '@noble/hashes/legacy.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { ethers } from 'ethers';

export interface ChainAddresses {
  evm: string;
  bitcoin: string;
  tron: string;
}

const BASE58_ALPHABET = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';

function base58Encode(bytes: Uint8Array): string {
  let zeros = 0;
  while (zeros < bytes.length && bytes[zeros] === 0) zeros += 1;

  const input = Array.from(bytes);
  const encoded: number[] = [];

  let startAt = zeros;
  while (startAt < input.length) {
    let carry = input[startAt];
    for (let j = encoded.length - 1; j >= 0; j -= 1) {
      const value = encoded[j] * 256 + carry;
      encoded[j] = value % 58;
      carry = Math.floor(value / 58);
    }
    while (carry > 0) {
      encoded.unshift(carry % 58);
      carry = Math.floor(carry / 58);
    }
    startAt += 1;
  }

  return (
    '1'.repeat(zeros) +
    encoded.map((digit) => BASE58_ALPHABET[digit]).join('')
  );
}

function base58CheckEncode(payload: Uint8Array): string {
  const checksum = sha256(sha256(payload)).slice(0, 4);
  const combined = new Uint8Array(payload.length + 4);
  combined.set(payload);
  combined.set(checksum, payload.length);
  return base58Encode(combined);
}

function hash160(data: Uint8Array): Uint8Array {
  return ripemd160(sha256(data));
}

/** BIP84 native SegWit (bc1…) — standard path for modern Bitcoin wallets. */
export function deriveBitcoinAddress(mnemonic: string): string {
  const seed = mnemonicToSeedSync(mnemonic.trim().toLowerCase());
  const root = HDKey.fromMasterSeed(seed);
  const child = root.derive("m/84'/0'/0'/0/0");
  if (!child.publicKey) {
    throw new Error('Could not derive Bitcoin public key.');
  }

  const witnessProgram = hash160(child.publicKey);
  const words = bech32.toWords(witnessProgram);
  return bech32.encode('bc', [0, ...words]);
}

/** TRON address (base58, starts with T) from the same EVM private key. */
export function deriveTronAddress(mnemonic: string): string {
  const wallet = ethers.Wallet.fromPhrase(mnemonic.trim().toLowerCase());
  const uncompressed = ethers.SigningKey.computePublicKey(wallet.privateKey, false);
  const pubKeyBytes = ethers.getBytes(uncompressed).slice(1);
  const hash = ethers.getBytes(ethers.keccak256(pubKeyBytes));
  const addressBytes = hash.slice(-20);

  const tronPayload = new Uint8Array(21);
  tronPayload[0] = 0x41;
  tronPayload.set(addressBytes, 1);

  return base58CheckEncode(tronPayload);
}

export function deriveEvmAddress(mnemonic: string): string {
  return ethers.Wallet.fromPhrase(mnemonic.trim().toLowerCase()).address;
}

export function deriveAllChainAddresses(mnemonic: string): ChainAddresses {
  const normalized = mnemonic.trim().toLowerCase().replace(/\s+/g, ' ');
  return {
    evm: deriveEvmAddress(normalized),
    bitcoin: deriveBitcoinAddress(normalized),
    tron: deriveTronAddress(normalized),
  };
}
