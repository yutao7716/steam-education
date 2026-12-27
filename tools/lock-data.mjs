// ゲームの中身を合言葉で暗号化する。 使い方: node tools/lock-data.mjs
//   元データ private/（Gitに入れない） → 公開用 data/*.enc と data/lock.json
// 合言葉はどこにも保存しない。忘れると、別の合言葉で暗号化しなおすことになる。
//   --remote  Macのキーチェーンに登録したかぎで暗号化する（何も聞かない。遠隔での更新用）
//   --forget  キーチェーンに登録したかぎを消す
// 登録するのは、合言葉そのものではなく、合言葉から作ったかぎ。合言葉を変えると、前のかぎは使えなくなる。
import { webcrypto as wc, createHash, randomInt } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import readline from 'node:readline';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'private'), OUT = join(ROOT, 'data'), LOCK = join(OUT, 'lock.json');
const ITER = 600000, MIN = 16;
const enc = new TextEncoder();
const normalize = s => s.normalize('NFKC').toLowerCase().replace(/[\s\-‐-―ー]+/g, '');   // kyotsu/lock.js と同じ規則
const stop = m => { console.log(m); process.exit(1); };

// ゲームのページ。中身は暗号化してあり、kyotsu/lock.js が開いて入れかえる
const stub = name => `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>スチームとっきゅう</title>
</head>
<body style="margin:0;background:#3fb8e6">
<script src="../kyotsu/lock.js"></script>
<script>SteamLock.page('${name}')</script>
</body>
</html>
`;
// private/ にあるプログラムはページの中に入れて、いっしょに暗号化する。公開の部品（kyotsu/ など）は読みこみのまま
function bundle(name) {
  return readFileSync(join(SRC, name, 'index.html'), 'utf8').replace(/<script src="([^"]+)"><\/script>/g, (tag, src) => {
    if (/^https?:/.test(src)) return tag;
    const path = join(name, src.split('?')[0]), mine = resolve(SRC, path);
    if (!existsSync(mine)) return existsSync(join(ROOT, path)) ? tag : stop(`${name} が使う ${src} が見つかりません。何も変更していません。`);
    const js = readFileSync(mine, 'utf8');
    if (/<\/script|<!--/i.test(js)) stop(`private/${path} に </script か <!-- があるので、まとめられません。何も変更していません。`);
    return `<script>\n${js}\n</script>`;
  });
}
function sources() {
  if (!existsSync(SRC)) stop('private/ フォルダが見つかりません。');
  const names = readdirSync(SRC).filter(n => existsSync(join(SRC, n, 'index.html'))).sort();
  if (!names.length) stop('private/ にゲームがありません。');
  return Object.fromEntries(names.map(n => [n, bundle(n)]));
}
// Macのキーチェーン。かぎはコマンドの引数に書かず（ほかのアプリから見えるため）、画面にも出さない
const SECURITY = '/usr/bin/security', ITEM = '-a steam-tokkyu -s steam-tokkyu-kagi';
const hasKeychain = existsSync(SECURITY);
const keychain = {
  get() {                                    // { salt, raw } か null
    const r = spawnSync(SECURITY, ['find-generic-password', ...ITEM.split(' '), '-w'], { encoding: 'utf8', timeout: 20000 });
    const [salt, raw] = r.status === 0 ? r.stdout.trim().split(' ') : [];
    return raw ? { salt, raw: Buffer.from(raw, 'base64') } : null;
  },
  set(salt, raw) {
    spawnSync(SECURITY, ['-i'], { input: `add-generic-password -U ${ITEM} -w "${salt} ${raw.toString('base64')}"\n`, encoding: 'utf8', timeout: 60000 });
    const now = this.get();
    return now?.salt === salt && now.raw.equals(raw);
  },
  forget: () => spawnSync(SECURITY, ['delete-generic-password', ...ITEM.split(' ')], { stdio: 'ignore' }).status === 0,
};
let lines = null;
function ask(q, hide) {
  if (!process.stdin.isTTY) {               // 自動テスト用
    lines ??= readFileSync(0, 'utf8').split('\n');
    return Promise.resolve(lines.shift() ?? '');
  }
  return new Promise(r => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl.on('SIGINT', () => stop('\nやめました。'));
    rl.question(q, a => { rl.close(); if (hide) console.log(); r(a); });
    if (hide) rl._writeToOutput = s => { if (s.includes(q)) process.stdout.write(q); };
  });
}
async function derive(pass, salt, iterations) {
  const m = await wc.subtle.importKey('raw', enc.encode(normalize(pass)), 'PBKDF2', false, ['deriveBits']);
  return Buffer.from(await wc.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, m, 256));
}
const useKey = raw => wc.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
async function unseal(name, key) {
  const d = readFileSync(join(OUT, name + '.enc'));
  return Buffer.from(await wc.subtle.decrypt({ name: 'AES-GCM', iv: d.subarray(0, 12), additionalData: enc.encode(name) }, key, d.subarray(12))).toString('utf8');
}
async function seal(name, text, key) {
  const iv = wc.getRandomValues(new Uint8Array(12));
  const ct = await wc.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(name) }, key, enc.encode(text));
  return Buffer.concat([iv, Buffer.from(ct)]);
}
// おすすめの合言葉：下の単語から6語をえらぶ
const WORDS = `acorn album angel ankle apple apron arrow autumn bacon badge baker bamboo banana basket beach beard berry bicycle blanket
blossom bottle bowl branch bread breeze brick bridge brother brush bubble bucket butter button cabin cactus camel camera candle candy
canoe canyon carpet carrot castle cereal chair chalk cheese cherry chess chicken circle circus clock cloud clover coconut coffee comet
cookie copper coral corner cotton cousin cradle crane crayon cream crown cup curtain cushion dance desert diamond dinner doctor dolphin
donkey door dragon drawer dream drum duck eagle earth echo elbow engine eraser evening falcon farmer feather fence ferry finger flag
flame flower flute forest fossil fountain fox frog garden garlic giraffe glass globe glove goat grape grass guitar hammer harbor harp
hat hazel helmet hill honey horse hotel island ivory jacket jelly jewel jungle kettle kitchen kite kitten knee ladder lake lamp lantern
leaf lemon letter library lily lion lizard lunch magnet mango maple marble market meadow melon milk mirror monkey moon morning motor
mountain mouse muffin museum music napkin needle nest noodle north nurse ocean olive onion orange orchid otter oven owl paint palace
panda paper parade parrot peach peanut pearl pebble pencil penguin pepper piano picnic pillow pilot planet plate pocket pond potato
prince pumpkin puppet puppy puzzle queen rabbit radio rain ribbon rice ring river road robot rocket roof rose ruler sail salad salt
sand sandal scarf school season shadow sheep shell ship shoe silver sister sky smile snow soap sock soup spider spoon spring square
squirrel stairs star station stone storm story straw summer sun swan sweater table tail teacher tennis thumb tiger toast tomato tower
train tree truck trumpet tulip tunnel turtle uncle valley velvet village violin voice wagon walnut water whale wheat wheel whistle
window winter wolf wood yellow yogurt zebra zipper`.split(/\s+/);
const suggest = () => Array.from({ length: 6 }, () => WORDS[randomInt(WORDS.length)]).join(' ');
async function newPass() {
  for (;;) {
    console.log(`\n新しい合言葉を決めます（英語の文字で、空白をのぞいて${MIN}文字以上）。\n何も入れずに Enter を押すと、おすすめの合言葉を作ります。\n入力した文字は画面に出ません。`);
    const a = await ask('合言葉: ', true);
    if (!a.trim()) {
      if (lines && !lines.length) stop('合言葉が入力されていません。何も変更していません。');
      const s = suggest();
      console.log(`\nおすすめの合言葉:\n\n    ${s}\n`);
      if (/^y/i.test(await ask('これを使いますか？ メモしてから y を入れてください (y/n): '))) return s;
      continue;
    }
    if (normalize(a).length < MIN) { console.log(`短すぎます。${MIN}文字以上にしてください。`); continue; }
    if (normalize(await ask('もう一度: ', true)) !== normalize(a)) { console.log('2回の入力がちがいます。'); continue; }
    return a;
  }
}

const mode = process.argv[2] ?? '';
if (!['', '--remote', '--forget'].includes(mode)) stop('使い方: node tools/lock-data.mjs [--remote | --forget]');
if (mode && !hasKeychain) stop('この端末にはキーチェーンがありません。Macで実行してください。');
if (mode === '--forget') stop(keychain.forget() ? '登録したかぎを消しました。' : '登録したかぎは見つかりませんでした。');

const src = sources();
let info = existsSync(LOCK) ? JSON.parse(readFileSync(LOCK, 'utf8')) : null, key = null, raw = null;
if (mode === '--remote') {
  const k = keychain.get(), again = '「合言葉で暗号化.command」を開いて、登録してください。何も変更していません。';
  if (!k) stop('かぎがキーチェーンにないか、読めません。' + again);
  if (!info || k.salt !== info.salt) stop('登録したかぎは、前の合言葉のものです。' + again);
  key = await useKey(raw = k.raw);
  try { await unseal(info.check, key); } catch { stop('登録したかぎでは開けません。' + again); }
} else if (info) {
  const a = await ask('今の合言葉（合言葉を変えるときは、何も入れずに Enter）: ', true);
  if (a.trim()) {
    key = await useKey(raw = await derive(a, Buffer.from(info.salt, 'base64'), info.iterations));
    try { await unseal(info.check, key); } catch { stop('合言葉がちがいます。何も変更していません。'); }
  } else if (!/^y/i.test(await ask('合言葉を変えると、すべての端末でもう一度入力が必要になります。変えますか？ (y/n): '))) stop('やめました。');
}
let salt = info?.salt;
if (!key) {
  salt = Buffer.from(wc.getRandomValues(new Uint8Array(16))).toString('base64');
  key = await useKey(raw = await derive(await newPass(), Buffer.from(salt, 'base64'), ITER));
  info = null;
}
mkdirSync(OUT, { recursive: true });
const files = {}, sealed = {};
let changed = 0;
for (const [name, text] of Object.entries(src)) {
  if (info?.files[name] && existsSync(join(OUT, name + '.enc')) && await unseal(name, key).catch(() => null) === text) { files[name] = info.files[name]; continue; }
  const d = sealed[name] = await seal(name, text, key);
  files[name] = createHash('sha256').update(d).digest('hex').slice(0, 12); changed++;
}
for (const n in sealed) writeFileSync(join(OUT, n + '.enc'), sealed[n]);
const check = Object.keys(src).sort((a, b) => src[a].length - src[b].length)[0];
writeFileSync(LOCK, JSON.stringify({ v: 1, salt, iterations: ITER, check, files }, null, 1) + '\n');
for (const n in src) {
  if (await unseal(n, key) !== src[n]) stop(`確認に失敗しました: ${n}`);
  const page = join(ROOT, n, 'index.html');
  mkdirSync(dirname(page), { recursive: true });
  if (!existsSync(page) || readFileSync(page, 'utf8') !== stub(n)) writeFileSync(page, stub(n));
}
console.log(`\n完了しました。${Object.keys(src).length}個のうち${changed}個を暗号化し、元どおり開けることを確認しました。`);

// 遠隔で更新できるように、かぎを登録する（はじめの1回と、合言葉を変えたときだけ聞く）
if (!mode && hasKeychain && keychain.get()?.salt !== salt) {
  console.log('\n遠隔でも暗号化できるように、このMacのキーチェーンにかぎを登録できます。\n登録すると、このMacを操作できる人や、接続中のClaudeも、合言葉なしで中身を開けるようになります。\n合言葉そのものは登録しません。');
  if (/^[yｙ]/i.test(await ask('登録しますか？ (y/n): ')))
    console.log(keychain.set(salt, raw) ? '\n登録しました。次からは遠隔で更新できます。' : '\n登録できませんでした。暗号化は終わっています。この画面をClaudeに見せてください。');
}
