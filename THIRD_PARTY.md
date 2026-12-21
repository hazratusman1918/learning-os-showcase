# Third-party assets and attribution

## Offline plotting and relational exercises

Matplotlib 3.8.4 and its matching Pyodide dependencies (contourpy, cycler, fonttools, kiwisolver, packaging, Pillow, pyparsing, matplotlib-pyodide), plus the SQLite Python module, are bundled from the Pyodide 0.27.7 distribution. Existing NumPy/dateutil/pytz/six packages are reused. `docs/PLOTTING-BUNDLE.json` records versions, package sizes, upstream filenames and SHA-256 hashes checked against the original Pyodide lockfile. Package legal notices are retained in the wheels and extracted under `public/vendor/pyodide/licenses/plotting/`. Matplotlib uses the PSF-based Matplotlib license; dependencies retain their respective upstream licenses. No runtime CDN request is needed.

The 72-row visual-investigation CSV is original deterministic synthetic delivery data, not real operational evidence. Its generator and assumptions are in scripts/visual-lessons.mjs. No external dataset or course text was copied.

Pyodide **0.27.7**, downloaded from the npm pyodide package and bundled without runtime CDN calls. Project: https://pyodide.org/ and https://github.com/pyodide/pyodide. Pyodide project code is MPL-2.0; bundled components have their own licenses, including Python's PSF license. See the distributed license notices in `public/vendor/pyodide/`.

NumPy **2.0.2**, wheel `numpy-2.0.2-cp312-cp312-pyodide_2024_0_wasm32.whl`, from the matching Pyodide 0.27.7 distribution. SHA-256: `ebb61241d962b98b21597d7ce43b67668a6d5bab3acec4fbe958657320d7cd08`, checked against pyodide-lock.json during assembly. NumPy uses BSD-3-Clause with notices for bundled components in its wheel. Source: https://numpy.org/ and https://github.com/numpy/numpy.

The application UI uses system fonts; Matplotlib figures use its locally bundled fonts and notices. No remote fonts, stock imagery, copied courses or external datasets. The sensor CSV and educational explanations were authored for this project. Optional source URLs in documentation are references, never necessary runtime requests.

## CodeMirror 6 editor

The editor is locally bundled from pinned CodeMirror, Lezer and supporting MIT-licensed packages. Exact versions are recorded in package-lock.json. All bundled package notices are preserved in public/vendor/editor/LICENSES.txt, with checksums in that directory’s manifest.json. esbuild is a build-time tool and is not loaded by the application. Upstream: https://codemirror.net/ and https://code.haverbeke.berlin/codemirror/dev .

## Supervised investigation runtime

The local Pyodide lockfile-pinned scikit-learn 1.6.1, SciPy 1.14.1, OpenBLAS 0.3.26, joblib 1.4.0 and threadpoolctl 3.5.0 are bundled for the two supervised-model prototypes. Exact source URLs, versions, SHA-256 values and sizes are in docs/SUPERVISED-BUNDLE.json. Upstream wheel notices, including SciPy third-party notices, are preserved under public/vendor/pyodide/licenses/supervised. Existing NumPy is reused. Packages load only for sklearn programs; no runtime CDN request is required.

## Three.js core library

`public/visual-lab/three/three.core.min.js` is bundled locally for 3D projection utilities in the visual lab workspace. Three.js is distributed under the MIT License; its copyright and permission notice are preserved in `public/visual-lab/three/LICENSE`.

## Swat Quest typography and visual assets

- **DM Sans and DM Mono** (`public/quest/dm4.ttf`, `public/quest/dm7.ttf`, `public/quest/mono.ttf`) are bundled locally under the SIL Open Font License 1.1. Full license texts are preserved in `public/quest/DM-Sans-OFL.txt` and `public/quest/DM-Mono-OFL.txt`. Display headings and branding use **DM Sans Bold** (`dm7.ttf`, SIL OFL 1.1).
- **Hero artwork** (`public/quest/valley.png`, `public/quest/study.png`) consists of C2PA-signed AI-generated PNG illustrations created via ChatGPT / OpenAI `gpt-image` (OpenAI Media Service API) on 19 December 2026 for this project. No third-party stock photography or copyrighted illustrations are included.
- **Pixel landscape SVGs and sprites** (`public/quest/*.svg`) are original local vector assets authored for Swat Quest navigation and learning path cards.
- **Excluded display font (`swat.woff`)**: Binary inspection of the original Swat Quest `swat.woff` ("Swat Pixel Regular", 2,216 bytes, 65 glyphs, `created=2026-12-19T21:28:51Z`, `achVendID='????'`, `fsType=0x4`) found no embedded copyright, author, or redistribution license and no accompanying license file. To avoid redistributing an asset without documented license rights, `swat.woff` is **excluded from the release** (listed in `.gitignore` and removed from `server.mjs`, HTML preloads, and CSS) and replaced with the bundled **DM Sans Bold** (`dm7.ttf`, SIL OFL 1.1). The local file remains untouched on disk.


