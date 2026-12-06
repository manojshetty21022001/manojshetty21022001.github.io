# Personal portfolio

A static React and TypeScript portfolio with an SVG workbench, responsive Bento Grid, and two color themes. The initial configuration contains demonstration graphics and empty personal fields.

## Local development

Use Node.js 24 and npm. From the project directory, run:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite, usually `http://localhost:5173/`. Run the production checks with:

```sh
npm run lint
npm run typecheck
npm run build
npm run preview
```

The build writes static assets to `dist/`. Preview serves that directory locally.

The floating navigation, spotlight, and animated SVG connections use local implementations inspired by [Aceternity UI](https://ui.aceternity.com/components/floating-navbar), [React Bits](https://reactbits.dev/components/spotlight-card), and [Magic UI](https://magicui.design/docs/components/animated-beam). The site uses Motion for React for workbench entrances and Lucide for icons.

## Project structure

| Path | Purpose |
| --- | --- |
| `src/data/portfolio.ts` | Personal information, links, skills, qualifications, and project records |
| `src/main.tsx` | Navigation, sections, project details, command palette, and theme |
| `src/Illustrations.tsx` | Hero SVG and workflow illustration |
| `src/Visuals.tsx` | Lazy-loaded workbench, including the terminal and accessible sample chart |
| `src/styles.css` | Tailwind entry point, theme tokens, responsive layout, and animation |
| `public/` | Favicon and optional résumé file |
| `vite.config.ts` | Base URL, canonical metadata, sitemap, robots, and Person structured data |
| `.github/workflows/deploy.yml` | Build checks and GitHub Pages deployment |

## Update personal information

Edit `src/data/portfolio.ts`. Set your name, designation, introduction, background, objectives, interests, expertise, and optional location. Add the email address and full HTTPS profile URLs. Enable availability only when you want to advertise it. Add skill entries with a matching category, an array of topics, and a short description. Empty profile links stay hidden. Person structured data appears after you set a name.

For a project, add an entry to `projects` with a title, description, supported category, technologies, problem, solution, features, architecture nodes in order, and status. Add full HTTPS repository and demo URLs if available. The project filter and detail dialog use the same entry.

For education, fill in institution, qualification, and duration. For each certification, supply its name, issuer, completion date, and public credential verification URL. Incomplete entries are hidden.

Place your résumé PDF in `public/` and set `resume` to the path relative to that directory, such as `resume.pdf`. The download links use the deployment base path automatically.

## Change colors and fonts

Edit the dark tokens under `:root` and the light tokens under `:root[data-theme='light']` in `src/styles.css`. Geist and Space Grotesk are served locally. To change the typography, update the imports in `src/main.tsx` and the font families in CSS.

## GitHub Pages

1. Create your GitHub repository and push this project with its lockfile and workflow to `main`.
2. Open the repository’s **Settings → Pages** and choose **GitHub Actions** as the source.
3. If the first push occurred before Pages was enabled, open **Actions → Deploy portfolio → Run workflow**. Future pushes to `main` deploy automatically.
4. Open the Pages URL shown in the deploy job. The workflow uses GitHub’s configured origin and base path. A repository named `USERNAME.github.io` uses the root URL. Other repositories normally use `https://USERNAME.github.io/REPOSITORY/`.

For a manual repository-path build in PowerShell:

```powershell
$env:BASE_PATH = '/REPOSITORY/'
$env:SITE_URL = 'https://USERNAME.github.io/REPOSITORY/'
npm run build
npm run preview
```

Use `BASE_PATH=/` for a root build. Give `SITE_URL` a trailing slash so the sitemap link resolves correctly. Project Pages can serve a repository-scoped `robots.txt`, but crawlers look for the effective robots policy at the origin root.

## Troubleshooting

- **Missing assets on Pages** — Check that the Pages source is GitHub Actions and confirm the deployed URL matches the workflow’s configured base path.
- **Missing résumé button** — Set `resume` in the configuration and check that the filename in `public/` matches exactly, including case.
- **Missing credentials** — Each certification needs all four fields before it appears.
- **Clipboard unavailable** — Use HTTPS or localhost. You can also select the displayed email address and copy it.
- **Dependencies fail to install** — Check that npm can reach its registry and that the active Node version matches the workflow.
