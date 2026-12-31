(function () {
  if (!document.querySelector('link[href*="ec-global-lock.css"]')) {
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "./ec-global-lock.css";
    (document.head || document.documentElement).appendChild(link);
  }

  var vp = document.querySelector('meta[name="viewport"]');
  if (vp) {
    vp.setAttribute(
      "content",
      "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
    );
  }

  document.addEventListener(
    "gesturestart",
    function (e) {
      e.preventDefault();
    },
    { passive: false }
  );
  document.addEventListener(
    "gesturechange",
    function (e) {
      e.preventDefault();
    },
    { passive: false }
  );
  document.addEventListener(
    "gestureend",
    function (e) {
      e.preventDefault();
    },
    { passive: false }
  );

  var lastTouchEnd = 0;
  document.addEventListener(
    "touchend",
    function (e) {
      if (e.touches && e.touches.length > 0) return;
      var now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );

  function isEditable(el) {
    if (!el) return false;
    var tag = (el.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
  }

  document.addEventListener("contextmenu", function (e) {
    if (isEditable(e.target)) return;
    e.preventDefault();
  });

  document.addEventListener("selectstart", function (e) {
    if (isEditable(e.target)) return;
    e.preventDefault();
  });

  document.addEventListener("dragstart", function (e) {
    if (isEditable(e.target)) return;
    e.preventDefault();
  });
})();
