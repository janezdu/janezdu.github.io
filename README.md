
# Jane Du Personal Site (Static GitHub Pages)

This repository was generated with the help of GPT-5.3-Codex and Claude Code, March 14, 2026.

## Site Structure

- `index.html`: The whole site, one scrolling page with About, Research, Publications, Experience, and Teaching blocks; the navbar jumps to each one
- `publications.html`, `teaching.html`, `talks.html`, `files.html`: Redirects to `index.html` so old links keep working
- `data/*.json`: Editable content sources
- `assets/css/styles.css`: Site styles
- `assets/js/site.js`: Data loading and rendering logic
- `files/`: PDFs and downloadable documents

## Edit Content

Most updates happen in `data/<x>.json`:

- Update name, email, biography, job-market line (`jobMarket`), CV link (`cvUrl`), and social links (`social`) in `profile`; remove `jobMarket` to hide that line
- Add or edit publications in `publications`
- Add or edit research projects in `projects` (`title`, `date`, `highlights`, optional `link`/`linkLabel`)
- Add or edit internships in `internships` (shown under Experience) (`company`, `role`, `location`, `date`, `highlights`, optional `link`/`linkLabel`)
- Add or edit teaching items in `teaching`

Publications are split into a Machine Learning group and an Other group (set `"category": "other"` for non-ML papers), each shown newest first by `date`. `talks.json` and `files.json` are not currently shown on the site.

Publication links support local and external hosting:

- `paperUrl`: primary link (local like `files/paper.pdf` or external URL)
- `localPaperUrl`: optional explicit local file link (preferred when set)
- `externalUrl`: optional conference/journal URL shown as an additional link

Use relative paths like `files/cv.pdf` for downloadable documents.

## Local Preview

From the repository root:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Deploy on GitHub Pages

Use branch-based static hosting:

1. Go to GitHub repository `Settings` -> `Pages`.
2. Under `Build and deployment`, select `Deploy from a branch`.
3. Choose your main branch and `/ (root)` folder.
4. Save.

*Note:* to build correctly, ensure that `.nojekyll` is found in the root directory.

GitHub Pages will publish the root static files directly.
