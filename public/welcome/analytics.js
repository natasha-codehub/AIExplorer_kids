/*
  AI Explorer landing page analytics.
  Sends events to the app's own /api/log, which forwards them to Supabase and Mixpanel.
  Uses the same anonymous device id as the app (localStorage "kidsai_device_id"),
  so one visitor is one person from the landing page through every case file.
  No names, no typed text, no IP address.

  Events (field used in brackets):
    landing_page_viewed   page opened                 (target = utm source, mode = mobile|desktop)
    section_viewed        section 40% on screen       (target = section, count = order seen)
    page_scrolled         25/50/75/100% reached       (value = depth)
    explore_clicked       button into the app         (target = nav|hero|peek|final, value = scroll depth)
    whatsapp_clicked      any WhatsApp button         (target = school_pilot|contact_section|floating_button|footer)
    sneak_peek_answered   cat quiz                    (choice = answer, correct)
    nav_clicked           top menu link               (target = section)
    landing_page_exited   tab closed or left          (on = took an action, value = max depth, count = sections seen)
  Every event also carries ms = time on page so far.
*/
(function () {
  var DEVICE_KEY = "kidsai_device_id";
  function deviceId() {
    var id = null;
    try { id = localStorage.getItem(DEVICE_KEY); } catch (e) {}
    if (!id) {
      id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
        : Math.random().toString(36).slice(2) + Date.now().toString(36);
      try { localStorage.setItem(DEVICE_KEY, id); } catch (e) {}
    }
    return id;
  }
  var params = new URLSearchParams(location.search);
  var started = Date.now(), maxDepth = 0, actions = 0, seen = 0, exited = false;
  var clean = function (v) { return (v || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40) || undefined; };

  function send(event, props) {
    var body = { event: event, deviceId: deviceId(), ms: Date.now() - started };
    for (var k in props) if (props[k] !== undefined) body[k] = props[k];
    var json = JSON.stringify(body);
    try {
      if (navigator.sendBeacon && navigator.sendBeacon("/api/log", new Blob([json], { type: "application/json" }))) return;
    } catch (e) {}
    fetch("/api/log", { method: "POST", headers: { "Content-Type": "application/json" }, body: json, keepalive: true }).catch(function () {});
  }

  send("landing_page_viewed", {
    target: clean(params.get("utm_source")) || "direct",
    mode: window.innerWidth < 768 ? "mobile" : "desktop"
  });

  document.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("a,button") : null;
    if (!el) return;
    var href = el.getAttribute("href") || "";
    if (href.indexOf("wa.me") > -1) {
      actions++;
      send("whatsapp_clicked", { target: clean(el.getAttribute("data-track")) || "unknown", value: maxDepth });
    } else if (el.hasAttribute("data-quiz")) {
      actions++;
      send("sneak_peek_answered", { choice: el.getAttribute("data-quiz"), correct: el.getAttribute("data-right") === "1" });
    } else if (href.indexOf("src=") > -1 && href.charAt(0) !== "#") {
      actions++;
      var src = (href.split("src=")[1] || "").split("&")[0];
      send("explore_clicked", { target: clean(src) || "unknown", value: maxDepth });
    } else if (/^\/(parents|schools)\b/.test(href)) {
      send("nav_clicked", { target: clean(href.slice(1)) });
    } else if (href.charAt(0) === "#" && href.length > 1) {
      send("nav_clicked", { target: clean(href.slice(1)) });
    }
  }, true);

  var marks = [25, 50, 75, 100];
  window.addEventListener("scroll", function () {
    var total = document.documentElement.scrollHeight - innerHeight;
    var pct = total <= 0 ? 100 : Math.min(100, Math.round(scrollY / total * 100));
    if (pct > maxDepth) maxDepth = pct;
    while (marks.length && pct >= marks[0] - 2) send("page_scrolled", { value: marks.shift() });
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        seen++;
        send("section_viewed", { target: clean(en.target.getAttribute("data-section")), count: seen });
        io.unobserve(en.target);
      });
    }, { threshold: 0.4 });
    document.querySelectorAll("[data-section]").forEach(function (s) { io.observe(s); });
  }

  function exit() {
    if (exited) return;
    exited = true;
    send("landing_page_exited", { on: actions > 0, value: maxDepth, count: seen });
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") exit(); });
  addEventListener("pagehide", exit);
})();
