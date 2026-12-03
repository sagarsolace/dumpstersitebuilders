const fs = require("node:fs/promises");
const path = require("node:path");

const root = __dirname;
const output = path.join(root, "dist");

async function build() {
  await fs.rm(output, { recursive: true, force: true });
  await fs.mkdir(output, { recursive: true });

  const entries = await fs.readdir(root, { withFileTypes: true });
  const pages = entries.filter((entry) => entry.isFile() && entry.name.endsWith(".html"));

  for (const page of pages) {
    await fs.copyFile(path.join(root, page.name), path.join(output, page.name));
  }

  for (const file of ["robots.txt", "sitemap.xml"]) {
    await fs.copyFile(path.join(root, file), path.join(output, file));
  }

  await fs.cp(path.join(root, "assets"), path.join(output, "assets"), { recursive: true });
  console.log(`Static site built in ${output}`);
}

build().catch((error) => {
  console.error("Static site build failed:", error);
  process.exitCode = 1;
});
