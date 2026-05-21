import { type AbstractBehavior, type Context } from "../lib/behavior";

const LOGOUT_PATH_SUFFIX = "/logg_ut";
const VIDEO_SOURCE_SELECTOR = "source[src]";

const VIDEO_EXT_REGEX = /\.(mp4|m4v|webm|ogv|ogg|mov|m3u8|mpd)(\?|#|$)/i;

type FredrikstadBladState = {
  videos: number;
};

const normalizePathname = (pathname: string) =>
  pathname.endsWith("/") && pathname.length > 1
    ? pathname.slice(0, -1)
    : pathname;

const isLogoutPath = () =>
  normalizePathname(window.location.pathname).endsWith(LOGOUT_PATH_SUFFIX);

const isVideoSource = (source: HTMLSourceElement) => {
  if (source.parentElement?.tagName === "VIDEO") {
    return true;
  }

  const type = source.type?.toLowerCase();
  if (type?.startsWith("video/")) {
    return true;
  }

  const src = source.src || source.getAttribute("src") || "";
  return VIDEO_EXT_REGEX.test(src);
};

export class FredrikstadBladBehavior implements AbstractBehavior<FredrikstadBladState> {
  static id = "FredrikstadBlad" as const;

  static isMatch() {
    const host = window.location.hostname;
    if (host !== "f-b.no" && host !== "www.f-b.no") {
      return false;
    }

    return !isLogoutPath();
  }

  static init() {
    return {
      state: {
        videos: 0,
      },
    };
  }

  collectVideoSources(seen: Set<string>) {
    const sources = Array.from(
      document.querySelectorAll(VIDEO_SOURCE_SELECTOR),
    ) as HTMLSourceElement[];

    const urls: string[] = [];

    for (const source of sources) {
      if (!isVideoSource(source)) {
        continue;
      }

      const src = source.src || source.getAttribute("src");
      if (!src) {
        continue;
      }

      let url: string;
      try {
        url = new URL(src, document.baseURI).href;
      } catch {
        continue;
      }

      if (seen.has(url)) {
        continue;
      }

      seen.add(url);
      urls.push(url);
    }

    return urls;
  }

  async *run(ctx: Context<FredrikstadBladState>) {
    if (isLogoutPath()) {
      return;
    }

    const { getState, sleep, waitUnit, addLink, doExternalFetch } = ctx.Lib;
    const seenSources = new Set<string>();

    for (let pass = 0; pass < 6; pass++) {
      const urls = this.collectVideoSources(seenSources);

      if (!urls.length) {
        if (pass === 0) {
          yield getState(ctx, "No video sources found");
        }
        break;
      }

      for (const url of urls) {
        yield getState(ctx, `Fetching video source: ${url}`, "videos");
        await Promise.allSettled([addLink(url), doExternalFetch(url)]);
      }

      await sleep(waitUnit * 5);
    }
  }
}
