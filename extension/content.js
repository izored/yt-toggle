// Writes the hidden features onto <html>, for example
//   <html data-yt-toggle="playables shorts">
// hide.css does the rest. This script never reads the page.
(() => {
  const { defaults, features } = globalThis.YT_TOGGLE;

  async function apply() {
    const settings = await chrome.storage.local.get(defaults);
    const hidden = settings.enabled
      ? features.filter(({ id }) => settings[id]).map(({ id }) => id)
      : [];
    document.documentElement.setAttribute("data-yt-toggle", hidden.join(" "));
  }

  apply();
  chrome.storage.onChanged.addListener(apply); // open tabs update without a reload
})();
