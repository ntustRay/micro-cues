# micro-cues 開發指南

- 使用 `npm ci` 安裝鎖定的開發環境。保持根入口只提供按鈕回饋，音效、錄音與 CSS 各自由獨立的 package export 載入。
- 錄音修改從 `src/recorder.js` 開始，執行 `npm run build:recorder` 後跑 `npm test`。修改控制尺寸時從 `tokens.json` 開始，以 `npm run generate` 同步產物。
- 修改公開行為時一起檢查對應的 `.d.ts`。瀏覽器測試用 `npm run test:browser`，Chromium 路徑可由 `CHROME_BIN` 指定。

[專案架構與程式流程](agents/architecture/README.md) · [看板入口與驗證指令](project.json) · [待辦](TODO.md)

修改跨模組流程後，使用已啟用 RepoTrail 的 CodeGraph 執行 `codegraph sync`，核對來源位置及 `.repotrail/workflow.json`。首次索引使用 `codegraph init --yes --local-only`。
