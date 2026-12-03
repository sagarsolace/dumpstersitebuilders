const fs = require("node:fs/promises");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = __dirname;
const output = path.join(root, "dist");
const SITE = "https://dumpstersitebuilders.com/";
const GA_MEASUREMENT_ID = process.env.GA_MEASUREMENT_ID;

// Last-modified date (YYYY-MM-DD): last git commit that touched the file,
// falling back to the file's modified time when git history is unavailable.
async function lastmod(file) {
  try {
    const iso = execFileSync("git", ["log", "-1", "--format=%cI", "--", file], {
      cwd: root,
      stdio: ["ignore", "pipe", "ignore"],
    }).toString().trim();
    if (iso) return iso.slice(0, 10);
  } catch (_) { /* no git available */ }
  return (await fs.stat(path.join(root, file))).mtime.toISOString().slice(0, 10);
}

// Adds Google Analytics only to the deployable output, and only when a valid
// GA4 Measurement ID is supplied as a build-time environment variable.
function addGoogleAnalytics(html) {
  if (!GA_MEASUREMENT_ID) return html;
  if (!/^G-[A-Z0-9]+$/.test(GA_MEASUREMENT_ID)) {
    throw new Error("GA_MEASUREMENT_ID must be a valid GA4 ID, e.g. G-XXXXXXXXXX");
  }
  const analytics = `  <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}"></script>\n  <script>\n    window.dataLayer = window.dataLayer || [];\n    function gtag(){dataLayer.push(arguments);}\n    gtag('js', new Date());\n    gtag('config', '${GA_MEASUREMENT_ID}');\n  </script>\n`;
  return html.replace("</head>", `${analytics}</head>`);
}

// Builds sitemap.xml from the HTML pages. Pages with a noindex robots tag
// (404, thank-you) are left out automatically.
async function buildSitemap() {
  const names = (await fs.readdir(root)).filter((n) => n.endsWith(".html")).sort();
  names.sort((a, b) => (a === "index.html" ? -1 : b === "index.html" ? 1 : 0));
  const urls = [];
  for (const name of names) {
    const html = await fs.readFile(path.join(root, name), "utf8");
    if (/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) continue;
    const loc = name === "index.html" ? SITE : SITE + name;
    urls.push(`  <url><loc>${loc}</loc><lastmod>${await lastmod(name)}</lastmod></url>`);
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

async function build() {
  const sitemap = await buildSitemap();

  // `node build.js --sitemap-only` refreshes the committed sitemap.xml in the repo root.
  if (process.argv.includes("--sitemap-only")) {
    await fs.writeFile(path.join(root, "sitemap.xml"), sitemap);
    console.log("sitemap.xml updated");
    return;
  }

  await fs.rm(output, { recursive: true, force: true });
  await fs.mkdir(output, { recursive: true });

  const entries = await fs.readdir(root, { withFileTypes: true });
  const pages = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".html"));

  for (const page of pages) {
    const source = await fs.readFile(path.join(root, page.name), "utf8");
    await fs.writeFile(path.join(output, page.name), addGoogleAnalytics(source));
  }

  await fs.copyFile(path.join(root, "robots.txt"), path.join(output, "robots.txt"));
  await fs.writeFile(path.join(output, "sitemap.xml"), sitemap);

  await fs.cp(path.join(root, "assets"), path.join(output, "assets"), { recursive: true });
  console.log(`Static site built in ${output}${GA_MEASUREMENT_ID ? " with Google Analytics" : " (Google Analytics disabled: GA_MEASUREMENT_ID is not set)"}`);
}

build().catch((error) => {
  console.error("Static site build failed:", error);
  process.exitCode = 1;
});
