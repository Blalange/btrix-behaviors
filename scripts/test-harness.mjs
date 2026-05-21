import puppeteer from "puppeteer";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";

/**
 * Validate a URL
 * @param {URL} url
 * @returns {boolean}
 */
const validateUrl = (url) => {
  try {
    return new URL(url);
  } catch (_e) {
    return false;
  }
};

if (!process.argv[2]) {
  console.error("Usage: pnpm test '<url>'");
  process.exit(1);
}

if (!validateUrl(process.argv[2])) {
  console.error("Invalid URL (hint: include http:// or https://)");
  process.exit(1);
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const behaviorPath = path.join(rootDir, "dist", "behaviors.js");

await build({
  configFile: path.join(rootDir, "vite.config.ts"),
  mode: "development",
});

await build({
  configFile: path.join(rootDir, "vite.site.config.ts"),
  mode: "development",
});

const browser = await puppeteer.launch({ headless: false, devtools: true });
const page = await browser.newPage();

const behaviorScript = await readFile(behaviorPath, "utf8");

if (process.argv[3] === "--logging") {
  page.on("console", async (msg) => {
    const timestamp = new Date().toISOString();
    const args = await Promise.all(
      msg.args().map(async (obj) => await obj.jsonValue()),
    );
    return console.log(timestamp, ...args);
  });
}

await page.goto(validateUrl(process.argv[2]));

await page.evaluate(
  behaviorScript +
    `
  self.__bx_behaviors.init({
    autofetch: true,
    autoplay: true,
    autoscroll: true,
    siteSpecific: true,
  });
  `,
);

// call and await run on top frame and all child iframes
await Promise.allSettled(
  page
    .frames()
    .map(async (frame) => frame.evaluate("self.__bx_behaviors.run()")),
);
