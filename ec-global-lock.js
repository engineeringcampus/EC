(function () {
  // 1. Ensure viewport disables pinch/double-tap zoom on pages
  var vp = document.querySelector('meta[name="viewport"]');
  if (vp) {
    vp.setAttribute(
      "content",
      "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no"
    );
  }

  // 2. Block pinch & multi-touch zoom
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

  // 3. Block double-tap zoom
  var lastTouchEnd = 0;
  document.addEventListener(
    "touchend",
    function (e) {
      var now = Date.now();
      if (now - lastTouchEnd <= 300) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );

  // 4. Block pull-to-refresh at top while keeping vertical scroll active
  var startY = 0;
  document.addEventListener(
    "touchstart",
    function (e) {
      if (e.touches && e.touches.length === 1) {
        startY = e.touches[0].clientY;
      }
    },
    { passive: true }
  );

  document.addEventListener(
    "touchmove",
    function (e) {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
        return;
      }
      if (e.touches && e.touches.length === 1) {
        var curY = e.touches[0].clientY;
        var scrollTop =
          window.scrollY ||
          document.documentElement.scrollTop ||
          document.body.scrollTop ||
          0;
        if (scrollTop <= 0 && curY > startY + 8) {
          e.preventDefault();
        }
      }
    },
    { passive: false }
  );

  // 5. Block context menu, drag, and text selection outside inputs
  function isEditable(el) {
    if (!el) return false;
    var tag = (el.tagName || "").toUpperCase();
    return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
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
