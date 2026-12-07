// オフラインで遊ぶためのサービスワーカー（2026-11-20 本人「wifiでゲームを落として、オフラインでも遊べるようにはできる？」→「作る」）。
// これはひな形。`npm run build` の最後に vite.config.ts の offline が、dist/ の中身の一覧と版（中身のハッシュ）を下の2か所に入れて dist/sw.js に書き出す。
// ・はじめて開いた時に、ゲームの全部（約 7.5MB）をこの端末に保存する。そのあとは電波が無くても、保存した物から開く
// ・公開し直したら：ネットにつないで開いた時に新しい版を裏で保存し、アプリを開き直した時から新しい版になる（遊んでいる途中で中身が入れ替わらないように）
// ・保存データ（お金・景品など）は localStorage にあり、ここでは触らない
const VERSION = 'cb2325160073';
const FILES = ["assets/appliances-DUDPU7Yb.webp","assets/arm-head-DPvWG-m0.glb","assets/board-DqcKDQg0.webp","assets/bridge-CJVhkLGM.webp","assets/bridge-hardware-D0awcwUm.glb","assets/clocks-CrmW0kmJ.webp","assets/croon-DP3EhnAj.webp","assets/drop-CRHAx95e.js","assets/drop-Ct6hWE6H.css","assets/drop-IsYaFBVS.webp","assets/flight-C9h29prm.webp","assets/flight-CdCkffxy.css","assets/flight-DZB2imV3.js","assets/gen-jean-CdbShlT-.webp","assets/gen-leo-Csl5nv0b.webp","assets/gen-luca-S2EjbQ3V.webp","assets/gomoku-Cg_3cvWi.css","assets/gomoku-CnzNiIu4.js","assets/gomoku-zvhhpXJW.svg","assets/gomokuWorker-BlmT93hC.js","assets/hakurai-waist-panel--9PCVP5e.webp","assets/hockey-DzCuNRxW.css","assets/hockey-HALHi1S8.js","assets/index-BPkEhak9.js","assets/index-CdrzhBBJ.css","assets/jump-D1H3z6zX.js","assets/jump-DcBB2Svh.webp","assets/jump-afBn_IKO.css","assets/komadai-BmCFXDtd.webp","assets/kou-gen-CfffIAgs.webp","assets/kou-kin-Dkyv75VX.webp","assets/kou-taiga-CzaOHZuj.webp","assets/kou-tetsu-zQCTqeML.webp","assets/lightsout-DMIkWqYA.js","assets/lightsout-ixDmsFlX.svg","assets/lightsout-zszkaJUA.css","assets/luxury-DXtvWj0b.webp","assets/mahjong-9p_Nh3VV.css","assets/mahjong-C_hGCu45.js","assets/mahjong-MzDSC9eT.webp","assets/mascots-jK7mVfpP.webp","assets/mask-4sCQXVaZ.webp","assets/merge-BlHy5tlq.js","assets/merge-DhgDdh3Y.css","assets/merge-Dk1l7pAq.webp","assets/mochiArt-fXTFemua.js","assets/pieces-C1N2mpiX.webp","assets/plinko-Csr5ZUud.webp","assets/plush2-BkAaqTiz.webp","assets/plush3-DJumm7x3.webp","assets/puku-B2q5QFfz.webp","assets/puku-DEbDk6Hz.js","assets/puku-kZoTsCPw.css","assets/pusher-B4pnZNqO.webp","assets/pusher-hall-CiYl76hX.webp","assets/pusher-set-DHWSsV-1.glb","assets/race-CbQGS6Xx.webp","assets/race-fleet-BIO3QLh8.glb","assets/race-foam-HHCOzTiQ.webp","assets/race-rider-D7wI4Mky.glb","assets/race-sky-Ca9iNuru.webp","assets/race-sky-day-J7JbvvC9.webp","assets/race-sky-night-CYFLSmgf.webp","assets/race-sky-rain-D9kCCEw1.webp","assets/race-spray-BomeicTh.webp","assets/race-venue-D4ckmfyG.glb","assets/race-water-Bn1gg_Cx.webp","assets/reversi-D9hbpVTM.js","assets/reversi-mPrSxWvJ.css","assets/reversiWorker-B5_80FCl.js","assets/rod-DsH2xmuH.webp","assets/sen-gou-CRJwmLrm.webp","assets/sen-jin-Cr2nAO0H.webp","assets/sen-kai-BwZGKskd.webp","assets/shogi-0BwgUnOT.webp","assets/shogi-De8pD_gz.css","assets/shogi-T475eTMr.js","assets/shogiWorker-CuYBNrjm.js","assets/shooter-C8ccMbbC.js","assets/shooter-COYtDGwu.css","assets/shooter-CuMmOSxq.webp","assets/slant-CRd0Xxx0.webp","assets/slot-DcsodP8e.webp","assets/smartball-CM2_rvkp.webp","assets/snack-photos-D3zRmfYX.webp","assets/standard-DyXzjG1B.webp","assets/sudoku-BhrB5idv.js","assets/sudoku-ChZCgrcu.css","assets/sudoku-Dq6cbLmD.svg","assets/sudoku-cxzOQbfO.js","assets/sudokuWorker-CM9CcclB.js","assets/tabby-C3vefzqX.webp","assets/takoyaki-DnqX_Zxd.webp","assets/timer-DqR5NrTd.webp","assets/title-Dac7qESZ.webp","assets/tower-BFL-BXtb.webp","assets/triple-Cxl_wXIR.webp","assets/worker-BWpcD5fb.js","icon-180.png","icon-192.png","icon-512.png","icon-maskable-512.png","icon.svg","index.html","manifest.webmanifest","og.jpg","sfx/sa3-amb.m4a","sfx/sa3-bgm.m4a","sfx/sa3-core.m4a","sfx/sa3-games-a.m4a","sfx/sa3-games-b.m4a","sfx/sa3-games-c.m4a","sfx/sa3-medal.m4a","sfx/sa3-race.m4a","sfx/sa3-slot.m4a","sfx/sa3-theme.m4a","sfx/sfx.wav"];
const CACHE = `crane-life-${VERSION}`;

self.addEventListener('install', event => {
  // 古い版の HTTP の保存を使わず、公開先から取り直す
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('crane-life-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // ページを開く時は、いつも保存した index.html（URL に ?v=2 などが付いていても）
    if (req.mode === 'navigate') return (await cache.match('index.html', {ignoreVary: true})) ?? fetch(req);
    // ignoreVary：保存した時（Origin なし）と読む時（モジュールの読み込みは Origin あり）で、Vary の付いた返事が別物とみなされて出せなかった
    const hit = await cache.match(req, {ignoreSearch: true, ignoreVary: true});
    if (hit) return hit;
    try { return await fetch(req); } catch { return new Response('', {status: 504, statusText: 'offline'}); }
  })());
});
