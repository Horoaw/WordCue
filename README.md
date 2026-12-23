# WordCue · 字幕生词本

看 YouTube 英文视频时，在原字幕上点词。可以先用浏览器打开 [体验与安装](dist/体验与安装.html)，里面有四句可点击的示例字幕。示例使用离线词库，展示的是本地交互，未连接 YouTube。

![点击 YouTube 字幕中的 hermeneutic，右侧词卡显示原句、词性、释义和选填的助记栏](docs/images/youtube-lookup.png)

## 只装一个版本

| 版本 | 油猴脚本 | Chrome / Edge 扩展 | 适用场景 |
| --- | --- | --- | --- |
| Lite 轻量版 | [安装轻量版 · 38 KB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite.user.js) | [ZIP 约 23 KB](dist/WordCue-Lite-Chrome-Edge.zip) | 按需查在线词典，免注册、免填密钥 |
| 离线版 | [安装离线版 · 2 MB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue.user.js) | [ZIP 约 1.6 MB](dist/WordCue-Chrome-Edge.zip) | 网络不稳定或希望优先离线查词，内置约 5 万个英汉词条 |

- **Chrome / Edge**　打开 `chrome://extensions` 或 `edge://extensions`，开启开发者模式，选择「加载已解压的扩展程序」。直接选 `dist/WordCue-Lite` 或 `dist/WordCue`，也可以解压对应 ZIP 后选择包含 manifest.json 的目录。加载后请保留该目录。
- **油猴**　先安装 [Tampermonkey](https://www.tampermonkey.net/)，按浏览器提示开启「允许用户脚本」。点击上表中的脚本链接，在油猴确认页点击「安装」。如果只看到源码，可将文件保存为 `.user.js`，再打开油猴管理面板 → 实用工具 → 从文件导入。
- 安装后刷新已打开的 YouTube 标签页。若切换版本，先在生词本备份 JSON，再停用旧版并导入备份。

## 用原句学词

1. 在桌面浏览器打开 YouTube，开启 CC，选择英文字幕。鼠标移到词上会出现下划线。按住 Alt 可暂时跳过点词事件，方便操作原播放器。
2. 点击英文单词暂停播放，在「目标语言」选释义语言。选择会自动记住。词典自动提供词性和释义，你只需在合适的义项旁点「＋ 添加」。仅查词不会收藏。若想记下联想，可先写「助记」，或稍后在生词本里编辑。已存词也可以填入新助记后点「追加助记」。
3. 可点「听发音」调用系统语音，点「英文详解」或打开牛津、剑桥、有道核对。Esc 关闭面板，若由插件暂停则恢复播放。
4. 点击右下角「生词本」或按 Alt + W。点「添加生词」可直接输入英文单词查词。支持按单词、字幕、语言、助记和释义搜索，按词性筛选。展开词条即可编辑、删除、回看。回看从记录时间前 3 秒开始，在其他视频上会打开新标签页。

   ![生词本按名词和形容词分组显示 innovations 和 hermeneutic，顶部提供搜索、筛选和复习入口](docs/images/vocabulary-book.png)

5. 新词立即可复习。先看挖空原句，再揭晓答案。选择「忘了」会在 10 分钟后到期并重置阶段，连续选择「记得」按 1、3、7、14、30、60 天安排，下次打开生词本时刷新到期数。
6. CSV 和 JSON 均包含语言与助记。JSON 备份还保留复习进度，导入时按单词、词性和释义语言跳过已有项。旧版未标语言的卡片默认归入简体中文。文件包含视频标题、助记和字幕片段，分享前请检查。

支持简体中文、繁體中文、英语、日语、韩语、法语、德语、西班牙语、意大利语、葡萄牙语、俄语、越南语、泰语、印尼语、阿拉伯语和印地语。目标语言控制新查词的释义，不会翻译已保存的卡片。复习时揭晓答案后才显示助记。

## 数据和限制

- 油猴使用脚本管理器的 GM 存储，扩展使用 chrome.storage.local，体验页使用浏览器 localStorage。三者之间不会自动同步。清除数据、卸载前请先导出 JSON。
- 轻量版使用 [Open Dictionary API](https://opendictionary.dev/docs/) 读取目标语言译词。缺少译词时会尝试 [Free Dictionary API](https://dictionaryapi.dev/) 的英文释义，并标明实际语言。查询结果最多在当前页面内存中保留 100 个，刷新后清空。词典请求只传所选词或对应原形，不带助记、整句、生词本和视频链接。第三方服务会收到常规网络请求信息。
- 离线版的简体中文默认使用本地词库。切换到其他目标语言或点击「联网查词」会调用在线词典。升级时可能需要允许访问 api.opendictionary.dev。
- 离线版使用 [ECDICT](https://github.com/skywind3000/ECDICT) 子集，附 [MIT 许可](data/LICENSE-ECDICT)。离线查询不调用词典网络接口。两版主动选择「英文详解」会访问 Free Dictionary API，词典外链会在新标签打开，系统朗读是否联网取决于所选语音服务。
- 在线内容取自 [Wiktionary](https://en.wiktionary.org/) 贡献者，遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。Open Dictionary 通过 Wiktextract 和 kaikki.org 提供数据。插件按词性筛选、合并及截短释义。可通过词卡的来源链接核对原条目，转载相应内容时请保留署名和相同许可。
- 牛津按钮打开 Oxford Learner’s Dictionaries。未接入需要 App ID 和 App Key 的 [Oxford Dictionaries API](https://developer.oxforddictionaries.com/documentation/getting_started)。
- 需要网页播放器显示可读取的字幕文本。也支持部分 YouTube 文字稿布局。画面中烧录的字幕、没有 CC 的视频、浏览器原生视频全屏和 YouTube 手机 App 不保证可用。视频字幕取当前可见片段，时间是点击时的播放进度或文字稿行时间。词典按词形返回候选义项，不会自动判断上下文。

## 开发

发行文件已构建，使用时无需安装开发工具。构建需 Python 3.10+ 和 Pillow。在项目目录执行以下命令。

```sh
python3 -B build.py --lite
# 同时重建两版和体验页，默认复用已打包的词库
python3 -B build.py
# 只在更新词库或缺少已打包词库时下载原始 CSV
curl -fL https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv -o data/ecdict.csv
python3 -B build.py
```

本次构建的 CSV SHA-256 为 `d1ecbdf9ee2b920afb6f430ca6b6bb9f559588cf0dff86e04bd255f9390843cc`。上游 master 可能会变化。

浏览器测试需 Node.js、Playwright、Chrome 及 Playwright 的 Chromium 测试版。可通过 CHROME 环境变量覆盖浏览器路径。

```sh
node tests/browser.cjs
node tests/browser.cjs --lite
node tests/browser.cjs --ext
node tests/browser.cjs --ext --lite
node tests/browser.cjs --ext --lite --live --transcript
node tests/browser.cjs --ext --live
```

前两项用模拟 GM 接口测试脚本。扩展测试加载真实解压目录，默认使用模拟字幕页面。轻量扩展测试会查询公开词典。倒数第二项在真实 YouTube 文字稿中点词收藏并检查时间戳。最后一项需 YouTube 可播放且字幕可用。
