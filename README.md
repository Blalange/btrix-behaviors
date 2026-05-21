# btrix-behaviors

<details>
  <summary><b>Build Status</b></summary>

[![CI](https://github.com/webrecorder/browsertrix-behaviors/actions/workflows/ci.yaml/badge.svg)](https://github.com/webrecorder/browsertrix-behaviors/actions/workflows/ci.yaml)
[![Deploy](https://github.com/webrecorder/browsertrix-behaviors/actions/workflows/deploy.yaml/badge.svg)](https://github.com/webrecorder/browsertrix-behaviors/actions/workflows/deploy.yaml)

</details>

A set of behaviors injected into the browser to perform certain operations on a page, such as scrolling, fetching additional URLs, or performing
customized actions for site-specific content.

Additional information about behaviors and how they work can be found in the [Browser Behaviors section of the Browsertrix Crawler documentation](https://crawler.docs.browsertrix.com/user-guide/behaviors/).

For an extensive walkthrough of creating your own custom behaviors to use with Browsertrix and Browsertrix Crawler, [follow the Tutorial](https://crawler.docs.browsertrix.com/user-guide/behaviors/#creating-custom-behaviors).

If you are looking for advice on how to create or use Browsertrix Behaviors there is a dedicated category for [custom behaviors](https://forum.webrecorder.net/c/behaviors/29) in the Webrecorder forum.

## Usage

### Setup

Install dependencies with pnpm:

```
pnpm install
```

The behaviors are compiled into two script types:

- A global bundle that includes all behaviors.
- Per-site bundles that include only a single site behavior.

No additional dependencies are required, and the behaviors file can be pasted directly into your browser.

The file can injected in a number of ways, using tools like puppeteer/playwright, a browser extension content script, or even a devtools Snippet, or even a regular
`<script>` tag. Injecting the behaviors into the browser is outside the scope of this repo, but here are a few ways you can try the behaviors:

### Copy & Paste Behaviors (for testing)

To test out the behaviors in your current browser, you can use Chrome's snippets feature to inject them into webpages. When setting up for the first time, or updating the script:

1. Build the behaviors: `pnpm run build-dev` to build the dev build that is easier to debug.
2. Copy the resulting `dist/behaviors.js` file (it is minified so will be on one line).
3. Open Chrome's developer tools.
4. Click the Sources tab.
5. Click the >> icon, then choose Snippets to open the Snippets pane.
6. Click "New snippet".
7. Paste the content of `dist/behaviors.js` into this screen.

Once you have a snippet set up, you can run these steps on any page you want to test:

1. Open a web page that has a custom behavior, like: [https://www.f-b.no](https://www.f-b.no)
2. Click the "play" button at the bottom of the snippet you created.
3. Open the console and enter `self.__bx_behaviors.run();`
4. You should see the behavior run and the page scroll automatically as resources are collected.

### Use Puppeteer

To integrate behaviors into an automated workflow, here is an short example using puppeteer.

```javascript
// assumes browsertrix-behaviors is installed as a node module
const behaviors = fs.readFileSync(
  "./node_modules/browsertrix-behaviors/dist/behaviors.js",
  "utf-8",
);

await page.evaluateOnNewDocument(
  behaviors +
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
  page.frames().map((frame) => frame.evaluate("self.__bx_behaviors.run()")),
);
```

see [Browsertrix Crawler](https://github.com/webrecorder/browsertrix-crawler) for a complete working example of injection using puppeteer.

## Initialization

Once the behavior script has been injected, run: `__bx_behaviors.init(opts)` to initialize which behaviors should be used. `opts` includes several boolean options:

- `autofetch` - enable background autofetching of img srcsets, stylesheets (when possible) and any data-\* attribute
- `autoplay` - attempt to automatically play and video/audio, or fetch the URLs for any video streams found on the page.
- `autoscroll` - attempt to repeatedly scroll the page to the bottom as far as possible.
- `timeout` - set a timeout (in ms) for all behaviors to finish.
- `siteSpecific` - run a site-specific behavior if available.
- `log` - a function or global string to receive log messages from behaviors

### Background Behaviors

The `autoplay` and `autofetch` are background behaviors, and will run as soon as `init(...)` is called, or as soon as the page is loaded.
Background behaviors do not change the page, but attempt to do additional fetching to ensure more resources are loaded.
Background behaviors can be used with user-directed browsing, and can also be loaded in any iframes on the page.

### Active Behaviors

The `autoscroll` and `siteSpecific` enable 'active' behaviors, modify the page, and run until they are finished or timeout.

If both `siteSpecific` and `autoscroll` is specified, only one behavior is run. If a site-specific behavior exists, it takes precedence over auto-scroll, otherwise, auto-scroll is used.

Currently, the available site-specific behavior is available for:

- Fredrikstad Blad (f-b.no)

Additional site-specific behaviors can be added to the [site](./src/site) directory.

When adding a new site behavior, add a matching entry file under `src/entries/` so a per-site bundle is generated.

To run the active behavior, call: `await __bx_behaviors.run()` after init.

Alternatively, calling `await __bx_behaviors.run(opts)` will also call `init(opts)` if init has not been called before.

The promised returned by run will wait for the active behavior to finish, for the `timeout` time to be reached. It will also ensure any pending autoplay requests are started for the `autoplay` behavior.

## Logging

By default, behaviors will log debug messages to `console.log`. To disable this logging, set `log: false` in the init options.

This param can also be set to a custom init function by string. For example, to have behavior event messages be passed to `self.my_log`, set `log: "my_log"` in the options.

Additional logging options may be added soon.

## Building

Browsertrix Behaviors uses Vite to build. Run `pnpm run build` to build the latest bundles.

Build outputs:

- `dist/behaviors.js` for the global bundle.
- `dist/sites/fredrikstad-blad.js` for the Fredrikstad Blad bundle.
- `dist/index.html` as a landing page for the Workers site.

## Deployment

Deploy the bundles as a Cloudflare Workers site using Wrangler:

1. Run `pnpm run build`.
2. Run `pnpm run deploy`.

The Worker serves the assets in `dist/` and exposes the global and per-site bundles.

Wrangler expects the following secrets in GitHub Actions for CI deploys:

- `CLOUDFLARE_API_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`

Shared utility functions can be added to `utils.js` while site-specific behavior can be added to `lib/site`.
