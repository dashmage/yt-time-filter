# Firefox YouTube Subscriptions Time Filter

## Goal
Create a Firefox extension that hides subscription videos longer than a user-configurable time limit.

## Architecture

### Extension components
- `manifest.json`: MV3 manifest with content script, options UI, and storage permissions.
- `content-script.js`: Runs on `https://www.youtube.com/feed/subscriptions*`, parses durations, hides items, and watches for new items.
- `options.html` + `options.js`: Simple UI to set the max duration in minutes and persist to storage.
- `style.css` (optional): Small styles for the options page.

### Data flow
1. Options UI saves `maxMinutes` to `browser.storage.local`.
2. Content script reads `maxMinutes` on load and on storage change events.
3. Content script scans visible subscription items, parses duration badges, and hides items longer than the limit.
4. MutationObserver handles dynamic loading and re-applies filtering on new nodes.

## Key technical choices
- **Selectors**: Target subscription items such as `ytd-grid-video-renderer`, `ytd-video-renderer`, and `ytd-rich-item-renderer` depending on YouTube layout variations.
- **Duration parsing**: Convert `hh:mm:ss` and `mm:ss` to seconds and return `null` when no duration badge is present.
- **Hiding strategy**: Apply `display: none` or a CSS class to hide filtered items without breaking layout.
- **Resilience**: Debounce re-filtering to avoid excessive DOM work during scroll.
- Optimize to be used for the YouTube subscriptions page.

## Implementation steps

1. **Scaffold extension files**
   - Create `manifest.json` with MV3, content script for the subscriptions URL, and `storage` permission.
   - Create `content-script.js` and `options.html`/`options.js`.

2. **Implement options UI**
   - Simple form with a number input for minutes (min 1, max 240 or similar).
   - Save to `browser.storage.local`.
   - Load current value on page open and reflect in the UI.

3. **Implement duration parsing**
   - Extract duration text from badge nodes (usually within `ytd-thumbnail-overlay-time-status-renderer`).
   - Normalize whitespace and parse `mm:ss` or `hh:mm:ss`.
   - Return `null` when no parseable duration is present.

4. **Filter subscription items**
   - Find items under the main list container.
   - For each item, locate the duration badge text.
   - Compare to the max and hide if over the limit.
   - Reapply filtering when the max duration changes.

5. **Handle dynamic loading**
   - Attach a MutationObserver to the subscriptions feed container.
   - On new nodes, re-run the filter for only affected nodes (or batch with a debounce).

6. **Manual test loop**
   - Load the extension in `about:debugging`.
   - Validate the options UI saves and loads.
   - Confirm that videos longer than the limit are hidden.
   - Scroll to trigger dynamic loading and ensure filtering persists.
