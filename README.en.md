# Xgif

[中文](README.md) · [Latest release](https://github.com/Hedlich/Xgif/releases/latest) · [Privacy](PRIVACY.md)

Save X animations as looping GIFs or direct MP4s. Encoding runs in your browser.

UI demo recorded with a local mock post and an original test clip

[![Xgif demo](docs/demo.gif)](docs/demo.gif)

[Popup](docs/popup.png) · [Settings](docs/settings.png)

1. Extract the release ZIP. Enable Developer mode at `chrome://extensions/` or `edge://extensions/` and load the folder containing manifest.json. Refresh X after installation or updates.
2. Hover over loaded media for a quick GIF or highest detected MP4 download. Use the toolbar popup to preview available variants, change settings or select up to 50 items. Keep the queue tab open until it finishes.
3. Choose a GIF long edge of 320–960 px, 8–24 target fps and 64–256 colors. Large conversions reduce the frame rate. Use MP4 for sources over 150 MB or 60 seconds.
4. Filenames use available author, date and media ID. The optional local history remembers up to 50 distinct names and warns about repeats. Disable hover or history under Export settings.

Only loaded tweet_video, ext_tw_video and amplify_video direct files are supported. Recent candidates may include previously viewed posts. Play the post and refresh the list if needed. HLS-only, protected and live streams are unsupported. Save only authorized content. This project is independent of X.

Run `node tests/media.cjs` and `node tests/queue.mjs` from the repository root. No build required.

[MIT](LICENSE.md) · [gifenc license](gifenc-LICENSE.txt). Third-party trademarks belong to their respective owners.
