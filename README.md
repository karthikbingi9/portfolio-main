# Bingi Karthik · DevOps and cloud portfolio

An engineering student's portfolio with searchable projects, a printable resume and an optional email service. The visual design combines a hand-drawn BK monogram, an animated contour landscape and translucent navigation. It defaults to dark mode and remembers the visitor's choice.

![Desktop home page](docs/1440.jpg)

[Mobile screenshot](docs/390.jpg) · [A4 resume](public/Bingi-Karthik.pdf)

## Run locally

Use Node.js 24 and npm. From a fresh checkout:

```sh
git clone https://github.com/karthikbingi9/portfolio-main.git
cd portfolio-main
npm ci
npm run check
npm start
```

Open http://127.0.0.1:3000 and check http://127.0.0.1:3000/health. For live editing, leave the server running and run `npm run dev` in another terminal. Vite proxies the health and contact endpoints. Restart the server after editing server code or environment values.

| Command | What it does |
| --- | --- |
| npm run lint | Check source with Biome |
| npm run format | Check formatting. Append `-- --write` to update |
| npm run typecheck | Validate TypeScript |
| npm test | Run Node tests without sending email |
| npm run build | Build both entry pages in dist |
| npm run check | Run all five steps above |
| CHROME=/usr/bin/google-chrome npm run browser | Test the build with Playwright and axe-core using an installed Chromium browser |
| npm audit --audit-level=high | Check the lockfile against the npm advisory database |

## Code and customization

- `src/data.ts` holds the profile, skills, experience and featured projects. Keep project IDs aligned with public GitHub repository names. Edit `src/Projects.tsx` to extend the matching icon list.
- `src/main.tsx`, `src/Terrain.tsx` and `src/style.css` implement React navigation, Motion spring movement, Canvas, Tailwind and custom glass styles. Inter is served locally. Lucide supplies the icons. Reduced motion disables the landscape animation.
- `src/Projects.tsx` reads up to 100 public repositories, sorted by latest push, from GitHub's REST API. The browser caches results for 15 minutes. Push dates refer to repository activity and do not imply individual authorship. The selected projects remain readable offline after page load.
- `src/Resume.tsx` renders the HTML resume at /resume/. After content changes, run `npm run build`, then `CAPTURE=1 CHROME=/usr/bin/google-chrome npm run browser`, then rebuild. Commit the refreshed PDF, social image and screenshots. Print with A4 paper and browser headers disabled.
- Update both HTML files, JSON-LD, public/sitemap.xml, public/robots.txt, public/bk.svg and nginx.conf for a different domain or identity. Keep contact addresses out of the client.
- `src/Contact.tsx` and `server.mjs` handle contact. The Node server serves dist, health and contact without runtime packages. Tests live in scripts.

## Contact delivery

Copy .env.example to .env locally. Set SITE_ORIGIN to the exact browser origin with no trailing slash, for example http://localhost:5173 for Vite or https://karthikbingi.com in production. Set RESEND_API_KEY to a sending key, CONTACT_FROM to a sender on a domain verified in Resend and CONTACT_TO to the destination mailbox. Keep secrets outside source control. Without configuration the form stays disabled and LinkedIn remains available.

The browser posts JSON to /api/contact. The server checks the origin, lengths, email, hidden trap and 16 KiB body limit, then submits plain text to Resend. Acceptance means the provider returned an ID. Check the provider dashboard for final delivery. The in-memory limit is five attempts per address per 15 minutes, reset on restart. Use a shared limiter for multiple instances. Set TRUST_PROXY=1 only behind the supplied isolated Nginx proxy, which overwrites X-Real-IP. Keep the application port private.

## Docker

Prepare .env as above, even if keys are blank. Set SITE_ORIGIN to the URL visitors actually use.

```sh
docker build -t bk-portfolio:local .
docker run -d --name bk-portfolio --restart unless-stopped --env-file .env -p 127.0.0.1:3000:3000 bk-portfolio:local
curl -fsS http://127.0.0.1:3000/health
docker inspect --format '{{.State.Health.Status}}' bk-portfolio
```

The image runs as the node user and contains only dist and server.mjs. Use either this container or the systemd service below on port 3000.

## Ubuntu and EC2

Use a Linux host with Git, npm and Node 24 at /usr/bin/node. On EC2 allow SSH only from your administration network, and allow HTTP and HTTPS for visitors. Point the apex A record to the server's stable public IPv4 address. Remove stale AAAA records if the server has no IPv6 service. Run the local checkout and verification steps through `npm run check`.

```sh
sudo apt-get update
sudo apt-get install -y nginx certbot python3-certbot-nginx
sudo install -d -m 755 /opt/portfolio
sudo cp -r dist server.mjs /opt/portfolio/
sudo install -m 644 portfolio.service /etc/systemd/system/portfolio.service
sudo test -e /etc/portfolio.env || sudo install -m 600 .env.example /etc/portfolio.env
sudoedit /etc/portfolio.env
sudo systemctl daemon-reload
sudo systemctl enable --now portfolio
sudo systemctl restart portfolio
curl -fsS http://127.0.0.1:3000/health
```

Set the production origin and TRUST_PROXY=1 in the environment file. For Docker use the same configuration in the container's env file and skip the systemd installation. On either path install Nginx and Certbot first, then run the following after DNS resolves.

```sh
sudo install -m 644 nginx.conf /etc/nginx/sites-available/portfolio
sudo ln -sfn /etc/nginx/sites-available/portfolio /etc/nginx/sites-enabled/portfolio
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx --redirect -d karthikbingi.com
sudo certbot renew --dry-run
curl -fsS https://karthikbingi.com/health
```

For updates, verify a new build and keep a copy of the previous dist and server.mjs before replacing them and restarting the service. Check logs with `sudo journalctl -u portfolio -n 80`. Restore the saved pair and restart to roll back.

For static hosting, publish dist at the domain root on a host that supports directory indexes, such as Cloudflare Pages. Configure equivalent security headers there. Static hosting alone provides the LinkedIn fallback. It cannot run the Node endpoints. A project subdirectory requires URL changes.

## CI and Jenkins

GitHub Actions checks pushes and pull requests with read-only contents permission, runs browser tests and builds the image. It does not deploy. Jenkins needs a Linux agent with Git, Node 24, npm and Chromium. Set CHROME on the agent if Chromium is outside /usr/bin/chromium. Create a Pipeline job, choose Pipeline script from SCM, select Git, enter the clone URL above, branch */main and script path Jenkinsfile. Save and choose Build Now. Inspect Console Output and archived artifacts. Enable the optional DOCKER parameter only on an isolated build agent already authorized to use Docker. The smoke test removes its temporary container on exit.

## Content and verification

Education and location come from the supplied profile. The earlier public [portfolio data](https://github.com/karthikbingi9/bingikarthik_portfolio/blob/main/src/data/portfolioData.ts) identifies the professional profile and substation training. The four featured repositories are linked from the site. No independent project is described as paid employment. Certifications, additional achievements, training dates, live demo URLs and a personal photograph are omitted without further evidence.

Browser tests simulate GitHub and email responses. They check five viewport widths, navigation, theme persistence, project controls, contact states, resume download and A4 pagination. Automated accessibility checks supplement keyboard and visual review. Local timing is not a hosted performance score.
