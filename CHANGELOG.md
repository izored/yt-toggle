# Changelog

What changed, and why. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

Selector fixes go under **Fixed**, with what YouTube changed. That history is the fastest way to understand the next break.

---

## [Unreleased]

### Added

- **Playables switch.** Hides the mini games on the home page and in the sidebar. On by default, because it is the reason the project exists. `youtube.com/playables` still opens if you go there on purpose.
- **Shorts switch.** Hides Shorts on home, subscriptions, search, beside videos and in the sidebar. History and channel Shorts tabs are left alone, since you only see those by asking for them.
- **Ads and promos switch.** Hides ad cards, promo banners and surveys. Ads inside videos are out of scope, see [why](docs/HOW-IT-WORKS.md#why-it-does-not-block-video-ads).
- **Recommendations switch.** Hides the column beside a video and the end screen suggestions.
- **Comments and live chat switches.**
- **Master switch.** Restores YouTube without losing your choices.
- **Popup in the style of macOS System Settings**, in light and dark.
- **Tests that load the real extension** into a throwaway Chrome, against a local stand-in for YouTube.
- **Documentation** on how it works, how to repair it when YouTube changes, and Safari.

### Fixed

- **Empty space under the popup.** The hidden icon sheet still took up 150 pixels, because the `hidden` attribute has no effect on SVG. The popup now ends at its footer, and a test checks it.

---
