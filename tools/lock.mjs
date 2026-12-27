// あいことばを決める・変える。 使い方: node tools/lock.mjs
// kyotsu/lock.js の LOCK を書きかえる。あいことばそのものは、どこにも保存しない。
// 変えると、すべての端末でもう一度入力が必要になる。
import { webcrypto as wc } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const FILE = new URL('../kyotsu/lock.js', import.meta.url), ITER = 600000, MIN = 8;
const norm = s => s.normalize('NFKC').toLowerCase().replace(/[\s\-‐-―ー]+/g, '');   // kyotsu/lock.js と同じ規則
const b64 = a => Buffer.from(a).toString('base64');

const rl = createInterface({ input: process.stdin, output: process.stdout });
const word = norm(await rl.question(`新しいあいことば（英語の文字で、空白をのぞいて${MIN}文字以上）: `));
rl.close();
if (word.length < MIN) { console.error('短すぎます。何も変更していません。'); process.exit(1); }

const salt = wc.getRandomValues(new Uint8Array(16));
const k = await wc.subtle.importKey('raw', new TextEncoder().encode(word), 'PBKDF2', false, ['deriveBits']);
const raw = await wc.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, k, 256);
const lock = { salt: b64(salt), iter: ITER, check: b64(await wc.subtle.digest('SHA-256', raw)) };
const was = readFileSync(FILE, 'utf8'), now = was.replace(/^const LOCK=.*$/m, () => `const LOCK=${JSON.stringify(lock)};`);
if (now === was) { console.error('kyotsu/lock.js の LOCK が見つかりません。'); process.exit(1); }
writeFileSync(FILE, now);
console.log('あいことばを変えました。kyotsu/lock.js を公開すると使えます。');
