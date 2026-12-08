// オフラインで遊ぶためのサービスワーカー（2026-11-20 本人「wifiでゲームを落として、オフラインでも遊べるようにはできる？」→「作る」）。
// `npm run build` の最後に vite.config.ts の offline が、このファイルをそのまま dist/sw.js に写し、中身の一覧と版を dist/version.json に書く。
// ・はじめて開いた時に、ゲームの全部をこの端末に保存する。そのあとは電波が無くても、保存した物から開く
// ・公開し直しても、ここは勝手に落とさない・入れ替えない（2026-12-08）。画面が version.json を見比べて「更新しますか？ 約 n MB」と聞き、
//   「更新する」で変わったファイルだけ落として、META の current を書き換える（src/ui/updatePrompt.ts）。ここは current の版の保存から出すだけ
// ・保存データ（お金・景品など）は localStorage にあり、ここでは触らない
// ・ほかのタブが更新しても、前の版のまま開いているタブには前の版の物を出す（2026-12-08 BUG-03）。前の版の保存は、使うタブが無くなってから画面が消す（updatePrompt.ts の tidy）
const META = 'cranelife-meta', PREFIX = 'crane-life-';

const getMeta = async name => (await (await caches.open(META)).match(name))?.json();
/** どの画面をどの版で開いたか（META の client/<画面の番号>）。もう無い画面の分は消す（画面を開くのは待たせない） */
async function remember(id, version) {
  const meta = await caches.open(META), open = (await self.clients.matchAll({includeUncontrolled: true})).map(c => c.id);
  for (const req of await meta.keys()) if (req.url.includes('/client/') && !open.some(o => req.url.endsWith(o))) await meta.delete(req);
  await meta.put(`client/${id}`, new Response(JSON.stringify(version)));
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // もう版を覚えている（このファイルだけが変わった）：何も落とさず替わる
    if (await getMeta('current')) return self.skipWaiting();
    // はじめて、または 2026-12-08 より前の版から：全部保存する。前の版の画面は「更新しますか？」を出せないので、ここで新しい版にする（閉じて開き直した時から）
    const res = await fetch(`version.json?dl=${Date.now()}`, {cache: 'no-store'});
    if (!res.ok) throw new Error('version.json');
    const next = await res.json(), cache = await caches.open(PREFIX + next.version);
    const olds = await Promise.all((await caches.keys()).filter(k => k.startsWith(PREFIX) && k !== PREFIX + next.version).map(k => caches.open(k)));
    const need = [];
    for (const f of Object.keys(next.files)) {
      // assets/ は名前に中身のハッシュが付く＝前の版と同じ名前なら同じ中身
      let hit;
      if (f.startsWith('assets/')) for (const o of olds) if ((hit = await o.match(f, {ignoreVary: true}))) break;
      if (hit) await cache.put(f, hit);
      else need.push(new Request(f, {cache: 'reload'}));   // 古い版の HTTP の保存を使わず、公開先から取り直す
    }
    await cache.addAll(need);
    await (await caches.open(META)).put('next', new Response(JSON.stringify(next)));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const next = await getMeta('next');
    if (next) {
      const meta = await caches.open(META);
      await meta.put('current', new Response(JSON.stringify(next)));
      await meta.delete('next');
      for (const key of await caches.keys()) if (key.startsWith(PREFIX) && key !== PREFIX + next.version) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request, url = new URL(req.url);
  // ?dl= は更新のための取り直し（updatePrompt.ts）：保存した物を返さず、そのままネットへ
  if (req.method !== 'GET' || url.origin !== location.origin || url.searchParams.has('dl')) return;
  event.respondWith((async () => {
    const now = await getMeta('current');
    if (!now) return fetch(req);
    let cache = await caches.open(PREFIX + now.version);
    // ページを開く時は、いつも保存した index.html（URL に ?v=2 などが付いていても）
    if (req.mode === 'navigate') {
      if (event.resultingClientId) event.waitUntil(remember(event.resultingClientId, now.version).catch(() => { /* なくてもよい */ }));
      return (await cache.match('index.html', {ignoreVary: true})) ?? fetch(req);
    }
    // ignoreVary：保存した時（Origin なし）と読む時（モジュールの読み込みは Origin あり）で、Vary の付いた返事が別物とみなされて出せなかった
    const opt = {ignoreSearch: true, ignoreVary: true}, old = (await getMeta('old')) ?? [];
    if (old.length) {
      // 前の版で開いているタブには、その版から。音のファイルは版が変わっても名前が同じなので、いまの版から出すと中身がずれる
      const v = event.clientId && await getMeta(`client/${event.clientId}`);
      if (old.includes(v)) cache = await caches.open(PREFIX + v);
    }
    let hit = await cache.match(req, opt);
    // Worker からの読み込みなど、どの画面の物か分からない時は、前の版も見る（assets/ は名前に中身のハッシュが付く）
    for (const o of old) hit ??= await (await caches.open(PREFIX + o)).match(req, opt);
    if (hit) return hit;
    try { return await fetch(req); } catch { return new Response('', {status: 504, statusText: 'offline'}); }
  })());
});
