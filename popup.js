(() => {
  const DEFAULT_MAX_MINUTES = 0;
  const MAX_MINUTES_LIMIT = 240;
  const storage =
    typeof browser !== "undefined" ? browser.storage : chrome.storage;

  const form = document.getElementById("popup-form");
  const select = document.getElementById("maxMinutes");
  const status = document.getElementById("status");
  let statusTimer = null;

  const clampMinutes = (value) =>
    Math.min(Math.max(value, 0), MAX_MINUTES_LIMIT);

  const showStatus = (message) => {
    status.textContent = message;
    status.classList.add("visible");
    if (statusTimer) window.clearTimeout(statusTimer);
    statusTimer = window.setTimeout(() => {
      status.classList.remove("visible");
    }, 1600);
  };

  const ensureOption = (value) => {
    const option = [...select.options].find(
      (candidate) => Number(candidate.value) === value
    );
    if (option) return;
    const newOption = document.createElement("option");
    newOption.value = String(value);
    newOption.textContent = value === 0 ? "None" : String(value);
    select.appendChild(newOption);
  };

  const loadSettings = async () => {
    try {
      const result = await storage.local.get("maxMinutes");
      const value = Number(result.maxMinutes);
      const clamped = Number.isFinite(value)
        ? clampMinutes(value)
        : DEFAULT_MAX_MINUTES;
      ensureOption(clamped);
      select.value = String(clamped);
    } catch (error) {
      select.value = String(DEFAULT_MAX_MINUTES);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const rawValue = Number.parseInt(select.value, 10);
    const value = Number.isFinite(rawValue)
      ? clampMinutes(rawValue)
      : DEFAULT_MAX_MINUTES;
    ensureOption(value);
    select.value = String(value);
    await storage.local.set({ maxMinutes: value });
    showStatus("Saved.");
  };

  form.addEventListener("submit", handleSubmit);
  loadSettings();
})();
