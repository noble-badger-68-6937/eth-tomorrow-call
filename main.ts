// ETH Tomorrow price call for make.fun
// (u-hamsyh-eth-tomorrow-sharpest-price-call-wins-3-9e1074d0).
//
// The program writes one short forecast to /output/entry.txt. The text is
// fixed at build time: the sandbox has no network, so the call, thesis and
// invalidation level are embedded here, researched on 2026-12-06 ~07:00 CST
// (ETH ~$1,335; sources: CoinGlass, CoinGecko via Bybit, Finnhub, The Coin
// Republic, CoinCentral, Coinpaper, TradingView/Crypto Briefing).
//
// Local run:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { chmodSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ENTRY = `Call: ETH trades up to $1,420-$1,460 by end of Dec 7, from ~$1,335 now.

Thesis: the Dec 4-5 crash was a liquidation cascade, not new supply - $3.55B wiped out in 24h, $600M of it ETH, a 35,000 wETH Aave liquidation, OKX ETH open interest -9% in one hour. Forced selling is exhausted and open interest has reset lower; with daily RSI at 18 the marginal flow flips to short-covering as thin weekend liquidity meets Monday's Asia open. First magnet: $1,420, where late shorts cover.

Wrong if: ETH closes a 4h candle below $1,300 - that breaks the cycle low and reopens the cascade toward $1,250.`;

// Gate: /output/entry.txt must be UTF-8 text of 1 to 600 characters.
if (ENTRY.length < 1 || ENTRY.length > 600) {
  throw new Error(`entry is ${ENTRY.length} characters, must be 1-600`);
}

// The judge's brief needs all three parts in the text: a price call, a
// thesis with a mechanism, and a checkable invalidation level. Fail loudly
// instead of submitting a text that is missing one.
for (const part of ['Call:', 'Thesis:', 'Wrong if:']) {
  if (!ENTRY.includes(part)) throw new Error(`entry is missing ${part}`);
}
if (!/\$\d/.test(ENTRY)) throw new Error('entry names no price level');

const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Never delete the output directory itself (EPERM as user 65534 in the
// sandbox): empty only its contents, chmod before unlink.
mkdirSync(O, { recursive: true });
for (const name of readdirSync(O)) {
  const p = join(O, name);
  try { chmodSync(p, 0o700); } catch { /* best effort */ }
  rmSync(p, { recursive: true, force: true });
}
if (statSync(O).isDirectory() === false) throw new Error(`${O} is not a directory`);
writeFileSync(join(O, 'entry.txt'), ENTRY + '\n', 'utf8');
