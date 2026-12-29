const { defaults, features } = globalThis.YT_TOGGLE;
const switches = { enabled: document.getElementById("enabled") };
const template = document.getElementById("row");

for (const { id, title, detail } of features) {
  const row = template.content.cloneNode(true);
  row.querySelector(".row").dataset.id = id;
  row.querySelector("use").setAttribute("href", `#icon-${id}`);
  row.querySelector(".title").textContent = title;
  row.querySelector(".detail").textContent = detail;
  switches[id] = row.querySelector("input");
  switches[id].setAttribute("aria-label", `Hide ${title}`);
  document.getElementById("features").append(row);
}

function render() {
  const on = switches.enabled.checked;
  const count = features.filter(({ id }) => switches[id].checked).length;
  document.body.classList.toggle("off", !on);
  document.getElementById("status").textContent = !on
    ? "Off, YouTube is untouched"
    : count === 0
      ? "Nothing hidden"
      : `Hiding ${count} of ${features.length}`;
}

for (const [key, input] of Object.entries(switches)) {
  input.addEventListener("change", () => {
    chrome.storage.local.set({ [key]: input.checked });
    render();
  });
}

document.getElementById("version").textContent = `v${chrome.runtime.getManifest().version}`;

chrome.storage.local.get(defaults).then((settings) => {
  for (const [key, input] of Object.entries(switches)) input.checked = settings[key];
  render();
});
