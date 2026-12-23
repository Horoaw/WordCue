<p align="center">
  <img src="dist/WordCue/128.png" width="76" height="76" alt="">
</p>

<h1 align="center">WordCue</h1>

<p align="center">
  <strong>看 YouTube 时点字幕查词，复习时回到听见它的那句话。</strong>
</p>

<p align="center">
  <a href="README.md">English</a> &nbsp;·&nbsp; <strong>简体中文</strong>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite.user.js"><strong>安装油猴脚本</strong></a>
  &nbsp; · &nbsp;
  <a href="https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite-Chrome-Edge.zip"><strong>下载 Chrome / Edge 扩展</strong></a>
  &nbsp; · &nbsp;
  <a href="#安装指南">安装指南</a>
</p>

![在 YouTube 英文字幕中点选 hermeneutic，右侧词卡显示原句、词性、释义和助记栏](docs/images/youtube-lookup.png)

点击英文字幕里的生词，视频会暂停。选好符合语境的释义，写下自己的联想，或直接点「添加」。WordCue 会一起保存原句和时间点，复习时可以跳回视频，重听说话人是怎么用这个词的。

**16 种释义语言选项** · **生词本保存在本地** · **无需注册或填写 API 密钥**

## 安装指南

顶部两个链接都指向**轻量版**。从下表挑一个版本，选一种方式安装即可。

| 版本 | 词典 | 油猴脚本 | Chrome / Edge |
| --- | --- | --- | --- |
| **轻量版** | 按需联网查询所选语言的释义 | [安装 · 38 KB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite.user.js) | [下载 ZIP · 23 KB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite-Chrome-Edge.zip) |
| **离线版** | 内置约 5 万个英汉词条，简体中文可离线查，其他语言需联网 | [安装 · 2 MB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue.user.js) | [下载 ZIP · 1.6 MB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Chrome-Edge.zip) |

**油猴脚本**　先安装 [Tampermonkey](https://www.tampermonkey.net/)，按浏览器提示开启「允许用户脚本」。点击表中的「安装」，在油猴确认页完成安装，再刷新 YouTube。如果只看到源码，可把文件保存为 `.user.js`，从油猴「管理面板 → 实用工具」导入。

**Chrome / Edge 扩展**　解压 ZIP，打开 `chrome://extensions` 或 `edge://extensions`，开启「开发者模式」。点击「加载已解压的扩展程序」，选择含有 `manifest.json` 的文件夹。保留该文件夹，刷新 YouTube。

**想先试试？** 打开[互动体验页文件](dist/体验与安装.html)，点击 GitHub 的下载按钮，再用浏览器打开本地 HTML 文件。里面有四句可点击的示例字幕，体验页的生词本独立保存。

## 收藏第一个词

1. **打开英文字幕。** 在电脑浏览器中播放 YouTube 视频，开启 **CC**。点击字幕中的单词，也可以在支持的文字稿中点词。
2. **选择释义语言。** 在「目标语言」中选择你想看的语言，WordCue 会记住这个选择。点「听发音」可以听单词读音。
3. **按语境选词性。** 比如 *watch the sky* 中的 *watch* 是动词“观看”，*check your watch* 中则是名词“手表”。词性和释义都由词典提供。可以先在「助记」里写下联想，再点对应释义旁的「＋ 添加」。只查词不会自动收藏。
4. **继续观看。** 按 <kbd>Esc</kbd> 关闭词卡。如果视频是由 WordCue 暂停的，会自动继续播放。按住 <kbd>Alt</kbd> 再点击，可以临时跳过点词操作。

<details>
<summary><strong>支持哪些语言？遇到查不到的词怎么办？</strong></summary>

可选简体中文、繁體中文、英语、日语、韩语、法语、德语、西班牙语、意大利语、葡萄牙语、俄语、越南语、泰语、印尼语、阿拉伯语和印地语。

学习的字幕仍是英文。切换目标语言不会改写已有卡片。缺少目标语言译词时，WordCue 会尝试显示英文释义并标明语言。你也可以点「英文详解」，或打开牛津、剑桥、有道的词典网页核对。

WordCue 需要读取 YouTube 网页播放器中的字幕文本。直接压在视频画面里的字幕无法点选。YouTube 手机 App、浏览器原生视频全屏和部分文字稿布局可能无法使用。

</details>

## 用原句复习

<table>
<tr>
<td width="61%" valign="top">
<p>按 <kbd>Alt</kbd> + <kbd>W</kbd> 或点「生词本」，就能按词性筛选，也能搜索单词、字幕、释义、语言和助记。</p>
<p><strong>先回忆，再看答案。</strong>点「复习」，试着填回原句中缺少的词。点「查看答案」后，才会显示单词、释义和自己的助记。</p>
<p><strong>重听原声。</strong>展开词条，点「回看」。视频会从保存时间点的前三秒开始播放。</p>
<p><strong>安排下次复习。</strong>选「忘了」，10 分钟后再试。连续选「记得」，复习间隔会逐步延长到 1、3、7、14、30、60 天。</p>
</td>
<td width="39%" align="center">
<img src="docs/images/vocabulary-book.png" width="300" alt="生词本按名词和形容词分组显示两个待复习的词条">
</td>
</tr>
</table>

临时想到一个词，也可以点「＋ 添加生词」，输入英文单词查询。要补写助记，可以展开词条点「编辑」，也可以再次查这个词，写好后点「追加助记」。

## 备份与迁移

- **换浏览器或版本。** 卸载或清除浏览器数据前，先点「备份 JSON」。在新版本里点「导入备份」，即可恢复助记和复习进度。导入时会跳过单词、词性和释义语言都相同的卡片。旧版没有语言标记的词条默认归入简体中文。
- **用表格整理。** 点「导出 CSV」。导出文件可能包含助记、视频标题、链接和字幕片段，分享前请检查。

<details>
<summary><strong>本地存储、联网范围与词典来源</strong></summary>

油猴脚本使用脚本管理器的 GM 存储，扩展使用 `chrome.storage.local`，体验页使用 `localStorage`。三者独立保存，不会自动同步。

在线词典请求只发送所查单词或对应原形。字幕原句、助记、生词本和视频链接不会随请求发送。词典服务会收到常规网络连接信息。页面内存中最多缓存 100 个近期查询结果。朗读使用浏览器的语音服务，部分语音需要联网。

- [Open Dictionary API](https://opendictionary.dev/docs/) 提供译词，[Free Dictionary API](https://dictionaryapi.dev/) 提供英文释义。
- 在线词条来自 [Wiktionary 贡献者](https://en.wiktionary.org/)，遵循 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。Open Dictionary 通过 Wiktextract 和 [kaikki.org](https://kaikki.org/) 提供数据。WordCue 按词性筛选、合并及截短释义。转载改编后的词条时，请保留署名和相同许可。
- 离线版使用 [ECDICT](https://github.com/skywind3000/ECDICT) 子集，附 [MIT 许可](data/LICENSE-ECDICT)。查询简体中文时默认使用本地词库，点「联网查词」或「英文详解」才会访问在线词典。

</details>

<details>
<summary><strong>开发、构建与测试</strong></summary>

[dist](dist/) 中的文件可直接安装。如需重新构建，请准备 Python 3.10 或更高版本和 Pillow，在仓库根目录执行以下命令。

```sh
# 只构建轻量版
python3 -B build.py --lite

# 构建两版和体验页，复用已打包的词库
python3 -B build.py
```

只有更新词库或缺少已打包词库时，才需要先下载原始 CSV。

```sh
curl -fL https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv -o data/ecdict.csv
python3 -B build.py
```

本次构建使用的 CSV 的 SHA-256 为 `d1ecbdf9ee2b920afb6f430ca6b6bb9f559588cf0dff86e04bd255f9390843cc`。上游 `master` 内容可能变化。

浏览器测试需要 Node.js、Playwright、Chrome 和 Playwright 的 Chromium 测试版。可通过环境变量 `CHROME` 指定浏览器路径。

```sh
# 体验页和使用模拟油猴接口的脚本
node tests/browser.cjs
node tests/browser.cjs --lite

# 加载真实扩展并使用模拟字幕，轻量版会查询在线词典
node tests/browser.cjs --ext
node tests/browser.cjs --ext --lite

# 在 YouTube 文字稿和播放器中实测
node tests/browser.cjs --ext --lite --live --transcript
node tests/browser.cjs --ext --live
```

</details>

<p align="center"><a href="#wordcue">回到顶部</a> &nbsp;·&nbsp; <a href="README.md">English</a></p>
