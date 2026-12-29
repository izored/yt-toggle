# Fixing selectors

YouTube renames and moves things without notice. When it does, a rule in [`extension/hide.css`](../extension/hide.css) stops matching and something reappears. Nothing else breaks.

## Repair a switch

1. **Check the switch is really on**, then reload YouTube.
2. **Find the element.** Right-click the thing that came back and choose **Inspect**. Walk up the tree, hovering each line, until the highlight covers the whole card or shelf including its spacing. Custom names such as `ytd-rich-section-renderer` are what you want.
3. **Try it in the Console** before editing anything. This should list the unwanted elements and nothing else:

   ```js
   document.querySelectorAll('ytd-rich-section-renderer:has(a[href*="/playables"])')
   ```

4. **Copy the new structure into [`test/fixture.html`](../test/fixture.html)**, with `data-hide` set to the switch's id. Run `npm test` and watch it fail.
5. **Fix `hide.css`.** Run `npm test` again until it passes.
6. **Check on real YouTube.** Press the reload arrow on the extension's card, then reload the page. The tests only prove the rules match the fixture. They cannot know what YouTube looks like today.
7. **Write it down:** a line under **Fixed** in the [changelog](../CHANGELOG.md) saying what YouTube changed, and today's date in the table below.

`npm test` needs Node 22 or later and Chrome. There is nothing to install. If Chrome is in an unusual place, set `CHROME_PATH`.

## Choosing a selector that lasts

- **Prefer links.** `a[href^="/shorts/"]` is the same in every language and survives redesigns.
- **Avoid visible text.** It changes with the language.
- **Avoid long chains and generated class names.** They change first.
- **Say which page.** Start with `ytd-browse[page-subtype="home"]`, `ytd-search` or `ytd-watch-flexy`, so a rule cannot empty a page someone opened on purpose.
- **Keep the old rule if both versions are around.** YouTube rolls changes out gradually, so two people can see different pages.

## Add a switch

1. Add its default and its entry in `features.js`.
2. Add its rules in `hide.css`, starting with `html[data-yt-toggle~="<id>"]`.
3. Add a tile colour in `popup.css` and an `icon-<id>` symbol in `popup.html`.
4. Add elements to `test/fixture.html`: some it must hide, and a lookalike marked `data-hide="never"`.
5. Run `npm run assets` to redraw the README picture.

## Last confirmed on live YouTube

| Switch | Confirmed | Notes |
|---|---|---|
| Playables | 2026-12-29 | Home page |
| Shorts | Not yet | |
| Ads and promos | Not yet | Hard to confirm on demand, YouTube decides when to show them |
| Recommendations | Not yet | |
| Comments | Not yet | |
| Live chat | Not yet | |

## Where to look for clues

Filter list authors hit the same changes, often sooner. [ublock-hide-yt-shorts](https://github.com/gijsdev/ublock-hide-yt-shorts) helped with the Shorts rules here.

## Release

1. In the changelog, move everything under **Unreleased** to a `## [X.Y.Z] - date` heading. Set the same version in `extension/manifest.json`.
2. Run `npm test`, merge, then tag `vX.Y.Z`.
3. Zip the extension: `git archive --format=zip --prefix=yt-toggle/ -o yt-toggle-X.Y.Z.zip vX.Y.Z:extension`
4. Publish a GitHub release with that zip and the full changelog section as its text. [`notify-changelog.yml`](../.github/workflows/notify-changelog.yml) then announces it on the website.
