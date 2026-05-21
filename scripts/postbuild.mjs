import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const distDir = path.resolve("dist");
const sitesDir = path.join(distDir, "sites");

await mkdir(sitesDir, { recursive: true });

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>btrix-behaviors</title>
  </head>
  <body>
    <main>
      <h1>btrix-behaviors</h1>
      <p>Bundled behavior scripts.</p>
      <section>
        <h2>Global bundle</h2>
        <p><a href="/behaviors.js">behaviors.js</a></p>
      </section>
      <section>
        <h2>Site bundles</h2>
        <ul>
          <li><a href="/sites/fredrikstad-blad.js">fredrikstad-blad.js</a></li>
        </ul>
      </section>
    </main>
  </body>
</html>
`;

await writeFile(path.join(distDir, "index.html"), html, "utf8");
