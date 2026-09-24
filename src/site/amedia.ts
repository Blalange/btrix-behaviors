import { type AbstractBehavior, type Context } from "../lib/behavior";

const LOGOUT_PATH_SUFFIX = "/logg_ut";
const VIDEO_SOURCE_SELECTOR = "source[src]";

const VIDEO_EXT_REGEX = /\.(mp4|m4v|webm|ogv|ogg|mov|m3u8|mpd)(\?|#|$)/i;

// Amedia's newspapers, from https://www.amedia.no/aviser/amedias-aviser
const AMEDIA_DOMAINS = [
  "aasanetidende.no",
  "aasavis.no",
  "akersposten.no",
  "amta.no",
  "an.no",
  "ao.no",
  "auraavis.no",
  "austagderblad.no",
  "avisa-hordaland.no",
  "avisagaula.no",
  "avisenagder.no",
  "ba.no",
  "bodonu.no",
  "bondebladet.no",
  "budstikka.no",
  "bygdebladet.no",
  "bygdeposten.no",
  "dalane-tidende.no",
  "drangedalsposten.no",
  "dt.no",
  "eikerbladet.no",
  "enebakkavis.no",
  "f-b.no",
  "fanaposten.no",
  "finnmarksposten.no",
  "firda.no",
  "firdaposten.no",
  "fremover.no",
  "gbnett.no",
  "gjengangeren.no",
  "glomdalen.no",
  "h-a.no",
  "h-avis.no",
  "ha-halden.no",
  "hadeland.no",
  "hammerfestingen.no",
  "hardanger-folkeblad.no",
  "helg.no",
  "ifinnmark.no",
  "iharstad.no",
  "indre.no",
  "isandnessjoen.no",
  "jarlsbergavis.no",
  "jbl.no",
  "karmoynytt.no",
  "kronstadposten.no",
  "krs.no",
  "kv.no",
  "kvinnheringen.no",
  "laagendalsposten.no",
  "lierposten.no",
  "lofot-tidende.no",
  "lofotposten.no",
  "lokal-avisa.no",
  "lyngdalsavis.no",
  "moss-avis.no",
  "nab.no",
  "nationen.no",
  "nettavisen.no",
  "nidaros.no",
  "noblad.no",
  "nordhordland.no",
  "nordlys.no",
  "norsklandbruk.no",
  "oa.no",
  "oblad.no",
  "op.no",
  "ostlendingen.no",
  "oyene.no",
  "pd.no",
  "r-a.no",
  "rablad.no",
  "ranablad.no",
  "ranano.no",
  "rastavanger.no",
  "rb.no",
  "retten.no",
  "rha.no",
  "ringblad.no",
  "ringsaker-blad.no",
  "sa.no",
  "sageneavis.no",
  "sandeavis.no",
  "sandnesposten.no",
  "sb.no",
  "senja247.no",
  "smaalenene.no",
  "sognavis.no",
  "solabladet.no",
  "solungavisa.no",
  "stangeavisa.no",
  "strandbuen.no",
  "sva.no",
  "svelviksposten.no",
  "sydvesten.no",
  "ta.no",
  "tb.no",
  "telen.no",
  "tk.no",
  "totenidag.no",
  "traktor.no",
  "tvedestrandsposten.no",
  "varingen.no",
  "vestbyavis.no",
  "vp.no",
];

const AMEDIA_HOSTS = new Set(AMEDIA_DOMAINS);

type AmediaState = {
  videos: number;
};

const normalizePathname = (pathname: string) =>
  pathname.endsWith("/") && pathname.length > 1
    ? pathname.slice(0, -1)
    : pathname;

const isLogoutPath = () =>
  normalizePathname(window.location.pathname).endsWith(LOGOUT_PATH_SUFFIX);

const isAmediaHost = (hostname: string) =>
  AMEDIA_HOSTS.has(hostname.replace(/^www\./, ""));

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

export class AmediaBehavior implements AbstractBehavior<AmediaState> {
  static id = "Amedia" as const;

  static isMatch() {
    if (!isAmediaHost(window.location.hostname)) {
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

  isLoggedIn() {
    if (document.querySelector("amedia-username a.subscribe")) {
      return false;
    }
    return true;
  }

  async *run(ctx: Context<AmediaState>) {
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

  async awaitPageLoad(ctx: Context<AmediaState>) {
    const { sleep, assertContentValid } = ctx.Lib;
    await sleep(5);
    assertContentValid(() => this.isLoggedIn(), "not_logged_in");
  }
}
