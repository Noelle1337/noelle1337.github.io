/* ============================================================
   Bing weather home
   Vanilla JS · Bing search · Open-Meteo local weather
   ============================================================ */

(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const KEYS = {
    unit: "bing-weather:unit",
    wallpaper: "bing-weather:wallpaper",
    wallpaperPreview: "bing-weather:wallpaper-preview",
    customSelected: "bing-weather:custom-selected",
    location: "bing-weather:location",
    recents: "bing-weather:recent-searches"
  };

  const MAX_RECENT_SEARCHES = 8;

  const DEFAULT_LOCATION = {
    lat: 31.2304,
    lon: 121.4737,
    city: "上海市",
    source: "default"
  };

  const WALLPAPERS = [
    { src: "assets/hero.webp", title: "布莱耶斯湖 · 意大利", source: "今日壁纸 · Unsplash" },
    { src: "assets/hero-2.webp", title: "多洛米蒂晨雾 · 意大利", source: "今日壁纸 · Unsplash" },
    { src: "assets/hero-3.webp", title: "仙女谷 · 苏格兰", source: "今日壁纸 · Unsplash" }
  ];

  const CUSTOM_WALLPAPER_DB = "bing-weather-gallery";
  const CUSTOM_WALLPAPER_STORE = "backgrounds";
  const CUSTOM_WALLPAPER_ID = "custom-background";
  const CUSTOM_IMAGE_MAX_BYTES = 25 * 1024 * 1024;
  const CUSTOM_IMAGE_MAX_WIDTH = 2560;
  const CUSTOM_IMAGE_MAX_HEIGHT = 1600;

  const CITY_NAME_ZH = {
    "zhengzhou": "郑州",
    "beijing": "北京",
    "shanghai": "上海",
    "guangzhou": "广州",
    "shenzhen": "深圳",
    "hangzhou": "杭州",
    "chengdu": "成都",
    "chongqing": "重庆",
    "wuhan": "武汉",
    "xi'an": "西安",
    "xian": "西安",
    "nanjing": "南京",
    "tianjin": "天津",
    "suzhou": "苏州",
    "qingdao": "青岛",
    "changsha": "长沙",
    "shenyang": "沈阳",
    "dalian": "大连",
    "xiamen": "厦门",
    "kunming": "昆明",
    "harbin": "哈尔滨",
    "jinan": "济南",
    "hefei": "合肥",
    "fuzhou": "福州",
    "nanchang": "南昌",
    "guiyang": "贵阳",
    "nanning": "南宁",
    "haikou": "海口",
    "lanzhou": "兰州",
    "xining": "西宁",
    "yinchuan": "银川",
    "urumqi": "乌鲁木齐",
    "hohhot": "呼和浩特",
    "lhasa": "拉萨",
    "taiyuan": "太原",
    "shijiazhuang": "石家庄",
    "changchun": "长春",
    "ningbo": "宁波",
    "wuxi": "无锡",
    "foshan": "佛山",
    "dongguan": "东莞",
    "zhuhai": "珠海",
    "sanya": "三亚",
    "hong kong": "香港",
    "macau": "澳门",
    "macao": "澳门",
    "taipei": "台北",
    "new york": "纽约",
    "new york city": "纽约",
    "london": "伦敦",
    "tokyo": "东京",
    "paris": "巴黎",
    "singapore": "新加坡",
    "seoul": "首尔",
    "sydney": "悉尼",
    "los angeles": "洛杉矶"
  };

  const POPULAR_SEARCHES = [
    "今日新闻",
    "人工智能最新进展",
    "附近美食推荐",
    "周末旅行灵感",
    "天气预报",
    "Microsoft Copilot",
    "汇率换算",
    "电影推荐"
  ];

  const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  const WEEKDAYS_SHORT = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

  const WEATHER_CODES = {
    0: { label: "晴朗", kind: "clear" },
    1: { label: "晴间多云", kind: "partly" },
    2: { label: "局部多云", kind: "partly" },
    3: { label: "阴天", kind: "cloudy" },
    45: { label: "有雾", kind: "fog" },
    48: { label: "雾凇", kind: "fog" },
    51: { label: "微雨", kind: "drizzle" },
    53: { label: "中微雨", kind: "drizzle" },
    55: { label: "大微雨", kind: "drizzle" },
    56: { label: "冻微雨", kind: "drizzle" },
    57: { label: "强冻微雨", kind: "drizzle" },
    61: { label: "小雨", kind: "rain" },
    63: { label: "中雨", kind: "rain" },
    65: { label: "大雨", kind: "rain" },
    66: { label: "冻雨", kind: "rain" },
    67: { label: "强冻雨", kind: "rain" },
    71: { label: "小雪", kind: "snow" },
    73: { label: "中雪", kind: "snow" },
    75: { label: "大雪", kind: "snow" },
    77: { label: "雪粒", kind: "snow" },
    80: { label: "阵雨", kind: "rain" },
    81: { label: "中阵雨", kind: "rain" },
    82: { label: "强阵雨", kind: "rain" },
    85: { label: "阵雪", kind: "snow" },
    86: { label: "强阵雪", kind: "snow" },
    95: { label: "雷阵雨", kind: "thunder" },
    96: { label: "雷暴伴冰雹", kind: "thunder" },
    99: { label: "强雷暴伴冰雹", kind: "thunder" }
  };

  const state = {
    unit: "c",
    wallpaperIndex: 0,
    activeLayer: 0,
    weather: null,
    aqi: null,
    location: null,
    requestId: 0,
    isSample: false,
    suggestions: [],
    activeSuggestion: -1,
    bingSuggestions: [],
    bingSuggestionsQuery: "",
    bingLoading: false,
    bingCache: new Map(),
    bingRequestId: 0,
    bingDebounceTimer: null,
    bingJsonpCleanup: null,
    listening: false,
    recognition: null,
    toastTimer: null,
    loading: false
  };

  const els = {
    wallpaper: $("wallpaper"),
    wallpaperA: $("wallpaperA"),
    wallpaperB: $("wallpaperB"),
    wallpaperTitle: $("wallpaperTitle"),
    wallpaperSource: $("wallpaperSource"),
    prevWallpaper: $("prevWallpaper"),
    nextWallpaper: $("nextWallpaper"),
    uploadWallpaper: $("uploadWallpaper"),
    wallpaperInput: $("wallpaperInput"),
    dateLabel: $("dateLabel"),
    greeting: $("greeting"),
    searchForm: $("searchForm"),
    searchInput: $("searchInput"),
    searchSuggestions: $("searchSuggestions"),
    clearButton: $("clearButton"),
    micButton: $("micButton"),
    quickLinks: document.querySelector(".quick-links"),
    weatherCard: $("weatherCard"),
    cityName: $("cityName"),
    weatherUpdated: $("weatherUpdated"),
    locationBadge: $("locationBadge"),
    locateButton: $("locateButton"),
    unitButtons: Array.from(document.querySelectorAll(".unit-switch button")),
    currentIcon: $("currentIcon"),
    currentTemp: $("currentTemp"),
    currentCondition: $("currentCondition"),
    currentRange: $("currentRange"),
    feelsLike: $("feelsLike"),
    forecastList: $("forecastList"),
    humidity: $("humidity"),
    windSpeed: $("windSpeed"),
    aqiValue: $("aqiValue"),
    aqiDot: $("aqiDot"),
    rainChance: $("rainChance"),
    refreshButton: $("refreshButton"),
    weatherNote: $("weatherNote"),
    weatherNoteText: $("weatherNoteText"),
    weatherRetry: $("weatherRetry"),
    toast: $("toast")
  };

  /* ------------------------------------------------------------
     Utilities
     ------------------------------------------------------------ */

  const store = {
    get(key, fallback) {
      try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : JSON.parse(value);
      } catch {
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch {
        /* Storage can be unavailable in private browsing. */
      }
    }
  };

  /* ------------------------------------------------------------
     Custom wallpaper storage (IndexedDB keeps large images out of
     localStorage and survives page reloads.)
     ------------------------------------------------------------ */

  let customWallpaperIndex = -1;
  let customObjectUrl = null;
  let customWallpaperDbPromise = null;

  function openCustomWallpaperDb() {
    if (!customWallpaperDbPromise) {
      customWallpaperDbPromise = new Promise((resolve, reject) => {
        if (!("indexedDB" in window)) {
          reject(new Error("IndexedDB unavailable"));
          return;
        }

        const request = indexedDB.open(CUSTOM_WALLPAPER_DB, 1);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains(CUSTOM_WALLPAPER_STORE)) {
            db.createObjectStore(CUSTOM_WALLPAPER_STORE, { keyPath: "id" });
          }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error("IndexedDB open failed"));
        request.onblocked = () => reject(new Error("IndexedDB blocked"));
      });
    }
    return customWallpaperDbPromise;
  }

  async function readCustomWallpaper() {
    const db = await openCustomWallpaperDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(CUSTOM_WALLPAPER_STORE, "readonly");
      const request = transaction.objectStore(CUSTOM_WALLPAPER_STORE).get(CUSTOM_WALLPAPER_ID);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error("Unable to read custom wallpaper"));
    });
  }

  async function saveCustomWallpaper(record) {
    const db = await openCustomWallpaperDb();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction(CUSTOM_WALLPAPER_STORE, "readwrite");
      transaction.objectStore(CUSTOM_WALLPAPER_STORE).put(record);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error("Unable to save custom wallpaper"));
      transaction.onabort = () => reject(transaction.error || new Error("Custom wallpaper save aborted"));
    });
  }

  const pad = (value) => String(value).padStart(2, "0");

  function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  function localDateKey(date = new Date()) {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  }

  function dateFromKey(key) {
    const parsed = new Date(`${key}T12:00:00`);
    return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  function formatTemp(celsius) {
    if (!isFiniteNumber(celsius)) return "--°";
    const value = state.unit === "f" ? (celsius * 9) / 5 + 32 : celsius;
    return `${Math.round(value)}°`;
  }

  function tempNumber(celsius) {
    if (!isFiniteNumber(celsius)) return "--";
    const value = state.unit === "f" ? (celsius * 9) / 5 + 32 : celsius;
    return String(Math.round(value));
  }

  function shortCity(city) {
    if (!city) return "当前位置";
    return city.replace(/(特别行政区|自治区|自治州|地区|新区|市|省|区|县)$/u, "").trim() || city;
  }

  function timeFromIso(value) {
    if (typeof value !== "string") return "";
    const match = value.match(/T(\d{2}:\d{2})/);
    return match ? match[1] : "";
  }

  function toast(message, duration = 2600) {
    if (!message) return;
    els.toast.textContent = message;
    els.toast.classList.add("is-visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, duration);
  }

  async function fetchJson(url, timeout = 9000) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, {
        signal: controller.signal,
        cache: "no-store",
        headers: { Accept: "application/json" }
      });
      if (!response.ok) {
        throw new Error(`Request failed with HTTP ${response.status}`);
      }
      return await response.json();
    } finally {
      window.clearTimeout(timer);
    }
  }

  /* ------------------------------------------------------------
     Header date and greeting
     ------------------------------------------------------------ */

  function updateDateAndGreeting() {
    const now = new Date();
    const week = WEEKDAYS[now.getDay()];
    els.dateLabel.textContent = `${now.getMonth() + 1}月${now.getDate()}日 · ${week}`;

    const hour = now.getHours();
    let greeting = "你好";
    if (hour < 5) greeting = "夜深了";
    else if (hour < 9) greeting = "早上好";
    else if (hour < 12) greeting = "上午好";
    else if (hour < 14) greeting = "中午好";
    else if (hour < 18) greeting = "下午好";
    else if (hour < 23) greeting = "晚上好";
    else greeting = "夜深了";

    els.greeting.textContent = greeting;
  }

  /* ------------------------------------------------------------
     Wallpapers
     ------------------------------------------------------------ */

  function cleanWallpaperTitle(fileName) {
    const base = String(fileName || "")
      .replace(/\.[^.]+$/, "")
      .trim();
    return base ? base.slice(0, 34) : "我的背景";
  }

  function updateWallpaperCaption(wallpaper) {
    els.wallpaperTitle.textContent = wallpaper.title;
    els.wallpaperTitle.title = wallpaper.custom
      ? `自定义背景 · ${wallpaper.title}`
      : `${wallpaper.title} · 图片来自 Unsplash`;
    els.wallpaperSource.textContent = wallpaper.source || "今日壁纸 · Unsplash";
  }

  function applyWallpaper(index, { animate = true } = {}) {
    const nextIndex = ((index % WALLPAPERS.length) + WALLPAPERS.length) % WALLPAPERS.length;
    const wallpaper = WALLPAPERS[nextIndex];
    state.wallpaperIndex = nextIndex;
    els.wallpaper.dataset.theme = String(nextIndex);
    updateWallpaperCaption(wallpaper);
    store.set(KEYS.wallpaper, nextIndex);
    store.set(KEYS.customSelected, Boolean(wallpaper.custom));

    const layers = [els.wallpaperA, els.wallpaperB];
    if (!animate) {
      const current = layers[state.activeLayer];
      current.src = wallpaper.src;
      current.classList.add("is-active");
      layers[1 - state.activeLayer].classList.remove("is-active");
      return;
    }

    const nextLayerIndex = 1 - state.activeLayer;
    const nextLayer = layers[nextLayerIndex];
    const preloader = new Image();
    let swapped = false;

    const reveal = () => {
      if (swapped) return;
      swapped = true;
      nextLayer.classList.remove("is-active");
      nextLayer.src = wallpaper.src;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          nextLayer.classList.add("is-active");
          layers[state.activeLayer].classList.remove("is-active");
          state.activeLayer = nextLayerIndex;
        });
      });
    };

    preloader.onload = reveal;
    preloader.onerror = reveal;
    preloader.src = wallpaper.src;
    if (preloader.complete) reveal();
  }

  async function hydrateCustomWallpaper() {
    try {
      const record = await readCustomWallpaper();
      if (!record?.blob || record.blob.size === 0) return;

      customObjectUrl = URL.createObjectURL(record.blob);
      WALLPAPERS.push({
        src: customObjectUrl,
        title: cleanWallpaperTitle(record.name),
        source: "本地图片 · 已保存",
        custom: true
      });
      customWallpaperIndex = WALLPAPERS.length - 1;
    } catch (error) {
      console.warn("Custom wallpaper could not be restored.", error);
    }
  }

  function decodeImageFile(file) {
    return new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(image);
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("无法读取这张图片"));
      };
      image.src = objectUrl;
    });
  }

  async function prepareCustomWallpaper(file) {
    if (!file || !file.type.startsWith("image/")) {
      throw new Error("请选择 JPG、PNG、WebP 等图片文件");
    }
    if (file.size > CUSTOM_IMAGE_MAX_BYTES) {
      throw new Error("图片太大了，请选择 25MB 以内的图片");
    }

    let source;
    let bitmap = null;
    if ("createImageBitmap" in window) {
      try {
        bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
        source = bitmap;
      } catch {
        // Fall through to an HTMLImageElement for less capable browsers.
      }
    }
    if (!source) {
      source = await decodeImageFile(file);
    }

    const sourceWidth = source.width || source.naturalWidth;
    const sourceHeight = source.height || source.naturalHeight;
    if (!sourceWidth || !sourceHeight) {
      if (bitmap) bitmap.close();
      throw new Error("无法读取图片尺寸");
    }

    const scale = Math.min(
      1,
      CUSTOM_IMAGE_MAX_WIDTH / sourceWidth,
      CUSTOM_IMAGE_MAX_HEIGHT / sourceHeight
    );
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) {
      if (bitmap) bitmap.close();
      throw new Error("当前浏览器无法处理这张图片");
    }
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(source, 0, 0, width, height);
    if (bitmap) bitmap.close();

    const toBlob = (type, quality) => new Promise((resolve) => {
      canvas.toBlob(resolve, type, quality);
    });
    const blob = (await toBlob("image/webp", 0.86)) || (await toBlob("image/jpeg", 0.86));
    if (!blob) throw new Error("无法压缩这张图片，请换一张试试");

    const posterScale = Math.min(1, 960 / width, 600 / height);
    const posterWidth = Math.max(1, Math.round(width * posterScale));
    const posterHeight = Math.max(1, Math.round(height * posterScale));
    const posterCanvas = document.createElement("canvas");
    posterCanvas.width = posterWidth;
    posterCanvas.height = posterHeight;
    const posterContext = posterCanvas.getContext("2d");
    let previewDataUrl = "";
    if (posterContext) {
      posterContext.fillStyle = "#eaf4fa";
      posterContext.fillRect(0, 0, posterWidth, posterHeight);
      posterContext.imageSmoothingEnabled = true;
      posterContext.imageSmoothingQuality = "high";
      posterContext.drawImage(canvas, 0, 0, posterWidth, posterHeight);
      previewDataUrl = posterCanvas.toDataURL("image/jpeg", 0.72);
    }

    return { blob, previewDataUrl };
  }

  async function handleWallpaperUpload(event) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    input.value = "";
    if (!file) return;

    els.uploadWallpaper.disabled = true;
    els.uploadWallpaper.classList.add("is-busy");
    toast("正在处理并保存自定义背景…", 6000);

    try {
      const processed = await prepareCustomWallpaper(file);
      const blob = processed.blob;

      if (processed.previewDataUrl) {
        store.set(KEYS.wallpaperPreview, {
          dataUrl: processed.previewDataUrl,
          name: file.name,
          updatedAt: Date.now()
        });
      }

      const record = {
        id: CUSTOM_WALLPAPER_ID,
        blob,
        name: file.name,
        updatedAt: Date.now()
      };

      let persisted = true;
      try {
        await saveCustomWallpaper(record);
      } catch (error) {
        persisted = false;
        console.warn("Custom wallpaper could not be saved.", error);
      }

      if (customObjectUrl) URL.revokeObjectURL(customObjectUrl);
      customObjectUrl = URL.createObjectURL(blob);

      const wallpaper = {
        src: customObjectUrl,
        title: cleanWallpaperTitle(file.name),
        source: "本地图片 · 已保存",
        custom: true
      };

      if (customWallpaperIndex >= 0 && WALLPAPERS[customWallpaperIndex]) {
        WALLPAPERS[customWallpaperIndex] = wallpaper;
      } else {
        WALLPAPERS.push(wallpaper);
        customWallpaperIndex = WALLPAPERS.length - 1;
      }

      applyWallpaper(customWallpaperIndex, { animate: true });
      toast(
        persisted
          ? "自定义背景已保存到本地"
          : "背景已应用，但浏览器未能保存，刷新后会恢复默认壁纸",
        3600
      );
    } catch (error) {
      toast(error.message || "无法处理这张图片，请换一张试试", 3600);
    } finally {
      els.uploadWallpaper.disabled = false;
      els.uploadWallpaper.classList.remove("is-busy");
    }
  }

  async function setupWallpapers() {
    await hydrateCustomWallpaper();

    const saved = Number(store.get(KEYS.wallpaper, 0));
    const initialIndex = Number.isInteger(saved) && saved >= 0 && saved < WALLPAPERS.length ? saved : 0;
    applyWallpaper(initialIndex, { animate: false });
    document.documentElement.classList.remove("has-custom-poster");

    const next = () => applyWallpaper(state.wallpaperIndex + 1);
    const previous = () => applyWallpaper(state.wallpaperIndex - 1);

    els.nextWallpaper.addEventListener("click", next);
    els.prevWallpaper.addEventListener("click", previous);
    els.uploadWallpaper.addEventListener("click", () => els.wallpaperInput.click());
    els.wallpaperInput.addEventListener("change", handleWallpaperUpload);

    // Warm the built-in image cache after first paint.
    window.setTimeout(() => {
      WALLPAPERS
        .filter((item) => !item.custom)
        .slice(1)
        .forEach((item) => {
          const image = new Image();
          image.src = item.src;
        });
    }, 1400);

    window.addEventListener("beforeunload", () => {
      if (customObjectUrl) URL.revokeObjectURL(customObjectUrl);
    });
  }

  /* ------------------------------------------------------------
     Search
     ------------------------------------------------------------ */

  function getRecents() {
    const stored = store.get(KEYS.recents, []);
    return Array.isArray(stored)
      ? stored.filter((item) => typeof item === "string").slice(0, MAX_RECENT_SEARCHES)
      : [];
  }

  function rememberSearch(query) {
    const clean = query.trim();
    if (!clean) return;
    const next = [clean, ...getRecents().filter((item) => item !== clean)].slice(0, MAX_RECENT_SEARCHES);
    store.set(KEYS.recents, next);
  }

  function submitSearch(rawQuery) {
    const query = String(rawQuery || "").trim();
    if (!query) {
      closeSuggestions();
      els.searchInput.focus();
      toast("请按下Enter进行搜索");
      return;
    }

    rememberSearch(query);
    closeSuggestions();
    els.searchInput.value = query;

    const params = new URLSearchParams({
      q: query,
      form: "QBLH",
      setlang: "zh-Hans"
    });
    window.location.href = `https://www.bing.com/search?${params.toString()}`;
  }

  function updateClearButton() {
    els.clearButton.hidden = els.searchInput.value.length === 0;
  }

  function createSuggestionButton(entry, index) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "suggestion-item";
    button.id = `suggestion-${index}`;
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", "false");
    button.dataset.query = entry.query;
    button.style.setProperty("--suggestion-order", String(Math.min(index, 12)));

    const iconWrap = document.createElement("span");
    iconWrap.className = "suggestion-icon";
    iconWrap.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#${entry.icon}"></use></svg>`;

    const text = document.createElement("span");
    text.className = "suggestion-query";
    text.textContent = entry.query;
    if (entry.tail) {
      const tail = document.createElement("span");
      tail.className = "suggestion-tail";
      tail.textContent = entry.tail;
      text.appendChild(tail);
    }

    const arrow = document.createElement("svg");
    arrow.setAttribute("class", "icon suggestion-arrow");
    arrow.setAttribute("aria-hidden", "true");
    arrow.innerHTML = '<use href="#i-arrow"></use>';

    button.append(iconWrap, text, arrow);
    button.addEventListener("click", () => submitSearch(entry.query));
    return button;
  }

  function createHeading(label, action) {
    const heading = document.createElement("div");
    heading.className = "suggestion-heading";
    heading.setAttribute("role", "presentation");
    const text = document.createElement("span");
    text.textContent = label;
    heading.appendChild(text);

    if (action) {
      const clear = document.createElement("button");
      clear.type = "button";
      clear.textContent = action.label;
      clear.addEventListener("click", action.onClick);
      heading.appendChild(clear);
    }
    return heading;
  }

  function createSuggestionStatus() {
    const status = document.createElement("div");
    status.className = "suggestion-status";
    status.setAttribute("role", "status");
    status.textContent = "正在获取相关搜索…";
    return status;
  }

  function extractBingSuggestions(payload) {
    const groups = payload?.AS?.Results;
    if (!Array.isArray(groups)) return [];

    const seen = new Set();
    const suggestions = [];
    groups.forEach((group) => {
      const items = group?.Suggests;
      if (!Array.isArray(items)) return;
      items.forEach((item) => {
        const text = typeof item?.Txt === "string" ? item.Txt.trim() : "";
        const key = text.toLowerCase();
        if (!text || text.length > 80 || seen.has(key)) return;
        seen.add(key);
        suggestions.push(text);
      });
    });
    return suggestions.slice(0, 6);
  }

  function cancelBingRequest() {
    state.bingRequestId += 1;
    if (state.bingDebounceTimer) {
      window.clearTimeout(state.bingDebounceTimer);
      state.bingDebounceTimer = null;
    }
    if (state.bingJsonpCleanup) {
      const cleanup = state.bingJsonpCleanup;
      state.bingJsonpCleanup = null;
      try {
        cleanup();
      } catch {
        // The request may already have finished.
      }
    }
  }

  function fetchBingSuggestions(query) {
    return new Promise((resolve, reject) => {
      const callbackName = `__bing_suggest_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const script = document.createElement("script");
      let settled = false;
      let timeoutId = null;
      let cancel = null;

      const finish = (error, data) => {
        if (settled) return;
        settled = true;
        if (timeoutId) window.clearTimeout(timeoutId);
        script.remove();
        try {
          delete window[callbackName];
        } catch {
          window[callbackName] = undefined;
        }
        if (state.bingJsonpCleanup === cancel) {
          state.bingJsonpCleanup = null;
        }
        if (error) reject(error);
        else resolve(data);
      };

      cancel = () => finish(new Error("Bing suggestions cancelled"));
      state.bingJsonpCleanup = cancel;

      window[callbackName] = (payload) => {
        finish(null, extractBingSuggestions(payload));
      };

      const params = new URLSearchParams({
        type: "cb",
        cb: callbackName,
        q: query,
        mkt: "zh-CN"
      });
      script.src = `https://api.bing.com/qsonhs.aspx?${params.toString()}`;
      script.async = true;
      script.onerror = () => finish(new Error("Bing suggestions unavailable"));
      timeoutId = window.setTimeout(
        () => finish(new Error("Bing suggestions timed out")),
        4000
      );
      document.head.appendChild(script);
    });
  }

  function scheduleBingSuggestions(rawQuery) {
    const query = String(rawQuery || "").trim();
    cancelBingRequest();
    state.bingSuggestions = [];
    state.bingSuggestionsQuery = "";
    state.bingLoading = false;
    if (!query) return;

    const cacheKey = query.toLowerCase();
    const cached = state.bingCache.get(cacheKey);
    if (cached) {
      state.bingSuggestions = cached;
      state.bingSuggestionsQuery = query;
      return;
    }

    state.bingLoading = true;
    const requestId = state.bingRequestId;
    state.bingDebounceTimer = window.setTimeout(async () => {
      state.bingDebounceTimer = null;
      try {
        const suggestions = await fetchBingSuggestions(query);
        if (requestId !== state.bingRequestId) return;

        state.bingCache.set(cacheKey, suggestions);
        if (state.bingCache.size > 24) {
          state.bingCache.delete(state.bingCache.keys().next().value);
        }
        state.bingLoading = false;
        state.bingSuggestions = suggestions;
        state.bingSuggestionsQuery = query;

        if (
          document.activeElement === els.searchInput
          && els.searchInput.value.trim() === query
          && !els.searchSuggestions.hidden
        ) {
          renderSuggestions(query, { preserveActive: true });
        }
      } catch {
        if (requestId !== state.bingRequestId) return;
        state.bingLoading = false;
        state.bingSuggestions = [];
        state.bingSuggestionsQuery = query;
        if (
          document.activeElement === els.searchInput
          && els.searchInput.value.trim() === query
          && !els.searchSuggestions.hidden
        ) {
          renderSuggestions(query, { preserveActive: true });
        }
      }
    }, 180);
  }

  function buildSuggestionEntries(query) {
    const cleanQuery = query.trim();
    const lower = cleanQuery.toLowerCase();
    const recents = getRecents();
    const entries = [];

    if (cleanQuery) {
      entries.push({
        query: cleanQuery,
        icon: "i-search",
        tail: "使用 Bing 搜索",
        kind: "direct"
      });

      const seen = new Set([lower]);
      const remoteSuggestions = state.bingSuggestionsQuery.toLowerCase() === lower
        ? state.bingSuggestions
        : [];
      remoteSuggestions.forEach((item) => {
        const key = item.toLowerCase();
        if (key === lower || seen.has(key)) return;
        seen.add(key);
        entries.push({
          query: item,
          icon: "i-trending",
          tail: "",
          kind: "bing"
        });
      });

      const localPool = Array.from(new Set([
        ...recents,
        ...POPULAR_SEARCHES,
        `${cleanQuery}的最新消息.`,
        `${cleanQuery}是什么意思?`,
        `${cleanQuery}怎么办?`,
        `${cleanQuery}该如何拼读?`
      ]));
      localPool
        .filter((item) => item.toLowerCase().includes(lower) && !seen.has(item.toLowerCase()))
        .slice(0, 4)
        .forEach((item) => {
          seen.add(item.toLowerCase());
          entries.push({
            query: item,
            icon: recents.includes(item) ? "i-clock" : "i-trending",
            tail: recents.includes(item) ? "最近搜索" : "",
            kind: "local"
          });
        });
    } else {
      recents.forEach((item) => {
        entries.push({ query: item, icon: "i-clock", tail: "最近搜索", kind: "recent" });
      });

      POPULAR_SEARCHES
        .filter((item) => !recents.includes(item))
        .slice(0, 5)
        .forEach((item) => {
          entries.push({ query: item, icon: "i-trending", tail: "", kind: "popular" });
        });
    }

    return entries;
  }

  function appendSuggestionEntry(fragment, entry, index) {
    fragment.appendChild(createSuggestionButton(entry, index));
  }

  function renderSuggestions(query, { preserveActive = false } = {}) {
    const cleanQuery = query.trim();
    const previousActiveQuery = preserveActive && state.activeSuggestion >= 0
      ? state.suggestions[state.activeSuggestion]?.query
      : null;
    const recents = getRecents();
    const entries = buildSuggestionEntries(cleanQuery);
    const fragment = document.createDocumentFragment();
    state.suggestions = entries;
    state.activeSuggestion = -1;

    if (!cleanQuery) {
      if (recents.length > 0) {
        fragment.appendChild(createHeading("最近搜索", {
          label: "清除记录",
          onClick: () => {
            cancelBingRequest();
            store.set(KEYS.recents, []);
            renderSuggestions("");
            els.searchInput.focus();
          }
        }));
        entries
          .filter((entry) => entry.kind === "recent")
          .forEach((entry) => appendSuggestionEntry(fragment, entry, entries.indexOf(entry)));
      }

      fragment.appendChild(createHeading("热门推荐"));
      entries
        .filter((entry) => entry.kind === "popular")
        .forEach((entry) => appendSuggestionEntry(fragment, entry, entries.indexOf(entry)));

      if (!entries.length) {
        const empty = document.createElement("div");
        empty.className = "suggestion-empty";
        empty.textContent = "暂无搜索记录";
        fragment.appendChild(empty);
      }
    } else {
      fragment.appendChild(createHeading("搜索建议"));
      const directEntry = entries.find((entry) => entry.kind === "direct");
      if (directEntry) {
        appendSuggestionEntry(fragment, directEntry, entries.indexOf(directEntry));
      }

      const bingEntries = entries.filter((entry) => entry.kind === "bing");
      if (bingEntries.length) {
        fragment.appendChild(createHeading("相关搜索"));
        bingEntries.forEach((entry) => appendSuggestionEntry(fragment, entry, entries.indexOf(entry)));
      }

      const localEntries = entries.filter((entry) => entry.kind === "local");
      if (localEntries.length) {
        fragment.appendChild(createHeading("类似的搜索结果"));
        localEntries.forEach((entry) => appendSuggestionEntry(fragment, entry, entries.indexOf(entry)));
      }

      if (state.bingLoading) {
        fragment.appendChild(createSuggestionStatus());
      }
    }

    els.searchSuggestions.replaceChildren(fragment);
    els.searchSuggestions.hidden = false;
    els.searchSuggestions.setAttribute("aria-busy", String(state.bingLoading));
    els.searchInput.setAttribute("aria-expanded", "true");
    els.searchInput.removeAttribute("aria-activedescendant");

    if (previousActiveQuery) {
      const restoredIndex = state.suggestions.findIndex((entry) => entry.query === previousActiveQuery);
      if (restoredIndex >= 0) {
        setActiveSuggestion(restoredIndex);
      }
    }
  }

  function openSuggestions() {
    scheduleBingSuggestions(els.searchInput.value);
    renderSuggestions(els.searchInput.value);
  }

  function closeSuggestions() {
    cancelBingRequest();
    state.bingLoading = false;
    els.searchSuggestions.hidden = true;
    els.searchInput.setAttribute("aria-expanded", "false");
    els.searchInput.removeAttribute("aria-activedescendant");
    state.activeSuggestion = -1;
    els.searchSuggestions.querySelectorAll(".suggestion-item.is-active").forEach((item) => {
      item.classList.remove("is-active");
      item.setAttribute("aria-selected", "false");
    });
  }

  function setActiveSuggestion(index) {
    if (!state.suggestions.length) return;
    const bounded = Math.max(0, Math.min(index, state.suggestions.length - 1));
    state.activeSuggestion = bounded;
    els.searchSuggestions.querySelectorAll(".suggestion-item").forEach((item, itemIndex) => {
      const active = itemIndex === bounded;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", active ? "true" : "false");
    });
    const activeElement = $(`suggestion-${bounded}`);
    if (activeElement) {
      activeElement.scrollIntoView({ block: "nearest" });
      els.searchInput.setAttribute("aria-activedescendant", activeElement.id);
    }
  }

  function setupSearch() {
    els.searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      submitSearch(els.searchInput.value);
    });

    els.searchInput.addEventListener("focus", openSuggestions);
    els.searchInput.addEventListener("input", () => {
      updateClearButton();
      if (document.activeElement === els.searchInput) {
        scheduleBingSuggestions(els.searchInput.value);
        renderSuggestions(els.searchInput.value);
      }
    });

    els.searchInput.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (els.searchSuggestions.hidden) {
          openSuggestions();
        }
        setActiveSuggestion(state.activeSuggestion + 1);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveSuggestion(state.activeSuggestion - 1);
      } else if (event.key === "Escape") {
        closeSuggestions();
        els.searchInput.blur();
      } else if (event.key === "Enter" && state.activeSuggestion >= 0) {
        const entry = state.suggestions[state.activeSuggestion];
        if (entry) {
          event.preventDefault();
          submitSearch(entry.query);
        }
      }
    });

    document.addEventListener("pointerdown", (event) => {
      if (!event.target.closest(".search-section")) {
        closeSuggestions();
      }
    });

    els.clearButton.addEventListener("click", () => {
      els.searchInput.value = "";
      updateClearButton();
      els.searchInput.focus();
      scheduleBingSuggestions("");
      renderSuggestions("");
    });

    els.quickLinks.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-query]");
      if (button) {
        submitSearch(button.dataset.query);
      }
    });

    document.addEventListener("keydown", (event) => {
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || document.activeElement?.isContentEditable;
      if (event.key === "/" && !typing && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        els.searchInput.focus();
        els.searchInput.select();
      }
    });

    updateClearButton();
    setupMicrophone();
  }

  function setupMicrophone() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      els.micButton.title = "当前浏览器不支持语音搜索";
      els.micButton.addEventListener("click", () => {
        toast("当前浏览器不支持语音搜索，请使用键盘输入");
      });
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = "zh-CN";
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => {
      state.listening = true;
      els.micButton.classList.add("is-listening");
      els.micButton.setAttribute("aria-label", "正在聆听，点击停止");
      toast("请说出你想搜索的内容…", 5000);
    };

    recognition.onresult = (event) => {
      let transcript = "";
      let isFinal = false;
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        transcript += event.results[index][0].transcript;
        if (event.results[index].isFinal) isFinal = true;
      }
      if (transcript.trim()) {
        els.searchInput.value = transcript.trim();
        updateClearButton();
        if (isFinal) {
          toast("已识别语音，正在搜索…", 1500);
          window.setTimeout(() => submitSearch(transcript), 220);
        }
      }
    };

    recognition.onerror = (event) => {
      if (event.error === "not-allowed") {
        toast("麦克风权限未开启，无法使用语音搜索");
      } else if (event.error === "no-speech") {
        toast("没有听清，请再试一次");
      } else if (event.error !== "aborted") {
        toast("语音搜索暂时不可用，请使用键盘输入");
      }
    };

    recognition.onend = () => {
      state.listening = false;
      els.micButton.classList.remove("is-listening");
      els.micButton.setAttribute("aria-label", "语音搜索");
    };

    state.recognition = recognition;

    els.micButton.addEventListener("click", () => {
      if (state.listening) {
        recognition.stop();
        return;
      }
      try {
        recognition.start();
      } catch {
        toast("语音搜索启动失败，请稍后再试");
      }
    });
  }

  /* ------------------------------------------------------------
     Weather artwork
     ------------------------------------------------------------ */

  let weatherIconUid = 0;

  function getWeatherMeta(code) {
    return WEATHER_CODES[Number(code)] || { label: "天气变化中", kind: "cloudy" };
  }

  function iconDefinitions(uid) {
    return `<defs>
      <linearGradient id="sun-${uid}" x1="17" y1="10" x2="46" y2="53" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#FFE083"/>
        <stop offset="0.58" stop-color="#FFC24A"/>
        <stop offset="1" stop-color="#F19B24"/>
      </linearGradient>
      <linearGradient id="cloud-${uid}" x1="22" y1="23" x2="43" y2="48" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#FCFFFF"/>
        <stop offset="0.52" stop-color="#DCEBF7"/>
        <stop offset="1" stop-color="#ABCEE5"/>
      </linearGradient>
      <linearGradient id="moon-${uid}" x1="18" y1="12" x2="42" y2="46" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#FFF4C2"/>
        <stop offset="1" stop-color="#F4CE67"/>
      </linearGradient>
      <linearGradient id="drop-${uid}" x1="26" y1="45" x2="38" y2="57" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#68BEF1"/>
        <stop offset="1" stop-color="#2A8CD7"/>
      </linearGradient>
      <mask id="moon-mask-${uid}">
        <rect width="64" height="64" fill="#fff"/>
        <circle cx="47" cy="22" r="19" fill="#000"/>
      </mask>
    </defs>`;
  }

  function sunArt(uid) {
    return `<g class="sun-rays" stroke="url(#sun-${uid})" stroke-width="2.7" stroke-linecap="round">
        <path d="M32 4.7v6.4M32 52.9v6.4M4.7 32h6.4M52.9 32h6.4M12.7 12.7l4.5 4.5M46.8 46.8l4.5 4.5M51.3 12.7l-4.5 4.5M17.2 46.8l-4.5 4.5"/>
      </g>
      <circle class="sun-core" cx="32" cy="32" r="12.6" fill="url(#sun-${uid})"/>
      <ellipse cx="27.2" cy="26" rx="4.9" ry="3.1" fill="#FFFFFF" opacity="0.22" transform="rotate(-28 27.2 26)"/>`;
  }

  function moonArt(uid) {
    return `<g class="moon-core">
        <circle cx="32" cy="32" r="19" fill="url(#moon-${uid})" mask="url(#moon-mask-${uid})"/>
        <circle cx="14.5" cy="16.5" r="1.2" fill="#F6D47A" opacity="0.9"/>
        <circle cx="22" cy="9.5" r="0.85" fill="#F6D47A" opacity="0.65"/>
        <path d="M12 24.5h2.2M13.1 23.4v2.2" stroke="#F3D98A" stroke-width="1" stroke-linecap="round" opacity="0.8"/>
      </g>`;
  }

  function cloudArt(uid, transform = "", extraClass = "") {
    return `<g class="cloud-float ${extraClass}" transform="${transform}">
        <path d="M18.4 43.2h26.2a8.4 8.4 0 0 0 .9-16.8 13 13 0 0 0-24.8-1.4 7.8 7.8 0 0 0-2.3 18.2Z" fill="url(#cloud-${uid})" stroke="#78A6C7" stroke-width="1.35" stroke-linejoin="round"/>
        <path d="M22.8 36.7c4.3 1.1 13.2 1.2 19.4.1" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" opacity="0.66"/>
        <path d="M20.5 40.4c6.2 1.1 17.6 1 24-.2" fill="none" stroke="#A8C7DC" stroke-width="0.8" stroke-linecap="round" opacity="0.5"/>
      </g>`;
  }

  function rainArt(uid, amount = 3, drizzle = false) {
    const drops = drizzle
      ? `<path class="rain-drop" d="M25.2 47.2 24.3 51" stroke="url(#drop-${uid})" stroke-width="2.8" stroke-linecap="round"/>
         <path class="rain-drop" d="M37.4 47.2 36.5 51" stroke="url(#drop-${uid})" stroke-width="2.8" stroke-linecap="round"/>`
      : Array.from({ length: amount }, (_, index) => {
          const x = 23.5 + index * 8.5;
          return `<path class="rain-drop" d="M${x} 46.9 ${x - (index === 1 ? 0 : 1.3)} ${index === 1 ? 54.7 : 53.2}" stroke="url(#drop-${uid})" stroke-width="3.1" stroke-linecap="round"/>`;
        }).join("");

    return `<g>${drops}</g>`;
  }

  function snowArt() {
    return `<g class="snow-flurries" fill="none" stroke="#7FC2E9" stroke-width="1.4" stroke-linecap="round">
        <path d="M24 48v5.6M21.3 50.8h5.4M22 48.8l4 4M26 48.8l-4 4"/>
        <path d="M39 48v5.6M36.3 50.8h5.4M37 48.8l4 4M41 48.8l-4 4"/>
      </g>`;
  }

  function fogArt() {
    return `<g stroke="#9AB8CD" stroke-width="2.3" stroke-linecap="round" opacity="0.8">
        <path d="M15 47h27M22 52h26M18 57h18"/>
      </g>`;
  }

  function thunderBoltArt() {
    return `<path class="weather-bolt" d="M33.8 44.8 27.5 53h5.9l-2 7.2 9.6-11.1h-6l3.3-4.3Z" fill="#F7B63D" stroke="#E6A328" stroke-width="1" stroke-linejoin="round"/>`;
  }

  function buildWeatherIcon(code, isDay = true, extraClass = "") {
    const uid = ++weatherIconUid;
    const { kind } = getWeatherMeta(code);
    let body = "";

    if (kind === "clear") {
      body = isDay ? sunArt(uid) : moonArt(uid);
    } else if (kind === "partly") {
      const celestial = isDay
        ? `<g transform="translate(-8 -10) scale(.88)">${sunArt(uid)}</g>`
        : `<g transform="translate(-10 -8) scale(.84)">${moonArt(uid)}</g>`;
      body = `${celestial}${cloudArt(uid, "translate(8 7) scale(.86)")}`;
    } else if (kind === "cloudy") {
      body = `<g opacity=".52" transform="translate(8 -4) scale(.75)">${cloudArt(uid)}</g>
        ${cloudArt(uid, "translate(-1 3) scale(1.02)")}`;
    } else if (kind === "fog") {
      body = `${cloudArt(uid, "translate(0 -7) scale(.9)")}
        ${fogArt()}`;
    } else if (kind === "drizzle") {
      body = `${cloudArt(uid, "translate(0 -5) scale(.98)")}${rainArt(uid, 2, true)}`;
    } else if (kind === "rain") {
      body = `${cloudArt(uid, "translate(0 -5) scale(.99)")}${rainArt(uid, 3)}`;
    } else if (kind === "snow") {
      body = `${cloudArt(uid, "translate(0 -5) scale(.99)")}${snowArt()}`;
    } else if (kind === "thunder") {
      body = `${cloudArt(uid, "translate(0 -5) scale(.98)")}${thunderBoltArt()}`;
    } else {
      body = cloudArt(uid);
    }

    return `<svg class="wicon${extraClass ? ` ${extraClass}` : ""}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      ${iconDefinitions(uid)}
      ${body}
    </svg>`;
  }

  /* ------------------------------------------------------------
     Weather API and location
     ------------------------------------------------------------ */

  async function detectIpLocation() {
    const providers = [
      {
        url: "https://get.geojs.io/v1/ip/geo.json",
        parse(data) {
          return {
            lat: Number(data.latitude),
            lon: Number(data.longitude),
            city: data.city || data.region || "",
            region: data.region || "",
            country: data.country || "",
            source: "ip"
          };
        }
      },
      {
        url: "https://ipwho.is/",
        parse(data) {
          if (data.success === false) throw new Error("IP location unavailable");
          return {
            lat: Number(data.latitude),
            lon: Number(data.longitude),
            city: data.city || data.region || "",
            region: data.region || "",
            country: data.country || "",
            source: "ip"
          };
        }
      }
    ];

    for (const provider of providers) {
      try {
        const data = await fetchJson(provider.url, 5000);
        const location = provider.parse(data);
        if (Number.isFinite(location.lat) && Number.isFinite(location.lon)) {
          return location;
        }
      } catch {
        // Try the next IP provider.
      }
    }

    throw new Error("无法通过网络获取位置");
  }

  function hasChineseCharacters(value) {
    return /[\u3400-\u9fff]/.test(String(value || ""));
  }

  function roughDistanceSq(latA, lonA, latB, lonB) {
    const middleLatitude = ((latA + latB) / 2) * (Math.PI / 180);
    const deltaLon = (lonA - lonB) * Math.cos(middleLatitude);
    const deltaLat = latA - latB;
    return deltaLat * deltaLat + deltaLon * deltaLon;
  }

  async function localizeCityName(name, location) {
    const raw = String(name || "").trim();
    if (!raw || hasChineseCharacters(raw)) return raw;

    const lookupKey = raw
      .toLowerCase()
      .replace(/\s+/g, " ")
      .replace(/\s+city$/i, "")
      .trim();
    if (CITY_NAME_ZH[lookupKey]) return CITY_NAME_ZH[lookupKey];

    try {
      const params = new URLSearchParams({
        name: lookupKey,
        count: "5",
        language: "zh",
        format: "json"
      });
      const data = await fetchJson(
        `https://geocoding-api.open-meteo.com/v1/search?${params.toString()}`,
        4500
      );
      const candidates = (data?.results || [])
        .filter((item) => hasChineseCharacters(item.name))
        .map((item) => ({
          name: item.name,
          distance: roughDistanceSq(
            location.lat,
            location.lon,
            Number(item.latitude),
            Number(item.longitude)
          )
        }))
        .sort((a, b) => a.distance - b.distance);

      if (candidates.length && candidates[0].distance < 9) {
        return candidates[0].name;
      }
    } catch {
      // Keep the original name when localization is unavailable.
    }

    return raw;
  }

  async function resolveCityName(location) {
    if (location.source === "default") return location.city || DEFAULT_LOCATION.city;
    if (location.nameResolved && location.city) {
      return localizeCityName(location.city, location);
    }

    const providers = [
      async () => {
        const params = new URLSearchParams({
          lat: String(location.lat),
          lon: String(location.lon)
        });
        const data = await fetchJson(`https://photon.komoot.io/reverse?${params.toString()}`, 4500);
        const properties = data?.features?.[0]?.properties;
        return properties?.city || properties?.district || properties?.state || "";
      },
      async () => {
        const params = new URLSearchParams({
          latitude: String(location.lat),
          longitude: String(location.lon),
          localityLanguage: "zh"
        });
        const data = await fetchJson(
          `https://api.bigdatacloud.net/data/reverse-geocode-client?${params.toString()}`,
          4500
        );
        return data.city || data.locality || data.principalSubdivision || "";
      }
    ];

    for (const provider of providers) {
      try {
        const city = await provider();
        if (city) return localizeCityName(city, location);
      } catch {
        // Try the next reverse-geocoding provider.
      }
    }

    return localizeCityName(location.city || "当前位置", location);
  }

  function forecastUrl(location) {
    const params = new URLSearchParams({
      latitude: String(location.lat),
      longitude: String(location.lon),
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max",
      timezone: "auto",
      forecast_days: "5",
      temperature_unit: "celsius",
      wind_speed_unit: "kmh",
      precipitation_unit: "mm"
    });
    return `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  }

  async function fetchAirQuality(location) {
    const params = new URLSearchParams({
      latitude: String(location.lat),
      longitude: String(location.lon),
      current: "us_aqi,pm2_5",
      timezone: "auto"
    });
    const data = await fetchJson(`https://air-quality-api.open-meteo.com/v1/air-quality?${params.toString()}`, 8000);
    const aqi = Number(data?.current?.us_aqi);
    return Number.isFinite(aqi) ? aqi : null;
  }

  function getCachedLocation() {
    const cached = store.get(KEYS.location, null);
    if (!cached || !isFiniteNumber(cached.lat) || !isFiniteNumber(cached.lon)) return null;
    if (!cached.savedAt || Date.now() - cached.savedAt > 1000 * 60 * 60 * 24 * 7) return null;
    return cached;
  }

  function cacheLocation(location) {
    store.set(KEYS.location, {
      ...location,
      city: location.city,
      savedAt: Date.now()
    });
  }

  function getAqiMeta(aqi) {
    if (!isFiniteNumber(aqi)) return { label: "暂无", color: "#9aa9b7", text: "--" };
    if (aqi <= 50) return { label: "优", color: "#4fb57a" };
    if (aqi <= 100) return { label: "良", color: "#a6bc45" };
    if (aqi <= 150) return { label: "轻度污染", color: "#e4a33a" };
    if (aqi <= 200) return { label: "中度污染", color: "#dd7a43" };
    if (aqi <= 300) return { label: "重度污染", color: "#cf5a5a" };
    return { label: "严重污染", color: "#9850a0" };
  }

  function setLoading(isLoading) {
    state.loading = isLoading;
    els.weatherCard.classList.toggle("is-loading", isLoading);
    els.weatherCard.setAttribute("aria-busy", String(isLoading));
    els.refreshButton.classList.toggle("is-spinning", isLoading);
  }

  function setLocationLabel(location, { loading = false, sample = false } = {}) {
    const city = location?.city || "正在定位";
    els.cityName.textContent = loading && !hasChineseCharacters(city) ? "正在定位" : city;

    let badge = "本地天气";
    if (sample) badge = "示例天气";
    else if (loading) badge = "正在获取";
    else if (location?.source === "gps") badge = "精确定位";
    else if (location?.source === "default") badge = "默认位置";
    els.locationBadge.textContent = badge;

    if (loading) {
      els.weatherUpdated.textContent = "正在获取当地天气数据…";
    }
  }

  function showWeatherNote(message) {
    els.weatherNoteText.textContent = message;
    els.weatherNote.hidden = false;
  }

  function hideWeatherNote() {
    els.weatherNote.hidden = true;
    els.weatherNoteText.textContent = "";
  }

  async function loadWeather(location, { manual = false, preserve = true } = {}) {
    const requestId = ++state.requestId;
    const previousLocation = state.location;
    const sameLocation = previousLocation
      && Math.abs(previousLocation.lat - location.lat) < 0.01
      && Math.abs(previousLocation.lon - location.lon) < 0.01;

    if (!preserve || !sameLocation) {
      state.weather = null;
      state.aqi = null;
      state.isSample = false;
    }

    state.location = { ...location };
    setLocationLabel(location, { loading: true });
    setLoading(true);
    hideWeatherNote();

    const [forecastResult, aqiResult, cityResult] = await Promise.allSettled([
      fetchJson(forecastUrl(location), 10000),
      fetchAirQuality(location),
      resolveCityName(location)
    ]);

    if (requestId !== state.requestId) return false;

    if (forecastResult.status === "rejected") {
      setLoading(false);
      if (state.weather && !state.isSample) {
        setLocationLabel(state.location, { loading: false });
        els.weatherUpdated.textContent = "更新失败 · 显示上次数据";
        showWeatherNote("天气更新失败，当前显示上次获取的数据。");
        if (manual) toast("天气更新失败，请稍后再试");
      } else {
        renderSampleWeather(location, cityResult.status === "fulfilled" ? cityResult.value : location.city);
        if (manual) toast("暂时无法获取天气，请检查网络后重试");
      }
      return false;
    }

    const data = forecastResult.value;
    if (!data?.current || !data?.daily?.time?.length) {
      setLoading(false);
      if (state.weather && !state.isSample) {
        setLocationLabel(state.location, { loading: false });
        els.weatherUpdated.textContent = "更新失败 · 显示上次数据";
        showWeatherNote("天气数据不完整，当前显示上次获取的数据。");
      } else {
        renderSampleWeather(location, cityResult.status === "fulfilled" ? cityResult.value : location.city);
      }
      return false;
    }

    const city = cityResult.status === "fulfilled"
      ? cityResult.value
      : location.city || "当前位置";

    state.weather = data;
    state.aqi = aqiResult.status === "fulfilled" ? aqiResult.value : null;
    state.isSample = false;
    state.location = {
      ...location,
      city,
      nameResolved: true,
      savedAt: Date.now()
    };
    cacheLocation(state.location);

    renderWeather();
    setLoading(false);
    hideWeatherNote();
    if (manual) toast("本地天气已更新");
    return true;
  }

  async function initializeWeather() {
    const cached = getCachedLocation();
    if (cached) {
      state.location = cached;
      setLocationLabel(cached, { loading: true });
      await loadWeather(cached, { preserve: false });
      return;
    }

    try {
      const detected = await detectIpLocation();
      state.location = detected;
      setLocationLabel(detected, { loading: true });
      await loadWeather(detected, { preserve: false });
    } catch {
      state.location = { ...DEFAULT_LOCATION };
      setLocationLabel(state.location, { loading: true });
      await loadWeather(state.location, { preserve: false });
    }
  }

  /* ------------------------------------------------------------
     Weather rendering
     ------------------------------------------------------------ */

  function sampleWeather(location) {
    const now = new Date();
    const southern = location.lat < 0;
    const seasonalNorth = [4, 7, 12, 18, 23, 27, 30, 29, 25, 18, 11, 6];
    const month = now.getMonth();
    const base = seasonalNorth[southern ? (month + 6) % 12 : month];
    const isDay = now.getHours() >= 6 && now.getHours() < 18;
    const codes = [2, 1, 3, 61, 2];
    const currentTime = `${localDateKey(now)}T${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const daily = {
      time: Array.from({ length: 5 }, (_, index) => {
        const date = new Date(now);
        date.setDate(date.getDate() + index);
        return localDateKey(date);
      }),
      weather_code: codes,
      temperature_2m_max: [base + 5, base + 6, base + 4, base + 2, base + 5],
      temperature_2m_min: [base - 4, base - 3, base - 4, base - 5, base - 3],
      precipitation_probability_max: [10, 15, 25, 58, 20]
    };

    return {
      current: {
        time: currentTime,
        temperature_2m: base + 2,
        relative_humidity_2m: 58,
        apparent_temperature: base + 3,
        is_day: isDay ? 1 : 0,
        weather_code: 2,
        wind_speed_10m: 8.6
      },
      daily
    };
  }

  function renderSampleWeather(location, city) {
    const displayCity = city || location.city || DEFAULT_LOCATION.city;
    state.weather = sampleWeather(location);
    state.aqi = 42;
    state.isSample = true;
    state.location = { ...location, city: displayCity };
    renderWeather({ sample: true });
    showWeatherNote("暂时无法连接到天气服务，当前显示示例天气。");
  }

  function renderWeather({ sample = state.isSample } = {}) {
    if (!state.weather?.current || !state.location) return;

    const current = state.weather.current;
    const daily = state.weather.daily || {};
    const code = Number(current.weather_code);
    const isDay = Number(current.is_day) !== 0;
    const meta = getWeatherMeta(code);
    const city = state.location.city || "当前位置";
    const todayHigh = daily.temperature_2m_max?.[0];
    const todayLow = daily.temperature_2m_min?.[0];

    els.cityName.textContent = city;
    els.locationBadge.textContent = sample
      ? "示例天气"
      : state.location.source === "gps"
        ? "精确定位"
        : state.location.source === "default"
          ? "默认位置"
          : "本地天气";

    const updateTime = timeFromIso(current.time);
    els.weatherUpdated.textContent = sample
      ? "天气服务暂不可用 · 示例数据"
      : updateTime
        ? `更新于 ${updateTime}`
        : "刚刚更新";

    els.currentIcon.innerHTML = buildWeatherIcon(code, isDay);
    els.currentTemp.textContent = tempNumber(current.temperature_2m);
    els.currentCondition.textContent = meta.label;
    els.currentRange.textContent = `最高 ${isFiniteNumber(todayHigh) ? formatTemp(todayHigh) : "--°"} · 最低 ${isFiniteNumber(todayLow) ? formatTemp(todayLow) : "--°"}`;
    els.feelsLike.textContent = isFiniteNumber(current.apparent_temperature)
      ? `体感 ${formatTemp(current.apparent_temperature)}`
      : "体感 --°";

    els.humidity.textContent = isFiniteNumber(current.relative_humidity_2m)
      ? `${Math.round(current.relative_humidity_2m)}%`
      : "--%";
    els.windSpeed.textContent = isFiniteNumber(current.wind_speed_10m)
      ? `${Math.round(current.wind_speed_10m)} km/h`
      : "-- km/h";

    const aqi = state.aqi;
    const aqiMeta = getAqiMeta(aqi);
    els.aqiValue.textContent = isFiniteNumber(aqi) ? `${aqi} ${aqiMeta.label}` : "--";
    els.aqiDot.style.background = aqiMeta.color;

    const rain = daily.precipitation_probability_max?.[0];
    els.rainChance.textContent = isFiniteNumber(rain) ? `${Math.round(rain)}%` : "--%";

    renderForecast(daily);

    const label = `${formatTemp(current.temperature_2m)} ${meta.label}`;
    document.title = `${shortCity(city)} ${label} · Bing`;
  }

  function renderForecast(daily) {
    if (!daily?.time?.length) return;
    const fragment = document.createDocumentFragment();
    const todayKey = localDateKey();

    daily.time.slice(0, 5).forEach((dateKey, index) => {
      const dayDate = dateFromKey(dateKey);
      const code = Number(daily.weather_code?.[index]);
      const meta = getWeatherMeta(code);
      const high = daily.temperature_2m_max?.[index];
      const low = daily.temperature_2m_min?.[index];
      const rain = daily.precipitation_probability_max?.[index];
      const dayName = index === 0
        ? "今天"
        : index === 1
          ? "明天"
          : WEEKDAYS_SHORT[dayDate.getDay()];
      const displayDate = `${pad(dayDate.getMonth() + 1)}/${pad(dayDate.getDate())}`;

      const card = document.createElement("div");
      card.className = `day-card${dateKey === todayKey ? " is-today" : ""}`;
      card.title = `${meta.label} · 最高 ${isFiniteNumber(high) ? formatTemp(high) : "--"} / 最低 ${isFiniteNumber(low) ? formatTemp(low) : "--"}`;

      const name = document.createElement("span");
      name.className = "day-card__name";
      name.textContent = dayName;

      const date = document.createElement("span");
      date.className = "day-card__date";
      date.textContent = displayDate;

      const icon = document.createElement("span");
      icon.className = "day-card__icon";
      icon.setAttribute("aria-hidden", "true");
      icon.innerHTML = buildWeatherIcon(code, true);

      const temps = document.createElement("span");
      temps.className = "day-card__temps";
      const highEl = document.createElement("strong");
      highEl.textContent = isFiniteNumber(high) ? formatTemp(high) : "--°";
      const lowEl = document.createElement("span");
      lowEl.textContent = isFiniteNumber(low) ? formatTemp(low) : "--°";
      temps.append(highEl, lowEl);

      const rainEl = document.createElement("span");
      rainEl.className = "day-card__rain";
      rainEl.textContent = isFiniteNumber(rain) ? `降水 ${Math.round(rain)}%` : "\u00a0";

      card.append(name, date, icon, temps, rainEl);
      fragment.appendChild(card);
    });

    els.forecastList.replaceChildren(fragment);
  }

  function setUnit(unit) {
    state.unit = unit === "f" ? "f" : "c";
    store.set(KEYS.unit, state.unit);
    els.unitButtons.forEach((button) => {
      const active = button.dataset.unit === state.unit;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    if (state.weather) {
      renderWeather();
    }
  }

  function setupWeatherControls() {
    els.unitButtons.forEach((button) => {
      button.addEventListener("click", () => setUnit(button.dataset.unit));
    });

    els.refreshButton.addEventListener("click", async () => {
      if (state.loading) return;
      if (!state.location) return;
      await loadWeather(state.location, { manual: true });
    });

    els.weatherRetry.addEventListener("click", async () => {
      if (state.loading) return;
      if (!state.location) {
        await initializeWeather();
        return;
      }
      await loadWeather(state.location, { manual: true, preserve: false });
    });

    els.locateButton.addEventListener("click", () => {
      if (!navigator.geolocation) {
        toast("当前浏览器不支持定位，继续使用网络位置");
        return;
      }
      if (state.loading) return;

      els.locateButton.classList.add("is-locating");
      els.locateButton.disabled = true;
      els.locationBadge.textContent = "定位中";
      toast("正在获取你的精确位置…", 4000);

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const preciseLocation = {
            lat: position.coords.latitude,
            lon: position.coords.longitude,
            city: "当前位置",
            source: "gps"
          };
          const succeeded = await loadWeather(preciseLocation, { preserve: false });
          els.locateButton.classList.remove("is-locating");
          els.locateButton.disabled = false;
          if (succeeded) toast("已使用精确定位更新天气");
          else toast("已定位，但天气暂时无法获取");
        },
        (error) => {
          els.locateButton.classList.remove("is-locating");
          els.locateButton.disabled = false;
          if (state.location) setLocationLabel(state.location, { loading: false });
          if (error.code === error.PERMISSION_DENIED) {
            toast("定位权限未开启，继续使用网络定位");
          } else if (error.code === error.TIMEOUT) {
            toast("定位超时，请稍后再试");
          } else {
            toast("暂时无法获取精确位置，继续使用网络定位");
          }
        },
        {
          enableHighAccuracy: false,
          timeout: 12000,
          maximumAge: 300000
        }
      );
    });

    window.addEventListener("online", () => {
      if (state.isSample && state.location) {
        loadWeather(state.location, { preserve: false, manual: false });
      }
    });

    window.setInterval(() => {
      if (!document.hidden && state.location && !state.loading && !state.isSample) {
        loadWeather(state.location, { preserve: true });
      }
    }, 15 * 60 * 1000);
  }

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */

  function init() {
    updateDateAndGreeting();
    window.setInterval(updateDateAndGreeting, 60 * 1000);

    const savedUnit = store.get(KEYS.unit, "c");
    state.unit = savedUnit === "f" ? "f" : "c";
    els.unitButtons.forEach((button) => {
      const active = button.dataset.unit === state.unit;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    setupWallpapers();
    setupSearch();
    setupWeatherControls();
    initializeWeather();
  }

  init();
})();
