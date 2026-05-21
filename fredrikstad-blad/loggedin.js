class LoggedInBehavior {
  // required: an id for this behavior, will be displayed in the logs
  // when the behavior is run.
  static id = "Logged In Behavior";

  // required: a function that checks if a behavior should be run
  // for a given page.
  // This function can check the DOM / window.location to determine
  // what page it is on. The first behavior that returns 'true'
  // for a given page is used on that page.
  static isMatch() {
    return window.location.hostname === "f-b.no";
  }

  // required: typically should be left as-is.
  // must return an object, with optional fields:
  //   state: passes fixed state to behavior context (ctx)
  //   opts: passes options to behavior context (ctx). this may be
  // useful when injecting behaviors directly into the browser, and
  // provides a basis for passing options to custom behaviors from
  // browsertrix and archiveweb.page in the future.
  static init() {
    return {};
  }

  // optional: if true, will also check isMatch() and possibly run
  // this behavior in each iframe.
  // if false, or not defined, this behavior will be skipped for iframes.
  static runInIframe = false;

  // optional: if defined, provides a way to define a custom way to determine
  // when a page has finished loading beyond the standard 'load' event.
  //
  // if defined, the crawler will await 'awaitPageLoad()' before moving on to
  // post-crawl processing operations, including link extraction, screenshots,
  // and running main behavior
  async awaitPageLoad(ctx) {
    const { sleep, assertContentValid } = ctx.Lib;
    await sleep(5);
    assertContentValid(
      () => !document.getElementById("incentive-heading"),
      "not_logged_in",
    );
  }

  // required: the main behavior async iterator, which should yield for
  // each 'step' in the behavior.
  // When the iterator finishes, the behavior is done.
  // (See below for more info)
  async *run(ctx) {
    //... yield ctx.Lib.getState(ctx, "starting behavior");
    // do something
    //... yield ctx.Lib.getState(ctx, "a step has been performed");
  }
}
