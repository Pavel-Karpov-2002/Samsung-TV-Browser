"use strict";

// The Samsung 2022 WebView uses Chromium 85.
if (!Element.prototype.replaceChildren) {
  Element.prototype.replaceChildren = function (...nodes) {
    this.textContent = "";
    this.append(...nodes);
  };
}

const paths = {
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  back: '<path d="m13 5-7 7 7 7m-7-7h14"/>', forward: '<path d="m11 5 7 7-7 7m7-7H4"/>',
  reload: '<path d="M20 6v5h-5m5 0a8 8 0 1 0-2 7"/>',
  home: '<path d="m3 10 9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/>',
  pointer: '<path d="m4 3 16 10-7 1-2 7Z"/>', expand: '<path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/>',
  mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1m-7 8v3m-3 0h6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>', weather: '<path d="M7 17a4 4 0 0 1-.7-7.9 6 6 0 0 1 11.3.8A3.5 3.5 0 0 1 17 17Z"/>',
  video: '<path d="m9 6 10 6-10 6Z" fill="currentColor" stroke="none"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  music: '<path d="M10 18V6l10-2v12M10 17a3 2 0 1 1-6 0 3 2 0 1 1 6 0zm10-2a3 2 0 1 1-6 0 3 2 0 1 1 6 0z"/>',
  paper: '<path d="m3 11 18-7-4 16-5-5-4 3.5 1-6 9-6-10 5Z" fill="currentColor" stroke="none"/>',
  sheet: '<path d="M4 4h16v16H4zm0 6h16M4 15h16M11 4v16"/>'
};

const defaults = [
  { id: "default-0", name: "YouTube", url: "https://www.youtube.com/", color: "#a52d3e", icon: "video" },
  { id: "default-2", name: "Gmail", url: "https://mail.google.com/", color: "#955b2c", icon: "mail" }
];

const $ = id => document.getElementById(id);
const make = (tag, cls, value) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value) node.textContent = value;
  return node;
};
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
const newTab = () => ({ id: uid(), url: "", title: "" });
const engineUrls = { google: "https://www.google.com/search?q=", yandex: "https://ya.ru/search/?text=", duck: "https://duckduckgo.com/?q=" };
const sizeKeys = ["small", "medium", "large"];
const languageKeys = Object.keys(languages);
const compactGrid = window.matchMedia("(max-width: 600px)");
const isNative = () => typeof window.horizonBridge !== "undefined";
const text = key => (translations[state.settings.lang] || translations.ru)[key] || key;
const escapeKey = key => key === "Escape" || key === "Backspace";
const activeTab = () => state.tabs.find(tab => tab.id === state.active) || state.tabs[0];
const tvEvent = (cmd, value = "") => {
  if (isNative()) window.horizonBridge.postMessage(cmd + "\u0001" + value);
};

function freshState() {
  const tab = newTab();
  return {
    settings: {
      lang: "ru", engine: "yandex", tile: "medium", icon: "medium", search: "medium",
      columns: "2", rows: "2", pointerSpeed: "3", adBlock: "on", background: "coast", city: null
    },
    tabs: [tab], active: tab.id, folders: [],
    favorites: defaults.slice()
  };
}
function numberSetting(value, max, fallback) {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= max ? String(number) : fallback;
}
function readState(serialized) {
  const initial = freshState();
  try {
    const saved = JSON.parse(serialized);
    if (!saved) return initial;
    const tabs = Array.isArray(saved.tabs) ? saved.tabs.filter(item => item && typeof item.id === "string").slice(0, 12) : [];
    const settings = { ...initial.settings, ...saved.settings };
    if (!languageKeys.includes(settings.lang)) settings.lang = initial.settings.lang;
    if (settings.adBlock !== "off") settings.adBlock = "on";
    for (const [key, max] of [["columns", 8], ["rows", 5], ["pointerSpeed", 5]]) {
      settings[key] = numberSetting(settings[key], max, initial.settings[key]);
    }
    // In 0.1.0, editing a preinstalled tile added an iconUrl property, even if empty.
    const previousDefaults = /^default-(?:1|[3-9]|1[01])$/;
    return {
      settings,
      tabs: tabs.length ? tabs : initial.tabs, active: saved.active,
      favorites: Array.isArray(saved.favorites)
        ? saved.favorites.filter(item => item && typeof item === "object"
          && (!previousDefaults.test(item.id) || "iconUrl" in item))
        : initial.favorites,
      folders: Array.isArray(saved.folders) ? saved.folders : []
    };
  } catch (_) { return initial; }
}
let state = freshState();
let getsPage = false;
let weatherGeneration = 0;
let statusTimer;
let sourceFocus;
let panelKind;
let pageBack = false;
let pageForward = false;
let pageError = false;
let storageTimer;
let weatherChecked = 0;
let tilePage = 0;
let voiceInput;
let nativeEdit;
const missingFavicons = new Set();

function save() {
  clearTimeout(storageTimer);
  const serialized = JSON.stringify(state);
  if (isNative()) tvEvent("save", serialized);
  else {
    try { localStorage.setItem("horizon-state", serialized); }
    catch (_) { notify(text("storageError")); }
  }
}
function lazySave() {
  clearTimeout(storageTimer);
  storageTimer = setTimeout(save, 350);
}
function notify(message) {
  if (getsPage && !panelKind) {
    $("address-text").textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(renderAddress, 2600);
    return;
  }
  $("status").textContent = message;
  $("status").hidden = false;
  clearTimeout(statusTimer);
  statusTimer = setTimeout(() => { $("status").hidden = true; }, 2900);
}
function icon(node, name) {
  node.dataset.icon = name;
  node.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + "</svg>";
}
function label(node, title) {
  node.title = title;
  node.setAttribute("aria-label", title);
}
function button(name, handler, cls = "action") {
  const node = make("button", cls, name);
  node.type = "button";
  node.onclick = handler;
  return node;
}
function normalize(input, search = true) {
  const raw = input.trim();
  if (!raw) return "";
  const scheme = /^[a-z][a-z\d+.-]*:/i.test(raw);
  const hostnamePort = /^(?:localhost|[^\s/:]+\.[^\s/:]+):\d+(?:[/?#]|$)/iu.test(raw);
  if (scheme && !hostnamePort && !/^https?:\/\//i.test(raw)) return "";
  const looksLikeAddress = /^https?:\/\//i.test(raw) || /^(?:(?:localhost|\[[a-f\d:]+\]|[^\s/:]+\.[^\s/:]+)(?::\d+)?)(?:[/?#]|$)/iu.test(raw);
  if (looksLikeAddress) {
    try {
      const url = new URL(/^https?:\/\//i.test(raw) ? raw : "https://" + raw);
      if (url.username || url.password) return "";
      return url.href;
    } catch (_) { return ""; }
  }
  return search ? (engineUrls[state.settings.engine] || engineUrls.google) + encodeURIComponent(raw) : "";
}
function hostname(url) {
  try { return new URL(url).hostname.replace(/^www\./, ""); }
  catch (_) { return ""; }
}
function renderAddress() {
  $("address-text").textContent = activeTab().url || text("addressHint");
  label($("address"), text("addressHint"));
  $("back").disabled = !getsPage || !pageBack;
  $("forward").disabled = !getsPage || !pageForward;
  ["reload", "save-page", "enter-page", "fullscreen"].forEach(id => { $(id).disabled = !getsPage; });
  if (pageError) $("address-text").textContent += "  ·  " + text("openError");
}
function favicon(url, cls, alt = "") {
  const node = make("img", cls);
  node.alt = alt;
  node.referrerPolicy = "no-referrer";
  node.onerror = () => node.removeAttribute("src");
  node.src = url;
  return node;
}
function renderTabs() {
  const tabs = $("tabs");
  const focused = document.activeElement.dataset.focusId;
  const left = tabs.scrollLeft;
  const groups = document.createDocumentFragment();
  let selected, restoreFocus;
  for (const tab of state.tabs) {
    const group = make("div", "tab" + (tab.id === activeTab().id ? " active" : ""));
    const name = tab.title || hostname(tab.url) || text("newTab");
    const select = button("", () => selectTab(tab.id), "tab-select");
    const dot = make("span", "tab-dot");
    if (tab.icon && normalize(tab.icon, false) && !missingFavicons.has(tab.icon)) {
      const image = favicon(tab.icon, "tab-image");
      image.onerror = () => { missingFavicons.add(tab.icon); icon(dot, "globe"); };
      dot.append(image);
    } else icon(dot, tab.url ? "globe" : "home");
    select.append(dot, make("span", "tab-name", name));
    select.dataset.focusId = "tab-" + tab.id;
    select.setAttribute("role", "tab");
    select.setAttribute("aria-selected", String(tab.id === activeTab().id));
    const remove = button("", () => closeTab(tab.id), "tab-close");
    icon(remove, "close"); label(remove, text("close") + " · " + name);
    remove.dataset.focusId = "close-" + tab.id;
    group.append(select, remove);
    groups.append(group);
    if (tab.id === activeTab().id) selected = group;
    if (focused === select.dataset.focusId) restoreFocus = select;
    if (focused === remove.dataset.focusId) restoreFocus = remove;
  }
  tabs.replaceChildren(groups);
  tabs.scrollLeft = left;
  if (restoreFocus) restoreFocus.focus();
  else if (selected) selected.scrollIntoView({ block: "nearest", inline: "nearest" });
  renderAddress();
}
function renderTiles(showLastPage = false) {
  const columns = Math.min(Number(state.settings.columns), compactGrid.matches ? 3 : 8);
  const capacity = columns * Number(state.settings.rows);
  const pages = Math.max(1, Math.ceil(state.favorites.length / capacity));
  tilePage = showLastPage ? pages - 1 : Math.min(Math.max(0, tilePage), pages - 1);
  $("favorites-grid").style.setProperty("--tile-columns", columns);
  $("tile-pages").hidden = pages <= 1;
  $("tile-page-number").textContent = (tilePage + 1) + " / " + pages;
  $("previous-tiles").disabled = tilePage === 0;
  $("next-tiles").disabled = tilePage === pages - 1;
  const tiles = $("tiles");
  tiles.replaceChildren();
  for (const item of state.favorites.slice(tilePage * capacity, (tilePage + 1) * capacity)) {
    const tile = make("div", "tile editable");
    tile.style.backgroundColor = /^#[\da-f]{6}$/i.test(item.color) ? item.color : "#244a4b";
    const visit = button("", () => openAddress(item.url, false), "tile-main");
    const symbol = make("span", "tile-icon");
    if (item.iconUrl && normalize(item.iconUrl, false)) {
      const image = favicon(item.iconUrl, "");
      image.onerror = () => { symbol.textContent = (item.name || "?").slice(0, 1); };
      symbol.append(image);
    } else if (paths[item.icon]) icon(symbol, item.icon);
    else symbol.textContent = item.icon || item.name.slice(0, 1);
    visit.append(symbol, make("span", "tile-name", item.name));
    label(visit, item.name);
    const edit = button("⋯", () => favoritePanel(item), "edit-tile");
    label(edit, text("edit") + " · " + item.name);
    tile.append(visit, edit);
    tiles.append(tile);
  }
}
function changeTilePage(direction) {
  tilePage += direction;
  renderTiles();
  ($("tiles").querySelector(".tile-main") || $("add-favorite")).focus();
}
function applySettings() {
  document.documentElement.lang = state.settings.lang;
  document.querySelectorAll("[data-text]").forEach(node => { node.textContent = text(node.dataset.text); });
  document.querySelectorAll("[data-label]").forEach(node => label(node, text(node.dataset.label)));
  const index = key => Math.max(0, sizeKeys.indexOf(state.settings[key]));
  const style = document.documentElement.style;
  style.setProperty("--tile-height", ["6.05rem", "7.6rem", "9.2rem"][index("tile")]);
  style.setProperty("--tile-icon", ["1.5rem", "2rem", "2.6rem"][index("icon")]);
  style.setProperty("--search-height", ["3.05rem", "3.8rem", "4.55rem"][index("search")]);
  const wallpapers = { mountain: "mountain.jpg", coast: "coast.jpg" };
  const own = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(state.settings.photo || "") ? state.settings.photo : "";
  const background = state.settings.background;
  const image = background === "custom" ? own : wallpapers[background];
  $("start").style.backgroundImage = image
    ? 'linear-gradient(180deg,#07191775 0%,#10292638 32%,#0b29276b 66%,#081d1c9e 100%),url("' + image + '")'
    : "linear-gradient(155deg,#274d4e,#071c22)";
  renderTabs();
  renderTiles();
  updateClock();
}
function updateClock() {
  const now = new Date();
  const locale = languages[state.settings.lang].locale;
  $("time").textContent = now.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", hour12: false });
  $("date").textContent = now.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
}
function weatherLabel(value) {
  const node = $("weather");
  node.replaceChildren();
  const symbol = make("span");
  icon(symbol, "weather");
  node.append(symbol, make("span", "", value));
}
function jsonRequest(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 9000);
  return fetch(url, { signal: controller.signal }).then(response => {
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }).finally(() => clearTimeout(timeout));
}
function updateWeather() {
  const generation = ++weatherGeneration;
  const city = state.settings.city;
  if (!city) { weatherLabel(text("weather")); return; }
  weatherChecked = Date.now();
  weatherLabel(city.name);
  const query = "https://api.open-meteo.com/v1/forecast?current=temperature_2m&latitude=" + Number(city.latitude) + "&longitude=" + Number(city.longitude);
  jsonRequest(query).then(payload => {
    if (generation !== weatherGeneration || !payload.current) return;
    const value = Math.round(payload.current.temperature_2m);
    weatherLabel(city.name + " · " + (value > 0 ? "+" : "") + value + " °C");
  }).catch(() => { if (generation === weatherGeneration) weatherLabel(city.name + " · " + text("weatherError")); });
}
function showPanel(kind, title, draw, focus = true) {
  closeVoiceInput();
  cancelNativeEdit();
  if (!panelKind) sourceFocus = document.activeElement;
  panelKind = kind;
  $("overlay").classList.toggle("address-panel", kind === "address");
  $("dialog-title").textContent = title;
  $("dialog-body").replaceChildren();
  $("overlay").hidden = false;
  document.body.classList.remove("browsing");
  tvEvent("overlay", "1");
  draw($("dialog-body"));
  if (focus) ($("dialog-body").querySelector("[data-first]") || $("close")).focus();
}
function hidePanel(restore = true) {
  if (!panelKind) return;
  closeVoiceInput();
  cancelNativeEdit();
  panelKind = null;
  $("overlay").hidden = true;
  $("dialog-body").replaceChildren();
  document.body.classList.toggle("browsing", getsPage);
  tvEvent("overlay", "0");
  if (restore) (sourceFocus && document.contains(sourceFocus) ? sourceFocus : $("address")).focus();
}
function field(body, title, value = "", opts = null) {
  const line = make("label", "field");
  line.append(make("span", "", title));
  const input = make(opts ? "select" : "input");
  if (opts) {
    for (const [option, rendered] of opts) {
      const element = make("option", "", rendered);
      element.value = option;
      input.append(element);
    }
  } else {
    input.maxLength = 2048;
    if (isNative()) useNativeEditor(input);
  }
  input.value = value;
  line.append(input);
  body.append(line);
  return input;
}
function actions(body, ...buttons) {
  const row = make("div", "actions");
  row.append(...buttons);
  body.append(row);
  return row;
}
function cancelNativeEdit() {
  if (!nativeEdit) return;
  const { id } = nativeEdit;
  nativeEdit = null;
  tvEvent("edit-cancel", id);
}
function openNativeEditor(input, nextFocus = input) {
  if (nativeEdit) return;
  const id = uid();
  nativeEdit = { id, input, nextFocus };
  tvEvent("edit-ime", id + "\u0001" + input.value.slice(0, 2048));
}
function useNativeEditor(input, afterEdit = input) {
  input.readOnly = true;
  input.inputMode = "none";
  input.setAttribute("aria-haspopup", "dialog");
  input.onclick = () => openNativeEditor(input, afterEdit);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      if (!event.repeat) openNativeEditor(input, afterEdit);
    }
  });
}
function completeNativeEdit(id, result, value) {
  if (!nativeEdit || id !== nativeEdit.id) return;
  const { input, nextFocus } = nativeEdit;
  nativeEdit = null;
  if (!input.isConnected) return;
  if (result === "done") {
    input.value = value.slice(0, input.maxLength);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  } else if (result === "unavailable") {
    notify(voiceLabels[state.settings.lang].keyboardUnavailable);
  }
  (result === "done" && !nextFocus.disabled ? nextFocus : input).focus();
}
function closeVoiceInput() {
  if (!voiceInput) return;
  voiceInput.cancel();
  voiceInput = null;
}
function microphone(input, language) {
  const strings = voiceLabels[state.settings.lang];
  const indicator = make("p", "voice-status");
  indicator.setAttribute("role", "status");
  indicator.hidden = true;
  const trigger = button("", activate, "voice-key");
  const symbol = make("span");
  icon(symbol, "mic");
  const caption = make("span", "", strings.mic);
  trigger.append(symbol, caption);
  let recognition;
  function show(message = "", active = false) {
    indicator.hidden = !message;
    indicator.textContent = message;
    trigger.setAttribute("aria-pressed", String(active));
    const name = active ? strings.stop : strings.mic;
    caption.textContent = name;
    label(trigger, name);
  }
  function cancel() {
    const current = recognition;
    recognition = null;
    if (current) {
      try { current.abort(); } catch (_) {}
    }
    show();
  }
  function activate() {
    if (recognition) {
      try {
        recognition.stop();
        if (recognition) show(strings.processing, true);
      } catch (_) {
        cancel();
        show(strings.unavailable);
      }
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (typeof SpeechRecognition !== "function") { show(strings.unavailable); return; }
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const original = input.value;
    try {
      const current = new SpeechRecognition();
      recognition = current;
      current.lang = language();
      current.interimResults = false;
      current.continuous = false;
      current.onresult = event => {
        if (recognition !== current) return;
        const words = Array.from(event.results).filter(result => result.isFinal).map(result => result[0].transcript.trim()).filter(Boolean).join(" ");
        recognition = null;
        if (!words) { show(strings.noSpeech); return; }
        const before = original.slice(0, start);
        const after = original.slice(end);
        const prefix = before && !/\s$/.test(before) ? " " : "";
        const suffix = after && !/^\s/.test(after) ? " " : "";
        input.value = (before + prefix + words + suffix + after).slice(0, input.maxLength);
        const position = Math.min(input.value.length, before.length + prefix.length + words.length);
        input.setSelectionRange(position, position);
        input.dispatchEvent(new Event("input", { bubbles: true }));
        show();
      };
      current.onerror = event => {
        if (recognition !== current) return;
        recognition = null;
        const message = {
          "not-allowed": strings.denied, "service-not-allowed": strings.denied, "no-speech": strings.noSpeech
        }[event.error] || strings.unavailable;
        show(message);
      };
      current.onend = () => {
        if (recognition !== current) return;
        recognition = null;
        show(strings.noSpeech);
      };
      current.start();
      show(strings.listening, true);
    } catch (_) {
      recognition = null;
      show(strings.unavailable);
    }
  }
  input.addEventListener("input", () => { if (recognition) cancel(); });
  show();
  voiceInput = { cancel };
  return { trigger, indicator };
}
function addressSubmit(input, submit, className) {
  const go = button("", submit, className);
  const refresh = () => {
    go.textContent = normalize(input.value, false) ? text("open") : keyboardLabels[state.settings.lang].searchQuery;
    go.disabled = !input.value.trim();
  };
  input.addEventListener("input", refresh);
  refresh();
  return go;
}
function keyboard(body, input, submit, addressRow, focusKeys = false) {
  const keyboard = make("div", "tv-keyboard");
  const bar = make("div", "keyboard-bar");
  const modes = make("div", "keyboard-modes");
  const layouts = make("div", "keyboard-layouts");
  const surface = make("div", "keyboard-surface");
  const grid = make("div", "key-grid");
  const rail = make("div", "key-rail");
  const footer = make("div", "key-footer");
  const strings = keyboardLabels[state.settings.lang];
  let language = state.settings.lang;
  let caps = false;
  let symbols = false;
  let caret = input.value.length;
  let end = caret;
  const address = Boolean(addressRow);
  const mark = () => {
    if (input.selectionStart === null) return;
    caret = input.selectionStart; end = input.selectionEnd;
  };
  for (const event of ["click", "keyup", "focus", "input"]) input.addEventListener(event, mark);
  function insert(value) {
    const textValue = input.value;
    const before = textValue.slice(0, caret);
    const lastCharacter = before.match(/[\s\S]$/u);
    const start = value === null && end === caret && lastCharacter ? caret - lastCharacter[0].length : caret;
    const addition = value || "";
    input.value = (textValue.slice(0, start) + addition + textValue.slice(end)).slice(0, input.maxLength);
    caret = end = Math.min(input.value.length, start + addition.length);
    input.setSelectionRange(caret, end);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function drawKeys() {
    const current = languages[language];
    letters.setAttribute("aria-pressed", String(!symbols));
    numbers.setAttribute("aria-pressed", String(symbols));
    shift.setAttribute("aria-pressed", String(caps));
    shift.disabled = symbols;
    grid.replaceChildren();
    const rows = symbols ? ["1234567890", "!@#$%&*-_+=", ".:/?\\,;()[]", "{}<>\x22'~|^€¿¡"] : current.rows;
    grid.style.setProperty("--key-columns", Math.max(...rows.map(row => row.length)));
    for (const keys of rows) {
      const row = make("div", "key-row");
      const characters = symbols || caps ? keys : keys.toLocaleLowerCase(current.locale);
      for (const character of characters) row.append(button(character, () => insert(character), ""));
      grid.append(row);
    }
  }
  const letters = button(languages[language].rows[0].slice(0, 3), () => { symbols = false; drawKeys(); }, "");
  label(letters, strings.letters);
  const numbers = button("123 #+=", () => { symbols = true; drawKeys(); }, "");
  label(numbers, strings.symbols);
  const changeLang = button(languages[language].name, () => {
    layouts.hidden = !layouts.hidden;
    changeLang.setAttribute("aria-expanded", String(!layouts.hidden));
    if (!layouts.hidden) layouts.querySelector('[aria-pressed="true"]').focus();
  }, "layout-key");
  changeLang.setAttribute("aria-expanded", "false");
  label(changeLang, text("layout") + " · " + languages[language].name);
  for (const key of languageKeys) {
    const option = button(languages[key].name, () => {
      language = key;
      symbols = false;
      letters.textContent = languages[key].rows[0].slice(0, 3);
      changeLang.textContent = languages[key].name;
      label(changeLang, text("layout") + " · " + languages[key].name);
      layouts.querySelector('[aria-pressed="true"]').setAttribute("aria-pressed", "false");
      option.setAttribute("aria-pressed", "true");
      layouts.hidden = true;
      changeLang.setAttribute("aria-expanded", "false");
      drawKeys();
      changeLang.focus();
    }, "");
    option.setAttribute("aria-pressed", String(language === key));
    layouts.append(option);
  }
  layouts.hidden = true;
  const shift = button("⇧", () => { caps = !caps; drawKeys(); }, "");
  label(shift, strings.shift);
  const erase = button("⌫", () => insert(null), "");
  erase.dataset.erase = "true";
  label(erase, text("erase"));
  const clear = button(strings.clear, () => {
    caret = 0;
    end = input.value.length;
    insert("");
  }, "");
  const space = button(text("space"), () => insert(" "), "space-key");
  const shortcuts = address ? [".", "/", ".com"] : [".", ",", "?"];
  modes.append(letters, numbers);
  bar.append(modes, changeLang);
  rail.append(shift, erase, clear);
  surface.append(grid, rail);
  footer.append(space, ...shortcuts.map(value => button(value, () => insert(value), "")));
  if (address) {
    const voice = microphone(input, () => languages[language].locale);
    addressRow.append(voice.trigger);
    body.append(voice.indicator);
    footer.append(addressSubmit(input, submit, "key-submit"));
  }
  keyboard.append(bar, layouts, surface, footer);
  keyboard.hidden = !address;
  drawKeys();
  body.append(keyboard);

  const toggle = button(text("keyboard"), () => {
    keyboard.hidden = !keyboard.hidden;
    toggle.setAttribute("aria-expanded", String(!keyboard.hidden));
    if (!keyboard.hidden) grid.querySelector("button").focus();
  });
  toggle.setAttribute("aria-expanded", String(address));
  if (focusKeys) grid.querySelector("button").dataset.first = "true";
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") { event.preventDefault(); submit(); }
  });
  return toggle;
}
function addressPanel(event) {
  showPanel("address", text("addressHint"), body => {
    const input = make("input", "dialog-input");
    input.maxLength = 2048;
    input.value = activeTab().url;
    input.placeholder = text("addressHint");
    input.setAttribute("aria-label", text("addressHint"));
    const row = make("div", "address-compose");
    row.append(input);
    body.append(row);
    const submit = () => openAddress(input.value, true);
    if (isNative()) {
      const strings = voiceLabels[state.settings.lang];
      const go = addressSubmit(input, submit, "action primary");
      const mic = button("", () => {
        hint.hidden = false;
        openNativeEditor(input, go);
      }, "voice-key");
      const symbol = make("span");
      icon(symbol, "mic");
      mic.append(symbol, make("span", "", strings.mic));
      label(mic, strings.mic);
      row.append(mic);
      const hint = make("p", "voice-status", strings.remote);
      hint.hidden = true;
      hint.setAttribute("role", "status");
      body.append(hint);
      actions(body, go);
      useNativeEditor(input, go);
      openNativeEditor(input, go);
    } else {
      const focusKeys = event && event.detail === 0;
      if (!focusKeys) input.dataset.first = "true";
      keyboard(body, input, submit, row, focusKeys);
    }
  });
}
function showPage(show) {
  getsPage = show;
  document.body.classList.toggle("browsing", show && !panelKind);
  if (!show && Date.now() - weatherChecked >= 15 * 60 * 1000) {
    updateClock();
    if (state.settings.city) updateWeather();
  }
  renderAddress();
}
function openAddress(value, search) {
  const url = normalize(value, search);
  if (!url) { notify(text("invalid")); return; }
  const tab = activeTab();
  tab.url = url;
  tab.title = "";
  tab.icon = "";
  pageBack = pageForward = pageError = false;
  hidePanel(false);
  save();
  renderTabs();
  if (isNative()) {
    showPage(true);
    tvEvent("open", tab.id + "\u0001" + url);
    $("address").focus();
  } else {
    window.open(url, "_blank", "noopener,noreferrer");
    notify(text("preview"));
    $("search").focus();
  }
}
function selectTab(id, init = false) {
  if (state.active === id && !init) return;
  state.active = id;
  const tab = activeTab();
  if (!init) save();
  pageBack = pageForward = pageError = false;
  showPage(Boolean(tab.url && isNative()));
  renderTabs();
  if (isNative()) tvEvent(tab.url ? "select" : "home", tab.id + "\u0001" + tab.url);
}
function addTab() {
  if (state.tabs.length >= 12) { notify(text("tabLimit")); return; }
  const tab = newTab();
  state.tabs.push(tab);
  selectTab(tab.id);
  $("search").focus();
}
function closeTab(id) {
  const index = state.tabs.findIndex(tab => tab.id === id);
  if (index < 0) return;
  const wasActive = state.active === id;
  state.tabs.splice(index, 1);
  tvEvent("close-tab", id);
  if (!state.tabs.length) state.tabs.push(newTab());
  if (wasActive) selectTab(state.tabs[Math.min(index, state.tabs.length - 1)].id);
  else { save(); renderTabs(); }
  const selected = $("tabs").querySelector('[aria-selected="true"]');
  if (selected) selected.focus();
}
function goHome() {
  Object.assign(activeTab(), { url: "", title: "", icon: "" });
  tvEvent("home", activeTab().id);
  showPage(false);
  renderTabs();
  save();
  $("search").focus();
}
function confirmDelete(name, run) {
  showPanel("confirm", text("deleteTitle").replace("{name}", name), body => {
    actions(body, button(text("remove"), run, "action danger"), button(text("close"), () => hidePanel()));
  });
}
function favoritePanel(item, pageUrl = "") {
  showPanel("favorite", item ? text("edit") : text("addFavorite"), body => {
    const name = field(body, text("name"), item ? item.name : activeTab().title || hostname(pageUrl));
    name.maxLength = 80;
    const url = field(body, text("address"), item ? item.url : pageUrl);
    const iconUrl = field(body, text("iconUrl"), item ? item.iconUrl || "" : activeTab().icon || "");
    const colors = [
      ["#236653", "green"], ["#166480", "blue"], ["#4a496d", "violet"], ["#a52d3e", "red"],
      ["#955b2c", "amber"], ["#34484b", "graphite"], ["#7d315a", "plum"]
    ];
    const color = field(body, text("color"), item ? item.color : "#236653",
      colors.map(([value, name]) => [value, "● " + text(name)]));
    if (!color.value) color.value = "#236653";
    const submit = () => {
      const normalized = normalize(url.value, false);
      if (!name.value.trim() || !normalized || (iconUrl.value.trim() && !normalize(iconUrl.value, false))) {
        notify(text("invalid")); return;
      }
      const result = { id: item ? item.id : uid(), name: name.value.trim(), url: normalized, color: color.value,
        icon: item && item.icon, iconUrl: iconUrl.value.trim() ? normalize(iconUrl.value, false) : "" };
      state.favorites = item ? state.favorites.map(entry => entry.id === item.id ? result : entry) : state.favorites.concat(result);
      save(); renderTiles(!item); hidePanel(); notify(text("saved"));
    };
    const row = actions(body, button(text("save"), submit, "action primary"));
    if (!isNative()) {
      let writing = name;
      for (const input of [name, url, iconUrl]) input.addEventListener("focus", () => { writing = input; });
      const proxy = {
        get value() { return writing.value; }, set value(value) { writing.value = value; },
        get selectionStart() { return writing.selectionStart; }, get selectionEnd() { return writing.selectionEnd; },
        get maxLength() { return writing.maxLength; },
        addEventListener(event, callback) { for (const input of [name, url, iconUrl]) input.addEventListener(event, callback); },
        setSelectionRange(start, end) { writing.setSelectionRange(start, end); },
        dispatchEvent(event) { writing.dispatchEvent(event); }
      };
      row.append(keyboard(body, proxy, submit));
    }
    if (item) row.append(button(text("remove"), () => confirmDelete(item.name, () => {
      state.favorites = state.favorites.filter(entry => entry.id !== item.id);
      save(); renderTiles(); hidePanel();
    }), "action danger"));
  });
}
function folderPanel() {
  showPanel("folders", text("folders"), body => {
    const name = field(body, text("newFolder"));
    name.maxLength = 70;
    const submit = () => {
      const urls = state.tabs.filter(tab => tab.url).map(tab => ({ url: tab.url, title: tab.title, icon: tab.icon }));
      if (!name.value.trim() || !urls.length) { notify(text("invalid")); return; }
      state.folders.push({ id: uid(), name: name.value.trim(), tabs: urls });
      save(); folderPanel();
    };
    const row = actions(body, button(text("saveFolder"), submit, "action primary"));
    if (!isNative()) row.append(keyboard(body, name, submit));
    const list = make("div", "list");
    if (!state.folders.length) list.append(make("p", "hint", text("noFolders")));
    for (const folder of state.folders) {
      const line = make("div", "list-row");
      line.append(button(folder.name + " · " + folder.tabs.length, () => {
        if (state.tabs.length + folder.tabs.length > 12) { notify(text("tabLimit")); return; }
        const restored = folder.tabs.map(tab => Object.assign(newTab(), tab));
        if (!restored.length) return;
        state.tabs.push(...restored);
        hidePanel(false); selectTab(restored[0].id); $("address").focus();
      }, "action list-main"), button(text("remove"), () => confirmDelete(folder.name, () => {
        state.folders = state.folders.filter(entry => entry.id !== folder.id);
        save(); folderPanel();
      }), "action danger"));
      list.append(line);
    }
    body.append(list);
  });
}
function weatherPanel() {
  showPanel("weather", text("city"), body => {
    const name = field(body, text("city"), state.settings.city ? state.settings.city.name : "");
    name.maxLength = 90;
    const results = make("div", "list");
    let searchNumber = 0;
    const submit = () => {
      if (name.value.trim().length < 2) { results.textContent = text("noCities"); return; }
      const request = ++searchNumber;
      results.textContent = text("wait");
      const url = "https://geocoding-api.open-meteo.com/v1/search?count=6&language=" + state.settings.lang + "&name=" + encodeURIComponent(name.value.trim());
      jsonRequest(url).then(payload => {
        if (request !== searchNumber || !results.isConnected) return;
        results.replaceChildren();
        const cities = payload.results || [];
        if (!cities.length) results.textContent = text("noCities");
        for (const city of cities) {
          results.append(button([city.name, city.admin1, city.country].filter(Boolean).join(" · "), () => {
            state.settings.city = { name: city.name, latitude: city.latitude, longitude: city.longitude };
            save(); hidePanel(); updateWeather();
          }));
        }
      }).catch(() => { if (request === searchNumber && results.isConnected) results.textContent = text("weatherError"); });
    };
    const row = actions(body, button(text("find"), submit, "action primary"));
    if (!isNative()) row.append(keyboard(body, name, submit));
    body.append(results);
  });
}
function backgroundPhoto(file) {
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onerror = () => { URL.revokeObjectURL(url); notify(text("imageError")); };
  image.onload = () => {
    try {
      const scale = Math.min(1, 1500 / image.width, 1100 / image.height);
      const canvas = make("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);
      canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
      state.settings.photo = canvas.toDataURL("image/jpeg", .72);
      state.settings.background = "custom";
      save(); applySettings(); settingsPanel(); notify(text("saved"));
    } catch (_) { notify(text("imageError")); }
    finally { URL.revokeObjectURL(url); }
  };
  image.src = url;
}
function settingsPanel() {
  showPanel("settings", text("settings"), body => {
    const change = (key, name, opts) => {
      const input = field(body, text(name), state.settings[key], opts);
      input.onchange = () => {
        state.settings[key] = input.value;
        save(); applySettings();
        if (key === "pointerSpeed") tvEvent("pointer-speed", input.value);
        if (key === "adBlock") tvEvent("ad-block", input.value);
        if (key === "lang") {
          settingsPanel();
          $("dialog-body").querySelector("select").focus();
          updateWeather();
        }
      };
    };
    change("lang", "language", languageKeys.map(key => [key, languages[key].name]));
    change("engine", "engine", [["yandex", "Яндекс"], ["google", "Google"], ["duck", "DuckDuckGo"]]);
    const sizes = sizeKeys.map(size => [size, text(size)]);
    change("tile", "tileSize", sizes);
    change("icon", "iconSize", sizes);
    change("search", "searchSize", sizes);
    const choicesUpTo = count => Array.from({ length: count }, (_, index) => {
      const value = String(index + 1);
      return [value, value];
    });
    change("columns", "tileColumns", choicesUpTo(8));
    change("rows", "tileRows", choicesUpTo(5));
    change("pointerSpeed", "cursorSpeed", choicesUpTo(5).map(([value]) => [
      value, value + (value === "1" ? " · " + text("slower") : value === "5" ? " · " + text("faster") : "")
    ]));
    change("adBlock", "adBlock", [["on", text("enabled")], ["off", text("disabled")]]);
    const choices = ["coast", "mountain", "solid"];
    if (state.settings.photo) choices.push("custom");
    change("background", "wallpaper", choices.map(key => [key, text(key)]));
    const file = make("input");
    file.type = "file";
    file.accept = "image/*";
    file.hidden = true;
    file.onchange = () => { if (file.files.length) backgroundPhoto(file.files[0]); };
    body.append(file);
    actions(body, button(text("importImage"), () => file.click()), button(text("city"), weatherPanel));
  });
}

function moveFocus(direction) {
  const container = panelKind ? $("overlay") : document;
  const visible = Array.from(container.querySelectorAll("button:not(:disabled),input:not(:disabled),select:not(:disabled)"))
    .filter(node => node.getClientRects().length && node.type !== "file");
  const current = document.activeElement;
  if (!visible.includes(current)) { if (visible[0]) visible[0].focus(); return; }
  const origin = current.getBoundingClientRect();
  const horizontal = direction === "left" || direction === "right";
  const sign = direction === "left" || direction === "up" ? -1 : 1;
  let closest, score = Infinity;
  for (const candidate of visible) {
    if (candidate === current) continue;
    if (candidate.classList.contains("edit-tile")
      && (!horizontal || candidate.parentElement !== current.parentElement)) continue;
    const rect = candidate.getBoundingClientRect();
    const dx = (rect.left + rect.right - origin.left - origin.right) / 2;
    const dy = (rect.top + rect.bottom - origin.top - origin.bottom) / 2;
    const along = (horizontal ? dx : dy) * sign;
    const cross = Math.abs(horizontal ? dy : dx);
    const overlap = horizontal ? rect.bottom > origin.top && rect.top < origin.bottom : rect.right > origin.left && rect.left < origin.right;
    if (along <= 4) continue;
    const rank = along + cross * (overlap ? .65 : 3.5) + (overlap ? 0 : 80);
    if (rank < score) { score = rank; closest = candidate; }
  }
  if (closest) closest.focus();
}

window.horizon = {
  editComplete: completeNativeEdit,
  init(raw) {
    state = readState(raw);
    if (!state.tabs.some(tab => tab.id === state.active)) state.active = state.tabs[0].id;
    applySettings(); updateWeather();
    tvEvent("pointer-speed", state.settings.pointerSpeed);
    tvEvent("ad-block", state.settings.adBlock);
    if (isNative()) selectTab(state.active, true);
    (getsPage ? $("address") : $("search")).focus();
  },
  page(id, url, title, pageIcon, back, forward, error) {
    const tab = state.tabs.find(item => item.id === id);
    if (!tab || !tab.url || !normalize(url, false)) return;
    tab.url = url;
    if (title) tab.title = title.slice(0, 140);
    if (pageIcon && normalize(pageIcon, false)) tab.icon = pageIcon;
    if (id === state.active) {
      pageBack = back; pageForward = forward; pageError = error;
      if (!panelKind) renderTabs();
      else renderAddress();
    }
    lazySave();
  },
  newSite(url) {
    if (state.tabs.length >= 12) { notify(text("tabLimit")); return; }
    const tab = newTab();
    state.tabs.push(tab);
    state.active = tab.id;
    openAddress(url, false);
  },
  remote(key) {
    if (["left", "right", "up", "down"].includes(key)) { moveFocus(key); return; }
    if (key === "back") {
      if (panelKind) hidePanel();
      else if (getsPage && pageBack) tvEvent("back");
      else if (getsPage) goHome();
      else if (document.activeElement !== $("search")) $("search").focus();
      else tvEvent("exit");
    }
    if (key === "toolbar") $("enter-page").focus();
    if (key === "menu") {
      if (panelKind) hidePanel();
      else settingsPanel();
    }
  },
  storageError() { notify(text("storageError")); }
};

document.querySelectorAll("[data-icon]").forEach(node => icon(node, node.dataset.icon));
const clicks = {
  "search": addressPanel, "address": addressPanel, "settings": settingsPanel, "weather": weatherPanel,
  "folders": folderPanel, "add-tab": addTab, "close": () => hidePanel(),
  "add-favorite": () => favoritePanel(), "save-page": () => favoritePanel(null, activeTab().url),
  "previous-tiles": () => changeTilePage(-1), "next-tiles": () => changeTilePage(1),
  "home": goHome, "back": () => tvEvent("back"), "forward": () => tvEvent("forward"),
  "reload": () => tvEvent("reload"), "enter-page": () => tvEvent("pointer"),
  "fullscreen": () => tvEvent("fullscreen")
};
Object.entries(clicks).forEach(([id, handler]) => { $(id).onclick = handler; });
compactGrid.addEventListener("change", () => renderTiles());
document.addEventListener("visibilitychange", () => {
  if (document.hidden && !isNative() && voiceInput) voiceInput.cancel();
});
$("overlay").onclick = event => { if (event.target === $("overlay")) hidePanel(); };
document.addEventListener("keydown", event => {
  const editing = ["INPUT", "SELECT"].includes(event.target.tagName);
  if (event.key === "Backspace" && event.target.closest(".tv-keyboard")) {
    event.preventDefault();
    event.target.closest(".tv-keyboard").querySelector("[data-erase]").click();
    return;
  }
  if (event.key.startsWith("Arrow")) {
    const horizontal = event.key === "ArrowLeft" || event.key === "ArrowRight";
    if (horizontal && event.target.tagName === "INPUT") return;
    event.preventDefault();
    if (horizontal && event.target.tagName === "SELECT") {
      const select = event.target;
      const step = event.key === "ArrowLeft" ? -1 : 1;
      const next = Math.max(0, Math.min(select.options.length - 1, select.selectedIndex + step));
      if (next !== select.selectedIndex) {
        select.selectedIndex = next;
        select.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return;
    }
    moveFocus(event.key.slice(5).toLowerCase());
  } else if (escapeKey(event.key) && (event.key === "Escape" || !editing)) {
    event.preventDefault();
    window.horizon.remote("back");
  } else if (event.key === "Tab" && panelKind) {
    const nodes = [...$("overlay").querySelectorAll("button,input,select")].filter(node => node.getClientRects().length);
    const destination = event.shiftKey && event.target === nodes[0] ? nodes[nodes.length - 1]
      : !event.shiftKey && event.target === nodes[nodes.length - 1] ? nodes[0] : null;
    if (destination) { event.preventDefault(); destination.focus(); }
  }
});
setInterval(() => { if (!getsPage) updateClock(); }, 15000);
setInterval(() => { if (!getsPage) updateWeather(); }, 15 * 60 * 1000);
if (isNative()) {
  const measure = () => tvEvent("chrome-height", document.querySelector(".chrome").getBoundingClientRect().height / window.innerWidth);
  window.addEventListener("resize", measure);
  tvEvent("ready");
  measure();
}
else {
  let saved = null;
  try { saved = localStorage.getItem("horizon-state"); } catch (_) {}
  window.horizon.init(saved);
}
