(function () {
  var current = document.currentScript;
  if (!current) {
    var scripts = document.querySelectorAll('script[src*="widget.js"][data-slug]');
    current = scripts[scripts.length - 1];
  }
  if (!current) return;
  var slug = current.getAttribute("data-slug");
  if (!slug) return;
  var origin = current.src ? new URL(current.src).origin : window.location.origin;
  var mode = current.getAttribute("data-mode") || "launcher";

  if (mode !== "feed") {
    var lock = "__purserLauncher_" + slug;
    if (window[lock]) return;
    window[lock] = true;
  }

  if (mode === "feed") {
    var iframe = document.createElement("iframe");
    iframe.src = origin + "/embed/" + encodeURIComponent(slug);
    iframe.title = "Purser changelog";
    iframe.style.width = "100%";
    iframe.style.border = "0";
    iframe.style.minHeight = "240px";
    current.parentNode.insertBefore(iframe, current.nextSibling);
    return;
  }

  var host = document.createElement("div");
  host.setAttribute("data-purser-launcher", slug);
  document.body.appendChild(host);
  var root = host.attachShadow({ mode: "open" });
  var seenKey = "purser-seen:" + slug;

  root.innerHTML =
    '<style>' +
    ":host{all:initial}" +
    "*{box-sizing:border-box;font-family:ui-sans-serif,system-ui,-apple-system,sans-serif}" +
    ".btn{position:fixed;right:16px;bottom:16px;z-index:2147483000;width:48px;height:48px;border-radius:999px;border:0;background:#032853;color:#fff;cursor:pointer;box-shadow:0 8px 24px rgba(3,40,83,.28)}" +
    ".btn:focus-visible{outline:2px solid #c9a227;outline-offset:3px}" +
    ".badge{position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 5px;border-radius:999px;background:#c9a227;color:#032853;font-size:11px;font-weight:600;line-height:18px;text-align:center}" +
    ".panel{position:fixed;right:16px;bottom:76px;z-index:2147483000;width:min(360px,calc(100vw - 32px));max-height:min(480px,calc(100vh - 110px));overflow:auto;background:#fff;color:#111;border:1px solid #e5e2d8;box-shadow:0 16px 40px rgba(3,40,83,.18)}" +
    ".head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 14px;border-bottom:1px solid #e5e2d8}" +
    ".head p{margin:0;font-size:13px;font-weight:600}" +
    ".close{border:0;background:transparent;cursor:pointer;font-size:18px;line-height:1;color:#666}" +
    ".list{margin:0;padding:0;list-style:none}" +
    ".row{padding:12px 14px;border-bottom:1px solid #eee}" +
    ".cat{margin:0 0 4px;font-size:11px;color:#666}" +
    ".break{margin:0 0 4px;font-size:11px;font-weight:600;color:#b42318}" +
    ".sum{margin:0;font-size:13px;line-height:1.5}" +
    ".empty{padding:16px 14px;font-size:13px;color:#666}" +
    ".brand{display:block;padding:10px 14px;font-size:11px;color:#666;text-decoration:none}" +
    "</style>" +
    '<button class="btn" type="button" aria-label="Product updates" aria-expanded="false">i' +
    '<span class="badge" hidden>0</span></button>' +
    '<div class="panel" hidden role="dialog" aria-label="Product updates">' +
    '<div class="head"><p>What\'s new</p><button class="close" type="button" aria-label="Close">×</button></div>' +
    '<p class="empty">Loading…</p>' +
    "</div>";

  var button = root.querySelector(".btn");
  var badge = root.querySelector(".badge");
  var panel = root.querySelector(".panel");
  var close = root.querySelector(".close");
  var payload = null;

  function unreadCount(entries, seenId) {
    if (!entries || !entries.length) return 0;
    if (!seenId) return Math.min(entries.length, 9);
    var n = 0;
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].id === seenId) break;
      n += 1;
    }
    return n;
  }

  function setBadge(count) {
    if (count > 0) {
      badge.hidden = false;
      badge.textContent = count > 9 ? "9+" : String(count);
    } else {
      badge.hidden = true;
    }
  }

  function render(data) {
    payload = data;
    var seen = null;
    try {
      seen = localStorage.getItem(seenKey);
    } catch (e) {}
    setBadge(unreadCount(data.entries, seen));

    var body = "";
    if (!data.entries || !data.entries.length) {
      body = '<p class="empty">No published updates yet.</p>';
    } else {
      body = '<ul class="list">';
      for (var i = 0; i < Math.min(data.entries.length, 12); i++) {
        var entry = data.entries[i];
        var cat =
          entry.category === "breaking"
            ? '<p class="break">Breaking change</p>'
            : '<p class="cat">' + escapeHtml(label(entry.category)) + "</p>";
        body +=
          '<li class="row">' +
          cat +
          '<p class="sum">' +
          escapeHtml(entry.summary || "") +
          "</p></li>";
      }
      body += "</ul>";
    }
    if (data.branding) {
      body += '<a class="brand" href="' + origin + '" target="_blank" rel="noreferrer">Powered by Purser</a>';
    }
    var head = panel.querySelector(".head");
    panel.innerHTML = "";
    panel.appendChild(head);
    var wrap = document.createElement("div");
    wrap.innerHTML = body;
    panel.appendChild(wrap);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function label(category) {
    if (category === "feature") return "Feature";
    if (category === "fix") return "Fix";
    if (category === "breaking") return "Breaking";
    if (category === "improvement") return "Improvement";
    if (category === "docs") return "Docs";
    return category || "Update";
  }

  function openPanel() {
    panel.hidden = false;
    button.setAttribute("aria-expanded", "true");
    if (payload && payload.entries && payload.entries[0]) {
      try {
        localStorage.setItem(seenKey, payload.entries[0].id);
      } catch (e) {}
      setBadge(0);
    }
  }

  function closePanel() {
    panel.hidden = true;
    button.setAttribute("aria-expanded", "false");
  }

  button.addEventListener("click", function () {
    if (panel.hidden) openPanel();
    else closePanel();
  });
  close.addEventListener("click", closePanel);

  fetch(origin + "/api/public/" + encodeURIComponent(slug))
    .then(function (res) {
      if (!res.ok) throw new Error("fail");
      return res.json();
    })
    .then(render)
    .catch(function () {
      setBadge(0);
      var head = panel.querySelector(".head");
      panel.innerHTML = "";
      panel.appendChild(head);
      var err = document.createElement("p");
      err.className = "empty";
      err.textContent = "Could not load updates.";
      panel.appendChild(err);
    });
})();
