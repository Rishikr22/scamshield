# ScamShield

[Check a link online](https://scamshield-check.rationalazure64.chatgpt.site) · [Download the Chrome extension](https://scamshield-check.rationalazure64.chatgpt.site/ScamShield.zip)

ScamShield checks a pasted web address or a QR image in your browser without visiting the destination. The Chrome extension also checks the current tab and offers optional toolbar warnings.

![Example URL warning](docs/store/listing.png)

## Install on desktop Chrome

1. Extract the extension ZIP or clone this repository.
2. Open `chrome://extensions` and turn on **Developer mode**.
3. Choose **Load unpacked**. Select the extracted folder containing `manifest.json`, or select `extension/` in this repository.
4. Pin ScamShield. Enable toolbar warnings only if you want automatic checks on navigation.

This is a manual installation outside the Chrome Web Store. Review the files before loading. To update, replace the files in the same folder and click **Reload** on the extensions page.

## How to read a result

Try pasting `http://paypal.verify-prize.example` into the checker. It scores 90 points for HTTP, a misleading brand reference and reward language. Toolbar warnings show one exclamation mark at 25–59 and two at 60–100.

Scores are rule-based warning points. They cannot establish whether a site is safe. The checker does not follow redirects, inspect website content, verify merchants or query live threat databases. False positives and missed threats are possible.

## Project layout

| Path | Contents |
| --- | --- |
| [extension](extension/) | Chrome Manifest V3 extension, icons and shared URL rules |
| [website](website/) | Web interface source |
| [scripts](scripts/) | Build script that copies shared assets and creates the ZIP |
| [tests](tests/) | URL tests and a sample QR code |
| [docs](docs/) | Privacy policy and store materials |

## Build and test

Run from the repository root with Python 3.9+ and Node.js 20+.

```sh
node --test tests/check.test.js
python3 scripts/build.py
python3 -m http.server 8000 --directory build/site
```

Visit http://localhost:8000 and try the sample image in `tests/sample.png`. Expect the host example.org. The generated website and extension ZIP are in `build/site/`. Edit the shared scanner in `extension/check.js` and rebuild after changes.

## Privacy and dependencies

Link and image checks run locally. Chrome grants access to the active page when you invoke the extension. Optional toolbar warnings require tab URL access. [Privacy policy](docs/privacy.html).

QR decoding uses [jsQR 1.4.0](https://github.com/cozmo/jsQR) under the [Apache 2.0 license](extension/vendor/LICENSE-jsQR.txt).
