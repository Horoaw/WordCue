<p align="center">
  <img src="dist/WordCue/128.png" width="76" height="76" alt="">
</p>

<h1 align="center">WordCue</h1>

<p align="center">
  <strong>Click a word in YouTube captions. Review it in the sentence where you heard it.</strong>
</p>

<p align="center">
  <strong>English</strong> &nbsp;·&nbsp; <a href="README.zh-CN.md">简体中文</a>
</p>

<p align="center">
  <a href="https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite.user.js"><strong>Install for Tampermonkey</strong></a>
  &nbsp; · &nbsp;
  <a href="https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite-Chrome-Edge.zip"><strong>Download for Chrome or Edge</strong></a>
  &nbsp; · &nbsp;
  <a href="#install">Setup guide</a>
</p>

![An English YouTube caption with “hermeneutic” selected. WordCue shows its meaning, part of speech and original sentence beside the video.](docs/images/youtube-lookup.png)

WordCue pauses the video while you look up an English word. Choose the meaning that fits, add an optional memory note, and save the caption with its timestamp. When you review the word, you can jump back to the speaker’s voice.

**16 definition language options** · **Local vocabulary storage** · **No WordCue account or API key**

## Install

The links above install **Lite**. Pick one edition and one installation method. The interface is in Chinese, so this guide includes the labels you’ll see on screen.

| Edition | Dictionary | Tampermonkey | Chrome / Edge |
| --- | --- | --- | --- |
| **Lite** | Online lookup in your chosen language | [Install · 38 KB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite.user.js) | [ZIP · 23 KB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Lite-Chrome-Edge.zip) |
| **Offline** | About 50,000 English entries with Simplified Chinese definitions. Other languages use online lookup. | [Install · 2 MB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue.user.js) | [ZIP · 1.6 MB](https://raw.githubusercontent.com/Horoaw/WordCue/main/dist/WordCue-Chrome-Edge.zip) |

**Tampermonkey** — Install [Tampermonkey](https://www.tampermonkey.net/), allow user scripts if prompted, then follow an **Install** link above. Confirm in Tampermonkey and reload YouTube. If you see source code, save it as a `.user.js` file and import it from **Dashboard → Utilities**.

**Chrome or Edge** — Extract the ZIP. Open `chrome://extensions` or `edge://extensions`, enable **Developer mode**, then choose **Load unpacked**. Select the folder containing `manifest.json`. Keep that folder in place and reload YouTube.

**Try it first** — Download the [standalone demo](dist/体验与安装.html) using GitHub’s download button and open the HTML file locally. It includes four clickable sample captions and a separate practice notebook.

## Save your first word

1. **Turn on English captions.** Open a YouTube video on desktop and enable **CC**. Click a word in the captions or in a supported transcript.
2. **Choose a language.** The **目标语言** menu changes the definition language and remembers your choice. Use **听发音** to hear the word.
3. **Choose the meaning.** For *watch*, you might want the verb in “watch the sky” or the noun in “check your watch.” Enter a memory note in **助记** if you like, then click **＋ 添加** beside the right entry. Looking up a word alone never saves it.
4. **Keep watching.** Press <kbd>Esc</kbd> to close the panel. Playback resumes if WordCue paused it. Hold <kbd>Alt</kbd> while clicking to use the player’s usual controls.

<details>
<summary><strong>Supported definition languages and lookup limits</strong></summary>

English, Simplified Chinese, Traditional Chinese, Japanese, Korean, French, German, Spanish, Italian, Portuguese, Russian, Vietnamese, Thai, Indonesian, Arabic and Hindi.

The source captions stay in English. Changing the language leaves saved cards intact. When a translation is missing, WordCue tries an English definition and labels it accordingly. **英文详解** requests an English definition. The Oxford, Cambridge and Youdao links open their dictionary websites.

WordCue reads selectable text from the YouTube web player. It cannot read subtitles embedded in video pixels. The native YouTube app, native video fullscreen and some transcript layouts may not work.

</details>

## Review in context

<table>
<tr>
<td width="61%" valign="top">
<p>Press <kbd>Alt</kbd> + <kbd>W</kbd> or click <strong>生词本</strong> to open your notebook. Search by word, caption, definition, language or note. Filter by part of speech.</p>
<p><strong>Recall the missing word.</strong> Click <strong>复习</strong> to see a caption with a blank. Choose <strong>查看答案</strong> to reveal the word, its meaning and your memory note.</p>
<p><strong>Hear it again.</strong> Open a saved entry and click <strong>回看</strong>. Playback starts three seconds before the saved timestamp.</p>
<p><strong>Pick the next review.</strong> Choose <strong>忘了</strong> to try again in 10 minutes. Each <strong>记得</strong> moves the next review out to 1, 3, 7, 14, 30 or 60 days.</p>
</td>
<td width="39%" align="center">
<img src="docs/images/vocabulary-book.png" width="300" alt="WordCue notebook with a noun and an adjective grouped separately and two cards due for review">
</td>
</tr>
</table>

You can also use **＋ 添加生词** to look up a word you type. To add a note later, open the card and choose **编辑**, or look up the word again, enter a note and click **追加助记**.

## Keep your vocabulary

- **Back up or switch editions.** Use **备份 JSON** before uninstalling or clearing browser data. Choose **导入备份** in the new installation to restore notes and review progress. Imports skip matching combinations of word, part of speech and definition language. Older cards without a language default to Simplified Chinese.
- **Use a spreadsheet.** Choose **导出 CSV**. Exports can contain notes, video titles, links and caption excerpts. Check the file before sharing it.

<details>
<summary><strong>Storage, network requests and dictionary credits</strong></summary>

The userscript uses Tampermonkey storage, the extension uses `chrome.storage.local`, and the demo uses `localStorage`. Each keeps its own copy. There is no automatic sync.

Online dictionary requests send the selected word or its base form. Captions, notes, notebook contents and video URLs stay out of those requests. Services receive ordinary connection metadata. WordCue caches up to 100 recent lookup results in page memory. Pronunciation uses your browser’s speech service, which may require a connection.

- [Open Dictionary API](https://opendictionary.dev/docs/) provides translations. [Free Dictionary API](https://dictionaryapi.dev/) supplies English definitions.
- Online entries draw on [Wiktionary contributors](https://en.wiktionary.org/) under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Open Dictionary uses Wiktextract and [kaikki.org](https://kaikki.org/). WordCue groups, shortens and filters entries by part of speech. Retain attribution and the same license when redistributing adapted entries.
- The Offline edition includes a subset of [ECDICT](https://github.com/skywind3000/ECDICT) under its [MIT license](data/LICENSE-ECDICT). Simplified Chinese lookups run locally unless you select **联网查词** or **英文详解**.

</details>

<details>
<summary><strong>Build and test WordCue</strong></summary>

The files in [dist](dist/) are ready to install. To rebuild, use Python 3.10+ with Pillow from the repository root.

```sh
# Lite only
python3 -B build.py --lite

# Both editions and the demo, reusing the bundled dictionary
python3 -B build.py
```

To refresh the dictionary or replace a missing bundle, download the source CSV first.

```sh
curl -fL https://raw.githubusercontent.com/skywind3000/ECDICT/master/ecdict.csv -o data/ecdict.csv
python3 -B build.py
```

The original CSV had SHA-256 `d1ecbdf9ee2b920afb6f430ca6b6bb9f559588cf0dff86e04bd255f9390843cc`. Upstream `master` may change.

Browser tests use Node.js, Playwright, Chrome and Playwright’s Chromium build. Set `CHROME` to override the browser executable.

```sh
# Demo and userscript with simulated Tampermonkey APIs
node tests/browser.cjs
node tests/browser.cjs --lite

# Unpacked extensions on a caption fixture. Lite queries live dictionaries.
node tests/browser.cjs --ext
node tests/browser.cjs --ext --lite

# Live YouTube transcript and player checks
node tests/browser.cjs --ext --lite --live --transcript
node tests/browser.cjs --ext --live
```

</details>

<p align="center"><a href="#wordcue">Back to top</a> &nbsp;·&nbsp; <a href="README.zh-CN.md">简体中文</a></p>
