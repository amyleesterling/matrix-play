// scifi-ui tap activation  ...  carried from amyleesterling/scifi-ui
// (hologram-tap.js), code unchanged, comments trimmed. See that repo for the
// full commentary and the contract.
(function () {
  "use strict";

  var CLASS = "holo-on";

  var HOSTS = ".holoframe, .holo, .holoboot, .holounder, .holosweep, " +
              ".holocard, .holobar, .holotint, .holotoast, [data-holo-tap]";

  var CONTROLS = "a[href], button, input, select, textarea, summary, label, " +
                 "[tabindex], [role=\"button\"], [role=\"link\"], " +
                 "[contenteditable=\"\"], [contenteditable=\"true\"]";

  var SLOP = 10;
  var HOLD = 700;

  var active = null;
  var down = null;

  function now() {
    return window.performance ? performance.now() : Date.now();
  }

  function noHover() {
    return !!window.matchMedia && matchMedia("(hover: none)").matches;
  }

  function fire(el, name, ev) {
    el.dispatchEvent(new CustomEvent(name, {
      bubbles: true,
      detail: ev ? {
        clientX: ev.clientX, clientY: ev.clientY, pointerType: ev.pointerType
      } : null
    }));
  }

  function clear() {
    if (!active) return;
    var el = active;
    active = null;
    el.classList.remove(CLASS);
    fire(el, "holotap:off", null);
  }

  function set(el, ev) {
    if (el === active) { fire(el, "holotap:on", ev); return; }
    clear();
    active = el;
    el.classList.add(CLASS);
    fire(el, "holotap:on", ev);
  }

  function commit(target, ev) {
    if (!target || target.nodeType !== 1 || !target.closest) return;
    if (target.closest(CONTROLS)) {
      if (!(active && active.contains(target))) clear();
      return;
    }
    var host = target.closest(HOSTS);
    if (host) set(host, ev);
    else clear();
  }

  addEventListener("pointerdown", function (e) {
    down = null;
    if (!e.isPrimary) return;
    if (e.pointerType === "mouse" && (e.button !== 0 || !noHover())) return;
    down = { x: e.clientX, y: e.clientY, t: now(), target: e.target };
  }, true);

  addEventListener("pointerup", function (e) {
    var d = down;
    down = null;
    if (!d || !e.isPrimary) return;
    if (Math.abs(e.clientX - d.x) > SLOP) return;
    if (Math.abs(e.clientY - d.y) > SLOP) return;
    if (now() - d.t > HOLD) return;
    commit(d.target, e);
  }, true);

  addEventListener("pointercancel", function () { down = null; }, true);
  addEventListener("scroll", function () { down = null; },
    { passive: true, capture: true });

  addEventListener("focusin", function (e) {
    if (active && !active.contains(e.target)) clear();
  }, true);

  addEventListener("keydown", function (e) {
    if (e.key === "Escape") clear();
  });

  window.holotap = {
    clear: clear,
    get element() { return active; },
    className: CLASS,
    hosts: HOSTS
  };
})();
