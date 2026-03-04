(() => {
  const DEFAULT_MAX_MINUTES = 0;
  const MAX_MINUTES_LIMIT = 240;
  const ITEM_SELECTORS = [
    "ytd-grid-video-renderer",
    "ytd-video-renderer",
    "ytd-rich-item-renderer",
    "ytd-rich-grid-media"
  ];
  const HIDDEN_CLASS = "yt-time-filter-hidden";

  const storage =
    typeof browser !== "undefined" ? browser.storage : chrome.storage;

  let maxMinutes = DEFAULT_MAX_MINUTES;
  let debounceTimer = null;

  const addStyle = () => {
    if (document.getElementById("yt-time-filter-style")) return;
    const style = document.createElement("style");
    style.id = "yt-time-filter-style";
    style.textContent = `.${HIDDEN_CLASS} { display: none !important; }`;
    document.head.appendChild(style);
  };

  const normalizeBadgeText = (text) =>
    text.replace(/\s+/g, " ").trim().toUpperCase();

  const parseDurationToSeconds = (rawText) => {
    if (!rawText) return null;
    const text = normalizeBadgeText(rawText);
    const parts = text.split(":").map((part) => part.trim());
    if (parts.length < 2 || parts.length > 3) return null;
    if (parts.some((part) => !/^\d+$/.test(part))) return null;

    let seconds = 0;
    for (const part of parts) {
      seconds = seconds * 60 + Number(part);
    }
    return Number.isFinite(seconds) ? seconds : null;
  };

  const findDurationText = (item) => {
    const badge = item.querySelector(
      "ytd-thumbnail-overlay-time-status-renderer #text"
    );
    if (badge && badge.textContent) return badge.textContent;

    const overlayBadge = item.querySelector(
      "yt-thumbnail-bottom-overlay-view-model .yt-badge-shape__text"
    );
    if (overlayBadge && overlayBadge.textContent) return overlayBadge.textContent;

    const fallback = item.querySelector(
      "ytd-thumbnail-overlay-time-status-renderer"
    );
    return fallback ? fallback.textContent : "";
  };

  const shouldHideItem = (item) => {
    if (maxMinutes <= 0) return false;
    const durationText = findDurationText(item);
    const seconds = parseDurationToSeconds(durationText);
    if (seconds === null) return false;
    return seconds > maxMinutes * 60;
  };

  const setItemHidden = (item, hidden) => {
    const container =
      item.closest(
        "ytd-rich-item-renderer, ytd-rich-grid-media, ytd-grid-video-renderer, ytd-video-renderer"
      ) || item;
    if (hidden) {
      container.classList.add(HIDDEN_CLASS);
    } else {
      container.classList.remove(HIDDEN_CLASS);
    }
  };

  const filterItems = () => {
    addStyle();
    const items = document.querySelectorAll(ITEM_SELECTORS.join(","));
    items.forEach((item) => {
      setItemHidden(item, shouldHideItem(item));
    });
  };

  const scheduleFilter = () => {
    if (debounceTimer) window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(() => {
      debounceTimer = null;
      filterItems();
    }, 200);
  };

  const clampMaxMinutes = (value) => {
    if (!Number.isFinite(value)) return DEFAULT_MAX_MINUTES;
    return Math.min(Math.max(value, 0), MAX_MINUTES_LIMIT);
  };

  const loadSettings = async () => {
    try {
      const result = await storage.local.get("maxMinutes");
      maxMinutes = clampMaxMinutes(Number(result.maxMinutes));
    } catch (error) {
      maxMinutes = DEFAULT_MAX_MINUTES;
    }
  };

  const handleStorageChange = (changes) => {
    if (!changes.maxMinutes) return;
    maxMinutes = clampMaxMinutes(Number(changes.maxMinutes.newValue));
    scheduleFilter();
  };

  const observeFeed = () => {
    const container =
      document.querySelector("ytd-section-list-renderer #contents") ||
      document.querySelector("ytd-rich-grid-renderer #contents") ||
      document.querySelector('ytd-browse[page-subtype="subscriptions"]') ||
      document.body;

    if (!container) return;
    const observer = new MutationObserver(() => {
      scheduleFilter();
    });
    observer.observe(container, { childList: true, subtree: true });
  };

  const init = async () => {
    await loadSettings();
    filterItems();
    observeFeed();
    if (storage.onChanged && storage.onChanged.addListener) {
      storage.onChanged.addListener(handleStorageChange);
    }
  };

  init();
})();
