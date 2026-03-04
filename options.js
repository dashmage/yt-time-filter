(() => {
  const DEFAULT_MAX_MINUTES = 30;
  const MAX_MINUTES_LIMIT = 240;
  const storage =
    typeof browser !== "undefined" ? browser.storage : chrome.storage;

  const form = document.getElementById("options-form");
  const input = document.getElementById("maxMinutes");
  const status = document.getElementById("status");
  let statusTimer = null;

  const clampMinutes = (value) =>
    Math.min(Math.max(value, 1), MAX_MINUTES_LIMIT);

  const showStatus = (message) => {
    status.textContent = message;
    status.classList.add("visible");
    if (statusTimer) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
      status.classList.remove("visible");
    }, 2000);
  };

  const loadSettings = async () => {
    try {
      const result = await storage.local.get("maxMinutes");
      const value = Number(result.maxMinutes);
      input.value = Number.isFinite(value)
        ? clampMinutes(value)
        : DEFAULT_MAX_MINUTES;
    } catch (error) {
      input.value = DEFAULT_MAX_MINUTES;
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const rawValue = Number.parseInt(input.value, 10);
    const value = Number.isFinite(rawValue)
      ? clampMinutes(rawValue)
      : DEFAULT_MAX_MINUTES;
    input.value = value;
    await storage.local.set({ maxMinutes: value });
    showStatus("Saved.");
  };

  form.addEventListener("submit", handleSubmit);
  loadSettings();
})();
