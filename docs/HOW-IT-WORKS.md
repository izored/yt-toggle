# How it works

## The path from switch to page

1. You flip a switch in the popup. `popup.js` saves it in the browser's local storage.
2. `content.js` runs in every YouTube tab. It hears about the change and writes the hidden features on the page's root element:

   ```html
   <html data-yt-toggle="playables shorts">
   ```

3. `hide.css` has rules that only match when that word is present, and hides what they point at.

Nothing is removed from the page, only hidden. Take the word away and YouTube is back as it was, without a reload.

## The files

| File | Job |
|---|---|
| [`extension/features.js`](../extension/features.js) | The list of switches and their defaults. The popup and the page script both read it. |
| [`extension/hide.css`](../extension/hide.css) | What each switch hides. **The file that breaks when YouTube changes.** |
| [`extension/content.js`](../extension/content.js) | Copies your settings onto the page. |
| `extension/popup.html`, `.css`, `.js` | The popup. |
| [`test/fixture.html`](../test/fixture.html) | A small stand-in for YouTube's page structure. |
| [`test/run.js`](../test/run.js) | Loads the extension in a throwaway Chrome and checks it against the fixture. |

There is no build step. The `extension` folder is exactly what the browser runs.

## Why it is built this way

### Why CSS and not a script that removes things

YouTube builds its page as you scroll and rebuilds it as you move around. A script has to keep watching and racing it, which costs speed and makes banners flash before they vanish. CSS applies to anything that appears, before it is drawn. It also cannot read or send anything.

### Why there is a script at all

CSS cannot see your settings. The script is the bridge, and that is all it does.

### Why these permissions

`storage` remembers your switches. Access to `www.youtube.com` is needed to style it. There is nothing else to grant, and a change that needs more should be questioned first.

### Why most switches start off

An extension that hides comments without being asked is as presumptuous as a page that shows games without being asked. Only Playables is on by default.

### Why some pages are left alone

Switches clean up places where things are pushed at you. If you open your history, a channel's Shorts tab or the Playables page yourself, you asked for it, so it stays.

### Why it does not block video ads

Ads inside the player arrive as part of the video data. Removing them means rewriting YouTube's own code while it runs, updating that every time YouTube responds, and risking the "ad blockers are not allowed" screen. It would also end the promise that the script never reads the page. That is a full-time project, and a different one: use Premium or a dedicated blocker.

### Why settings do not sync between computers

Sync would send your settings through your browser account. They are six switches, so setting them twice seemed the better deal.
