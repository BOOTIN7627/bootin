# つなぐ土台（輪の箱）
- `src/worker.js` Cloudflareに置く番人（Workers＋Durable Objects、無料枠）。中身は鍵のかかった物だけを預かる。
- `src/kagi.js` スマホ側の部品。鍵をかける・開ける・招待の番号・受け渡し。まだアプリには入れていない。
- 試し方: `npm i` → `npm run dev` → 別の窓で `npm test` と `node test/browser.cjs`
- 機能は箱の中の `k`（talk・kai など）で分ける。発言は `lock:true`（書いた人だけ直せる）、買い物は `base` を付けて同時の直しを見つける。
- まだの物: 閉じている時の知らせ、登録済みの人だけが輪を作れる確かめ、外した後の鍵の取り替え、見守りの時間の見張り。
- 出す前に: privacy.html とごあいさつの文を直す。秘密の値はここに書かない。
