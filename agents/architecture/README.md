# micro-cues 架構

## 依功能尋找入口

| 需求 | 修改位置 | 如何核對 |
| --- | --- | --- |
| 調整按鈕 pending／settled 屬性 | [action-button.js](../../action-button.js)，由 [index.js](../../index.js) 再匯出 | [kit.test.js](../../tests/kit.test.js) |
| 改提示音或使用者手勢解鎖 | [audio.js](../../audio.js) 的 `createCuePlayer` 與 `playCue` | 在使用者手勢內呼叫 `unlock()`，播放後呼叫 `dispose()` |
| 改錄音、倒數或退出行為 | [src/recorder.js](../../src/recorder.js) 的 `mountRecorder` | [recorder.test.js](../../tests/recorder.test.js) 透過發佈入口載入重新建置的 bundle |
| 改共用間距與控制項尺寸 | [tokens.json](../../tokens.json)、[同步程式](../../scripts/sync-tokens.mjs) | `npm test` 會比對 CSS 的 generated token block |

## 一次錄音如何結束

1. `mountRecorder` 從 container 的 document 取得對應的 window。點錄音按鈕時，`record` 用該環境的 media devices 呼叫 `openMicrophone`。
2. 權限通過後把 stream 交給 `MediaRecorder`。按停止、倒數到期或音軌結束時，走同一個停止流程。
3. 回聽使用錄音 Blob 的 object URL。重設、離開頁面或解除掛載時會清理 playback，並釋放 stream、計時器和事件監聽。調整這段時，應測試「權限請求尚未完成就離開頁面」。

套件的子入口、型別宣告與打包範圍以 [package.json](../../package.json) 的 exports 和 files 為準。`npm run build:recorder` 會把來源與錄音依賴打包成根層 recorder.js。
