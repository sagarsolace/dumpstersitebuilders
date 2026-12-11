const fs = require("node:fs/promises");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const root = __dirname;
const output = path.join(root, "dist");
const SITE = "https://dumpstersitebuilders.com/";
const GTM_CONTAINER_ID = process.env.GTM_CONTAINER_ID || "GTM-KQ2FWJ35";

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

// Adds the Google Tag Manager container to the deployable HTML pages.
function addGoogleTagManager(html) {
  if (!/^GTM-[A-Z0-9]+$/.test(GTM_CONTAINER_ID)) {
    throw new Error("GTM_CONTAINER_ID must be a valid GTM container ID, e.g. GTM-XXXXXXXX");
  }

  const headSnippet = `  <script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':\n    new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],\n    j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=\n    'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);\n    })(window,document,'script','dataLayer','${GTM_CONTAINER_ID}');</script>\n`;
  const bodySnippet = `  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${GTM_CONTAINER_ID}"\n    height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>\n`;

  return html
    .replace("</head>", `${headSnippet}</head>`)
    .replace(/<body([^>]*)>/i, `<body$1>\n${bodySnippet}`);
}

// Builds sitemap.xml from the HTML pages. Pages with a noindex robots tag
// (404, thank-you) are left out automatically.
async function buildSitemap() {
  async function findHtml(dir, relative = "") {
    const names = [];
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (entry.name === "dist" || entry.name === "node_modules" || entry.name === ".git") continue;
        names.push(...await findHtml(path.join(dir, entry.name), path.posix.join(relative, entry.name)));
      } else if (entry.isFile() && entry.name.endsWith(".html")) {
        names.push(path.posix.join(relative, entry.name));
      }
    }
    return names;
  }
  const names = (await findHtml(root)).sort();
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
    await fs.writeFile(path.join(output, page.name), addGoogleTagManager(source));
  }

  // Copy deployment configuration and robots.txt
await fs.copyFile(path.join(root, ".htaccess"), path.join(output, ".htaccess"));
await fs.copyFile(path.join(root, "robots.txt"), path.join(output, "robots.txt"));

// Write the dynamically generated sitemap
await fs.writeFile(path.join(output, "sitemap.xml"), sitemap);
  await fs.cp(path.join(root, "assets"), path.join(output, "assets"), { recursive: true });
  await fs.cp(path.join(root, "blog"), path.join(output, "blog"), { recursive: true });
  console.log(`Static site built in ${output} with Google Tag Manager (${GTM_CONTAINER_ID})`);
}

build().catch((error) => {
  console.error("Static site build failed:", error);
  process.exitCode = 1;
});
