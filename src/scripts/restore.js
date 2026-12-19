// Runs at the end of <body>, before the first paint: after a language switch, scroll to the
// section that was at the top of the previous page, as far into it as before.
(() => {
  const d = document.documentElement;
  let raw = null;
  try {
    raw = sessionStorage.getItem("celeste-lang");
    sessionStorage.removeItem("celeste-lang");
  } catch {
    return;
  }
  if (!raw) return;
  try {
    const place = JSON.parse(raw);
    if (place.path === location.pathname) {
      const el = place.id ? document.getElementById(place.id) : null;
      const top = el
        ? el.getBoundingClientRect().top +
          scrollY +
          place.ratio * el.offsetHeight -
          innerHeight * 0.25
        : place.scroll || 0;
      scrollTo({ top: Math.max(0, top), behavior: "instant" });
    }
  } catch {
    /* a broken note: stay at the top */
  }
  setTimeout(() => d.classList.remove("lang-in"), 1000);
})();
