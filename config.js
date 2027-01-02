// Paste your Supabase project values. The anon key is public by design; Row Level Security protects the data.
window.BLEND_CONFIG = {
  url: "https://knpcxdjgrfecaqanowgt.supabase.co",
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtucGN4ZGpncmZlY2FxYW5vd2d0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTg1MjM2NjUsImV4cCI6MjExNDA5OTY2NX0.s0YPSzxfqZaOouKTDua7IFE_QTcdCa__CVf6PVf7ZXk",
  priceKes: 25,   // display-only fallback; real prices come from the plans table (get_plans) and pay-start charges by plan_code
  // STUN alone fails on many mobile networks. Add a TURN server for reliable calls, e.g.
  // { urls: "turn:YOUR-TURN-HOST:3478", username: "user", credential: "pass" }
  vapidPublic: "BJPT4EbgGCntnv6b51E522Xm_KVHs9eecbGKG6nRk-cLHO46-Q1EzNmyc2sa_RoE4e3xFWlr1H-ZTXc14XtRJfk", // web push: the public half of your VAPID key pair (see SETUP.md)
  ice: [{ urls: "stun:stun.l.google.com:19302" }]
};
// Remember an invite code from a shared link until the person signs in.
try {
  var ref = new URLSearchParams(location.search).get("ref");
  if (ref && /^[a-f0-9]{10}$/.test(ref)) localStorage.setItem("blend_ref", ref);
} catch (e) {}
// Extra features for the app page. Waits until the page's own scripts have run.
if (/\/live(\.html)?$/.test(location.pathname)) {
  document.addEventListener("DOMContentLoaded", function () {
    var a = document.createElement("a");
    a.href = "map.html";
    a.textContent = "🗺️ Map";
    a.style.cssText = "position:fixed;right:12px;bottom:90px;z-index:50;background:#15101a;color:#fff;border:1px solid #ff7aa8;border-radius:20px;padding:10px 14px;text-decoration:none";
    document.body.appendChild(a);
    ["music.js", "social.js", "two.js", "feed.js", "gallery.js", "invite.js", "review.js", "playroom.js"].forEach(function (f) {
      var s = document.createElement("script");
      s.src = f;
      s.async = false;
      document.body.appendChild(s);
    });
  });
}
