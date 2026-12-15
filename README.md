# Rizka Dwi Sakha, portfolio

Personal website of Rizka Dwi Sakha, network engineer in Jakarta. Plain HTML, CSS and JavaScript: no build step. Three.js is included in `js/`.

## Publish with GitHub Pages

1. Create a repository. Name it `<username>.github.io` to get that exact address.
2. Upload everything in this folder, with `index.html` at the top level of the repository.
3. Open **Settings > Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save.

## Run locally

Open `index.html` in a browser, or run `python3 -m http.server` and visit http://localhost:8000.

## Where to edit

After changing CSS or JavaScript, raise `?v=8` in `index.html` so visitors get the new file.

| What | Where |
| --- | --- |
| Text, jobs, projects, certificates, contact | `index.html` |
| Colours for dark and light mode | top of `css/style.css` |
| Lab, skills, telemetry | `js/main.js` |
| 3D map | `js/map.js` |
| Photos and 3D icons (`3d-*.webp`) | `img/` |
| CV | `cv/` |

Map data: Natural Earth. 3D: Three.js (MIT). Fonts: Geist and Geist Mono (SIL Open Font License).
