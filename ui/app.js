"use strict";

// The Samsung 2022 WebView uses Chromium 85.
if (!Element.prototype.replaceChildren) {
  Element.prototype.replaceChildren = function (...nodes) {
    this.textContent = "";
    this.append(...nodes);
  };
}

const translations = {
  ru: {
    folders: "Папки вкладок", newTab: "Новая вкладка", settings: "Настройки", back: "Назад",
    forward: "Вперёд", reload: "Обновить", home: "Стартовая", addFavorite: "В избранное",
    enterPage: "Перейти на страницу", fullscreen: "На весь экран", close: "Закрыть",
    addressHint: "Введите запрос или адрес", favorites: "Избранное", add: "Добавить",
    weather: "Выбрать город", weatherError: "Погода недоступна", edit: "Редактировать",
    name: "Название", address: "Адрес", color: "Цвет", iconUrl: "URL иконки", save: "Сохранить",
    remove: "Удалить", keyboard: "Клавиатура", open: "Открыть", invalid: "Проверьте адрес и название",
    tileSize: "Размер плиток", iconSize: "Размер иконок", searchSize: "Размер строки поиска",
    wallpaper: "Фоновая фотография", importImage: "Выбрать фото", custom: "Своя фотография",
    coast: "Побережье", mountain: "Горный склон", solid: "Тёмный фон", language: "Язык",
    engine: "Поисковик", small: "Маленький", medium: "Средний", large: "Большой",
    city: "Город для погоды", find: "Найти", noCities: "Город не найден", wait: "Поиск…",
    newFolder: "Название папки", saveFolder: "Сохранить открытые вкладки", noFolders: "Сохранённых папок пока нет",
    tabLimit: "Открыто максимальное число вкладок (12)", openError: "Страница не загрузилась",
    preview: "В предпросмотре сайт открывается в новой вкладке обычного браузера",
    imageError: "Не удалось открыть фотографию", saved: "Сохранено", deleteTitle: "Удалить «{name}»?",
    scroll: "Прокрутка", pageHint: "Стрелки — курсор · OK — клик · Назад — к панели",
    storageError: "Изменения не удалось сохранить", chooseBackground: "Выбрать фон"
  },
  en: {
    folders: "Tab folders", newTab: "New tab", settings: "Settings", back: "Back",
    forward: "Forward", reload: "Reload", home: "Start page", addFavorite: "Add to favorites",
    enterPage: "Focus web page", fullscreen: "Full screen", close: "Close",
    addressHint: "Enter a search or address", favorites: "Favorites", add: "Add",
    weather: "Choose a city", weatherError: "Weather unavailable", edit: "Edit",
    name: "Name", address: "Address", color: "Color", iconUrl: "Icon URL", save: "Save",
    remove: "Delete", keyboard: "Keyboard", open: "Open", invalid: "Check the address and name",
    tileSize: "Tile size", iconSize: "Icon size", searchSize: "Search bar size",
    wallpaper: "Background photo", importImage: "Choose photo", custom: "Custom photo",
    coast: "Coast", mountain: "Mountainside", solid: "Dark background", language: "Language",
    engine: "Search engine", small: "Small", medium: "Medium", large: "Large",
    city: "Weather city", find: "Find", noCities: "City not found", wait: "Searching…",
    newFolder: "Folder name", saveFolder: "Save open tabs", noFolders: "No saved folders yet",
    tabLimit: "Maximum of 12 open tabs reached", openError: "Page failed to load",
    preview: "The preview opens websites in a separate browser tab",
    imageError: "Could not open the photo", saved: "Saved", deleteTitle: "Delete “{name}”?",
    scroll: "Scroll", pageHint: "Arrows move · OK clicks · Back returns to toolbar",
    storageError: "Could not save your changes", chooseBackground: "Choose background"
  }
};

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
  close: '<path d="m6 6 12 12M18 6 6 18"/>', weather: '<path d="M7 17a4 4 0 0 1-.7-7.9 6 6 0 0 1 11.3.8A3.5 3.5 0 0 1 17 17Z"/>',
  video: '<path d="m9 6 10 6-10 6Z" fill="currentColor" stroke="none"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  music: '<path d="M10 18V6l10-2v12M10 17a3 2 0 1 1-6 0 3 2 0 1 1 6 0zm10-2a3 2 0 1 1-6 0 3 2 0 1 1 6 0z"/>',
  paper: '<path d="m3 11 18-7-4 16-5-5-4 3.5 1-6 9-6-10 5Z" fill="currentColor" stroke="none"/>',
  sheet: '<path d="M4 4h16v16H4zm0 6h16M4 15h16M11 4v16"/>'
};

const defaults = [
  ["YouTube", "https://www.youtube.com/", "#a52d3e", "video"],
  ["Telegram", "https://web.telegram.org/", "#166480", "paper"],
  ["Gmail", "https://mail.google.com/", "#955b2c", "mail"],
  ["Яндекс Музыка", "https://music.yandex.ru/", "#4a496d", "music"],
  ["Кинопоиск", "https://www.kinopoisk.ru/", "#9b492e", "video"],
  ["Google Таблицы", "https://sheets.google.com/", "#236653", "sheet"],
  ["Wikipedia", "https://www.wikipedia.org/", "#34484b", "W"],
  ["Rutube", "https://rutube.ru/", "#28485e", "video"],
  ["VK Видео", "https://vkvideo.ru/", "#265e99", "video"],
  ["Иви", "https://www.ivi.ru/", "#7d315a", "И"],
  ["Яндекс", "https://ya.ru/", "#704747", "Я"],
  ["Google", "https://www.google.com/", "#427062", "G"]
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
    settings: { lang: "ru", engine: "yandex", tile: "medium", icon: "medium", search: "medium", background: "coast", city: null },
    tabs: [tab], active: tab.id, folders: [],
    favorites: defaults.map((item, index) => ({ id: "default-" + index, name: item[0], url: item[1], color: item[2], icon: item[3] }))
  };
}
function readState(serialized) {
  const initial = freshState();
  try {
    const saved = JSON.parse(serialized);
    if (!saved) return initial;
    const tabs = Array.isArray(saved.tabs) ? saved.tabs.filter(item => item && typeof item.id === "string").slice(0, 12) : [];
    return {
      settings: Object.assign(initial.settings, saved.settings),
      tabs: tabs.length ? tabs : initial.tabs, active: saved.active,
      favorites: Array.isArray(saved.favorites) ? saved.favorites : initial.favorites,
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
function renderTiles() {
  $("tiles").replaceChildren();
  for (const item of state.favorites) {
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
    $("tiles").append(tile);
  }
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
  const locale = state.settings.lang === "en" ? "en-GB" : "ru-RU";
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
  if (!panelKind) sourceFocus = document.activeElement;
  panelKind = kind;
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
    if (isNative()) input.inputMode = "none";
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
function keyboard(body, input, submit) {
  const grid = make("div", "key-grid");
  let language = state.settings.lang;
  let caps = false;
  let caret = input.value.length;
  let end = caret;
  const mark = () => {
    if (input.selectionStart === null) return;
    caret = input.selectionStart; end = input.selectionEnd;
  };
  input.addEventListener("click", mark);
  input.addEventListener("keyup", mark);
  input.addEventListener("focus", mark);
  function insert(value) {
    const textValue = input.value;
    const start = value === null && end === caret ? Math.max(0, caret - 1) : caret;
    const addition = value || "";
    input.value = (textValue.slice(0, start) + addition + textValue.slice(end)).slice(0, input.maxLength);
    caret = end = Math.min(input.value.length, start + addition.length);
    input.setSelectionRange(caret, end);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
  function draw() {
    const keys = language === "ru" ? "йцукенгшщзхъфывапролджэячсмитьбюё" : "qwertyuiopasdfghjklzxcvbnm";
    grid.replaceChildren();
    for (const letter of "1234567890-_" + keys + ".,:/@?&=#!%") {
      const key = caps ? letter.toUpperCase() : letter;
      grid.append(button(key, () => insert(key), ""));
    }
    const changeLang = button(language === "ru" ? "ABC" : "АБВ", () => { language = language === "ru" ? "en" : "ru"; draw(); grid.firstElementChild.focus(); }, "wide");
    const capsKey = button("⇧", () => { caps = !caps; draw(); grid.firstElementChild.focus(); }, "wide");
    grid.append(changeLang, capsKey, button("␣", () => insert(" "), "wide"), button("⌫", () => insert(null), "wide"));
  }
  const toggle = button(text("keyboard"), () => {
    grid.hidden = !grid.hidden;
    if (!grid.hidden) grid.firstElementChild.focus();
  });
  grid.hidden = !(isNative() && panelKind === "address");
  draw();
  if (isNative() && panelKind === "address") grid.firstElementChild.dataset.first = "true";
  body.append(grid);
  input.addEventListener("keydown", event => {
    if (event.key === "Enter") { event.preventDefault(); submit(); }
  });
  return toggle;
}
function addressPanel() {
  showPanel("address", text("addressHint"), body => {
    const input = make("input", "dialog-input");
    input.maxLength = 2048;
    if (isNative()) input.inputMode = "none";
    input.value = activeTab().url;
    input.placeholder = text("addressHint");
    if (!isNative()) input.dataset.first = "true";
    body.append(input);
    const submit = () => openAddress(input.value, true);
    const action = actions(body, button(text("open"), submit, "action primary"));
    action.append(keyboard(body, input, submit));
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
    const color = field(body, text("color"), item ? item.color : "#236653", [
      ["#236653", "●  Green"], ["#166480", "●  Blue"], ["#4a496d", "●  Violet"], ["#a52d3e", "●  Red"],
      ["#955b2c", "●  Amber"], ["#34484b", "●  Graphite"], ["#7d315a", "●  Plum"]
    ]);
    if (!color.value) color.value = "#236653";
    let writing = name;
    for (const input of [name, url, iconUrl]) input.addEventListener("focus", () => { writing = input; });
    const submit = () => {
      const normalized = normalize(url.value, false);
      if (!name.value.trim() || !normalized || (iconUrl.value.trim() && !normalize(iconUrl.value, false))) {
        notify(text("invalid")); return;
      }
      const result = { id: item ? item.id : uid(), name: name.value.trim(), url: normalized, color: color.value,
        icon: item && item.icon, iconUrl: iconUrl.value.trim() ? normalize(iconUrl.value, false) : "" };
      state.favorites = item ? state.favorites.map(entry => entry.id === item.id ? result : entry) : state.favorites.concat(result);
      save(); renderTiles(); hidePanel(); notify(text("saved"));
    };
    const row = actions(body, button(text("save"), submit, "action primary"));
    const proxy = {
      get value() { return writing.value; }, set value(value) { writing.value = value; },
      get selectionStart() { return writing.selectionStart; }, get selectionEnd() { return writing.selectionEnd; },
      get maxLength() { return writing.maxLength; },
      addEventListener(event, callback) { for (const input of [name, url, iconUrl]) input.addEventListener(event, callback); },
      setSelectionRange(start, end) { writing.setSelectionRange(start, end); },
      dispatchEvent(event) { writing.dispatchEvent(event); }
    };
    row.append(keyboard(body, proxy, submit));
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
    row.append(keyboard(body, name, submit));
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
    row.append(keyboard(body, name, submit));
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
        if (key === "lang") { settingsPanel(); updateWeather(); }
      };
    };
    change("lang", "language", [["ru", "Русский"], ["en", "English"]]);
    change("engine", "engine", [["yandex", "Яндекс"], ["google", "Google"], ["duck", "DuckDuckGo"]]);
    const sizes = sizeKeys.map(size => [size, text(size)]);
    change("tile", "tileSize", sizes);
    change("icon", "iconSize", sizes);
    change("search", "searchSize", sizes);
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
  init(raw) {
    state = readState(raw);
    if (!state.tabs.some(tab => tab.id === state.active)) state.active = state.tabs[0].id;
    applySettings(); updateWeather();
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
  "home": goHome, "back": () => tvEvent("back"), "forward": () => tvEvent("forward"),
  "reload": () => tvEvent("reload"), "enter-page": () => tvEvent("pointer"),
  "fullscreen": () => tvEvent("fullscreen")
};
Object.entries(clicks).forEach(([id, handler]) => { $(id).onclick = handler; });
$("overlay").onclick = event => { if (event.target === $("overlay")) hidePanel(); };
document.addEventListener("keydown", event => {
  const editing = ["INPUT", "SELECT"].includes(event.target.tagName);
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
