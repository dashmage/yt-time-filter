# YouTube Subscriptions Time Filter

Firefox extension to hide YouTube subscription videos that exceed a configurable duration.

NOTE: This extension is fully vibe-coded to scratch a personal itch without having to spend too much time.

## What it does
- Runs on `https://www.youtube.com/feed/subscriptions*`.
- Reads a max duration (minutes) from extension options.
- Hides items whose duration badge exceeds the limit.
- Re-applies filtering as new items load.

## Files
- `manifest.json`: MV3 manifest and extension metadata.
- `content-script.js`: Parses durations and hides items.
- `options.html`, `options.js`, `style.css`: Options UI.
- `popup.html`, `popup.js`, `popup.css`: Toolbar popup UI.

## Load in Firefox (temporary)
1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...**.
3. Select `manifest.json` from this folder.
4. Open YouTube subscriptions and adjust settings in the extension options.

## Usage
- Click the extension icon to open the quick settings popup.
- You can also open the full options page from the extensions list.

## Options
- Max duration (minutes): values from 0 to 240.
- None (0 minutes) disables filtering and shows everything.

## Notes
- Default preset is None.
- Filtering only applies to the subscriptions feed.
