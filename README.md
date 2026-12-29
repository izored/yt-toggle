![YT Toggle: the popup in light and dark, with Playables and Shorts switched off](docs/images/popup.png)

# YT Toggle

**Switch off the parts of YouTube you never asked for.** YT Toggle is a small browser extension with one switch per annoyance: Playables, Shorts, ad cards and promos, recommendations, comments and live chat. Flip a switch and it is gone from every open tab, no reload.

It runs on `www.youtube.com` and nowhere else. It has no account, no tracking and no network requests.

![Browsers: Chrome, Comet, Edge, Brave, Arc](https://img.shields.io/badge/browsers-Chromium%20111%2B-0e0e0e)
![Manifest V3](https://img.shields.io/badge/manifest-V3-0e0e0e)
![No dependencies](https://img.shields.io/badge/dependencies-none-0e0e0e)
![License: MIT](https://img.shields.io/badge/license-MIT-0e0e0e)

## Why

I pay for YouTube Premium, and my home page still had a shelf of mini games on it. This was never about ads or money. I wanted a clean page.

The extension I found for it asked to read and change my data on websites, for the sake of hiding one banner. That is a lot of trust for very little work. Hiding things is a job for a few lines of CSS, so I made that instead.

## Features

- **Playables.** Removes the mini games from the home page and the sidebar. On by default, because it is why this exists.
- **Shorts.** Removes the shelves, search results and sidebar entry. Your history and the Shorts tab on channels stay.
- **Ads and promos.** Removes ad cards, promo banners and surveys around the page. It does not touch ads inside videos ([why](docs/HOW-IT-WORKS.md#why-it-does-not-block-video-ads)).
- **Recommendations.** Removes the column beside a video and the suggestions at the end. The home page stays.
- **Comments.** Removes the comments below videos.
- **Live chat.** Removes the chat beside streams and premieres.
- **Master switch.** Puts YouTube back exactly as it was, and remembers your choices.
- **Light and dark.** The popup follows your system.

Everything except Playables starts off. You decide what goes.

## Quick start

1. **Get the files.** Download `yt-toggle-<version>.zip` from the [latest release](https://github.com/izored/yt-toggle/releases/latest) and extract it, or clone the repository. Put the folder somewhere permanent: the browser reads it from there every time.
2. **Open your browser's extensions page.** In Chrome that is `chrome://extensions`. Turn on **Developer mode**.
3. **Click Load unpacked** and choose the `yt-toggle` folder you extracted (in a clone, the `extension` folder inside it).
4. **Reload YouTube**, then click the YT Toggle icon. Pin it from the puzzle-piece menu to keep it in view.

**To update:** replace the files (or `git pull`), press the reload arrow on the extension's card, then reload YouTube.

**On Safari** it can be loaded too, with a catch: Safari removes it when you quit. See [Safari](docs/SAFARI.md).

## Something showing again?

YouTube changes its page often, and a switch will stop working from time to time. That is expected, and usually a one-line fix.

- [Report it](https://github.com/izored/yt-toggle/issues/new/choose) with the page it happened on.
- Or [fix it yourself](docs/FIXING-SELECTORS.md). The guide assumes no knowledge of this code.

## Documentation

| Guide | What's in it |
|---|---|
| [How it works](docs/HOW-IT-WORKS.md) | The files, how a switch reaches the page, and why each decision was made |
| [Fixing selectors](docs/FIXING-SELECTORS.md) | What to do when YouTube changes, how to add a switch, what was last confirmed |
| [Safari](docs/SAFARI.md) | Loading it in Safari, and what a permanent install takes |
| [Changelog](CHANGELOG.md) | What changed and why |

## Privacy

Your switches are saved in the browser, on your machine. Nothing else is stored and nothing is sent anywhere.

The browser will say the extension can "read and change your data on www.youtube.com". It says that about any extension that changes how a page looks. The [script that runs on YouTube](extension/content.js) is about 20 lines, so you can check for yourself: it writes one attribute and never reads the page.

## License

[MIT](LICENSE)

## Disclaimer

YT Toggle is free software, provided as is, without any warranty. It is an independent project, not affiliated with or endorsed by YouTube or Google. YouTube is a trademark of Google LLC.

Built with the help of an AI assistant, by someone who wanted a quieter home page.
