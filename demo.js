// =====================================================================
// DEMO MODE — public, sign-in-free build of the app with sample data.
//
// Loaded first in <head> on the `demo` branch only. It replaces the Google
// Apps Script backend with an in-browser fake that speaks the same
// request/response shapes as Code.gs (list / profile / create / update /
// delete / setUsername), so index.html's rendering code runs unchanged.
//
// - No Google Sign-In, no network calls to Apps Script, Drive or Telegram.
// - Everyone is signed in as "You" (DEMO_ME). Edits are saved to this
//   browser's localStorage only, and "Reset demo" restores the sample data.
// - Photos are Unsplash images (free to use under the Unsplash License).
// - Dates are relative to the visit day and the deadline rolls forward, so
//   the countdown and the feed always look current.
// =====================================================================
(function () {
  "use strict";

  var STORAGE_KEY = "bnext_demo_state_v1";
  var DEADLINE_DAYS_AHEAD = 60;

  var DEMO_ME = { userId: "demo-me", email: "you@demo.example", username: "You" };
  var USERS = [
    DEMO_ME,
    { userId: "demo-alex", email: "alex@demo.example", username: "Alex" },
    { userId: "demo-priya", email: "priya@demo.example", username: "Priya" },
    { userId: "demo-marcus", email: "marcus@demo.example", username: "Marcus" },
    { userId: "demo-jun", email: "jun@demo.example", username: "Jun" },
    { userId: "demo-sofia", email: "sofia@demo.example", username: "Sofia" }
  ];

  function photo(id) {
    return "https://images.unsplash.com/photo-" + id + "?auto=format&fit=crop&w=1000&q=75";
  }

  // [daysAgo, ownerKey, category, title, description, amount, units, photoId, taggedKeys]
  var SEED = [
    [0, "me", "Spiritual", "Morning devotions", "Started the day with a quiet half hour of reading and prayer before work.", 1, "hours", "1504052434569-70ad5836ab65", []],
    [1, "marcus", "Others", "Sunrise ridge hike", "Up at 5am for the ridge trail. Worth every step for that view.", 8.5, "km", "1551632811-561732d1e306", ["jun", "me"]],
    [2, "priya", "Spiritual", "Sunday worship", "Service, then lunch with the small group afterwards.", 2.5, "hours", "1438232992991-995b7058bbb3", ["sofia", "me"]],
    [3, "alex", "Relationship", "Coffee catch-up", "Long overdue catch-up. Two lattes in and we were still talking.", 2, "hours", "1495474472287-4d71bcdd2085", ["me"]],
    [4, "sofia", "Spiritual", "Gratitude journaling", "Wrote down three things I'm grateful for this week.", 0.5, "hours", "1473186505569-9c61870c11f9", []],
    [5, "me", "Relationship", "Friends' dinner night", "Hosted everyone for dinner. Way too much food, zero regrets.", 3.5, "hours", "1528605248644-14dd04022da1", ["alex", "priya", "marcus"]],
    [7, "jun", "Others", "Food bank volunteering", "Sorted and packed donations for the weekend drive.", 4, "hours", "1559027615-cd4628902d4a", ["sofia"]],
    [8, "alex", "Others", "Half marathon training", "Long run along the river. New personal best pace!", 18, "km", "1452626038306-9aae5e071dd3", []],
    [9, "sofia", "Others", "Yoga in the park", "Slow flow session to reset after a busy week.", 1.5, "hours", "1544367567-0f2fcb009e0b", ["priya"]],
    [10, "priya", "Relationship", "Picnic by the lake", "Packed a picnic and found a shady spot by the lake.", 3, "hours", "1490645935967-10de6ba17061", []],
    [12, "me", "Others", "Beach sunset walk", "Caught the sunset on the beach after dinner.", 4, "km", "1507525428034-b723cf961d3e", []],
    [14, "jun", "Spiritual", "Silent retreat morning", "Three hours of silence and meditation. Hard, but good.", 3, "hours", "1506126613408-eca07ce68773", []],
    [16, "marcus", "Relationship", "Trip planning session", "Mapped out the long weekend away together.", 2, "hours", "1488646953014-85cb44e25828", ["me"]],
    [19, "me", "Others", "Lake kayaking", "Paddled across the lake and back. Arms are toast.", 6, "km", "1501785888041-af3ef285b470", ["jun", "marcus"]],
    [22, "sofia", "Relationship", "Mentoring session", "Monthly mentoring catch-up with a new colleague.", 1.5, "hours", "1522202176988-66273c2fd55f", []],
    [25, "marcus", "Others", "Strength session", "Leg day. Enough said.", 1.5, "hours", "1571019613454-1cb2f99b2d8b", []],
    [28, "alex", "Relationship", "Reunion weekend", "The whole crew together again for the first time in ages.", 6, "hours", "1511632765486-a01980e01a18", ["me", "priya", "marcus", "jun", "sofia"]],
    [31, "priya", "Others", "Morning stair climb", "Twenty flights before breakfast.", 1, "hours", "1476480862126-209bfaa8edc8", []],
    [34, "jun", "Spiritual", "Sunrise reflection", "Quiet time watching the sun come up.", 1, "hours", "1499209974431-9dddcece7f88", []],
    [37, "me", "Relationship", "Brunch with family", "Avocado toast and a long chat with my parents.", 2.5, "hours", "1482049016688-2d3e1b311543", []],
    [41, "marcus", "Others", "Mountain day trip", "Drove out to the mountains for a long valley walk.", 14, "km", "1469474968028-56623f02e42e", ["alex"]],
    [45, "sofia", "Relationship", "Dinner with old friends", "Tried the new place downtown with two old school friends.", 3, "hours", "1414235077428-338989a2e8c0", []],
    [49, "priya", "Relationship", "Board game night", "Six of us, three games, one very competitive Priya.", 4, "hours", "1515169067868-5387ec356754", ["me", "sofia"]],
    [53, "alex", "Others", "City 10K race", "Ran the city 10K with a few thousand others.", 10, "km", "1541534741688-6078c6bfb5c5", ["marcus"]],
    [58, "jun", "Others", "Youth camp helper", "Helped run games at the kids' holiday camp.", 6, "hours", "1509099836639-18ba1795216d", ["sofia", "priya"]],
    [63, "me", "Spiritual", "Worship night", "An evening of music and prayer with the community.", 2, "hours", "1438232992991-995b7058bbb3", ["priya"]],
    [68, "marcus", "Others", "Cable car & summit trail", "Took the cable car up, then hiked to the summit.", 12, "km", "1529156069898-49953e39b3ac", ["alex", "jun"]],
    [74, "sofia", "Spiritual", "Mountain sunrise prayer", "Woke up above the clouds.", 1.5, "hours", "1506905925346-21bda4d32df4", ["me"]]
  ];

  function userIdFor_(key) {
    return key === "me" ? DEMO_ME.userId : "demo-" + key;
  }

  function isoDaysAgo_(days) {
    var d = new Date();
    d.setDate(d.getDate() - days);
    var local = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  function uuid_() {
    if (window.crypto && crypto.randomUUID) return crypto.randomUUID();
    return "demo-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }

  function buildSeed_() {
    var now = Date.now();
    var entries = SEED.map(function (s, i) {
      var created = new Date(now - s[0] * 86400000 - i * 60000).toISOString();
      var url = photo(s[7]);
      return {
        entryId: "seed-" + (i + 1),
        activityDesc: s[4],
        category: s[2],
        activityTitle: s[3],
        date: isoDaysAgo_(s[0]),
        amount: s[5],
        units: s[6],
        driveFileId: url,
        mediaUrl: url,
        mediaType: "image",
        createdAt: created,
        updatedAt: created,
        deleted: false,
        userId: userIdFor_(s[1]),
        tagged_friends: s[8].map(userIdFor_),
        highlightOfWeek: "",
        highlightAnnouncedAt: ""
      };
    });
    var deadline = new Date();
    deadline.setDate(deadline.getDate() + DEADLINE_DAYS_AHEAD);
    deadline.setHours(23, 59, 59, 0);
    return { version: 2, deadlineIso: deadline.toISOString(), entries: entries };
  }

  // In-memory copy is the source of truth; localStorage is a best-effort
  // mirror (an uploaded photo can push it past the ~5 MB quota, in which
  // case the change still works for this visit, it just won't survive a reload).
  var db = null;
  function load_() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.version === 2 && Array.isArray(parsed.entries)) { db = parsed; return; }
      }
    } catch (err) { /* fall through to a fresh seed */ }
    db = buildSeed_();
    save_();
  }
  var warnedQuota = false;
  function save_() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (err) {
      if (!warnedQuota && window.console) console.warn("Demo data too large to persist; changes kept for this visit only.");
      warnedQuota = true;
    }
  }
  load_();

  function clone_(o) { return JSON.parse(JSON.stringify(o)); }
  function respond_(obj) {
    // A short delay so spinners/loading states behave like the real backend.
    return new Promise(function (resolve) { setTimeout(function () { resolve(clone_(obj)); }, 250); });
  }
  function totalPoints_() {
    return db.entries.reduce(function (sum, e) { return sum + (e.deleted ? 0 : Number(e.amount) || 0); }, 0);
  }
  function sanitizeTags_(list) {
    if (!Array.isArray(list)) return [];
    var known = USERS.map(function (u) { return u.userId; });
    var seen = {};
    return list.filter(function (id) {
      id = String(id || "");
      if (!id || id === DEMO_ME.userId || seen[id] || known.indexOf(id) === -1) return false;
      seen[id] = true;
      return true;
    });
  }
  function applyMedia_(entry, media) {
    if (!media || !media.data || !media.mimeType) return;
    var url = "data:" + media.mimeType + ";base64," + media.data;
    entry.driveFileId = url;
    entry.mediaUrl = url;
    entry.mediaType = media.mimeType.indexOf("video") === 0 ? "video" : (media.mimeType === "image/gif" ? "gif" : "image");
  }
  function findEntry_(id) {
    for (var i = 0; i < db.entries.length; i++) if (db.entries[i].entryId === id) return db.entries[i];
    return null;
  }

  function list() {
    return respond_({
      ok: true,
      entries: db.entries.filter(function (e) { return !e.deleted; }),
      users: USERS
    });
  }

  function profile() {
    return respond_({ ok: true, profile: DEMO_ME, email: DEMO_ME.email });
  }

  function write(body) {
    body = body || {};
    var now = new Date().toISOString();
    if (body.action === "setUsername") {
      return respond_({ ok: true, user: DEMO_ME });
    }
    if (body.action === "create") {
      var entry = {
        entryId: uuid_(),
        activityDesc: String(body.activityDesc || ""),
        category: String(body.category || ""),
        activityTitle: String(body.activityTitle || ""),
        date: String(body.date || ""),
        amount: Number(body.amount) || 0,
        units: String(body.units || ""),
        driveFileId: "", mediaUrl: "", mediaType: "",
        createdAt: now, updatedAt: now, deleted: false,
        userId: DEMO_ME.userId,
        tagged_friends: sanitizeTags_(body.tagged_friends),
        highlightOfWeek: "", highlightAnnouncedAt: ""
      };
      applyMedia_(entry, body.media);
      db.entries.unshift(entry);
      save_();
      return respond_({ ok: true, entry: entry, newTotal: totalPoints_(), milestoneCrossed: null });
    }
    if (body.action === "update" || body.action === "delete") {
      var existing = findEntry_(body.entryId);
      if (!existing || existing.deleted) return respond_({ ok: false, error: "Entry not found" });
      if (existing.userId !== DEMO_ME.userId) {
        return respond_({ ok: false, error: "In the demo you can only edit or delete your own posts (the ones by \"You\")." });
      }
      if (body.action === "delete") {
        existing.deleted = true;
        existing.updatedAt = now;
        save_();
        return respond_({ ok: true });
      }
      ["activityDesc", "category", "activityTitle", "date", "units"].forEach(function (f) {
        if (body[f] != null) existing[f] = String(body[f]);
      });
      if (body.amount != null) existing.amount = Number(body.amount) || 0;
      if (body.tagged_friends) existing.tagged_friends = sanitizeTags_(body.tagged_friends);
      applyMedia_(existing, body.media);
      existing.updatedAt = now;
      save_();
      return respond_({ ok: true, entry: existing });
    }
    return respond_({ ok: false, error: "Unknown action: " + body.action });
  }

  function reset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* ignore */ }
  }

  var TARGET_POINTS = 250; // the real app's goal is 1,000; scaled down so the sample data shows real progress

  // Text in index.html that names the real goal/deadline, plus the demo badge.
  function patchDom_() {
    var deadlineLabel = new Date(db.deadlineIso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
    var countdownTitle = document.querySelector(".countdown-title");
    if (countdownTitle) countdownTitle.textContent = "Countdown to " + deadlineLabel;
    var goal = document.querySelector('#faqBody [data-slide="0"] strong');
    if (goal) goal.textContent = "Hit " + TARGET_POINTS.toLocaleString("en-GB") + " points together by " + deadlineLabel + ".";
    // The real app's fourth category ("BF Fun", a flat 3 pts) is left out of the demo.
    Array.prototype.forEach.call(document.querySelectorAll('option[value="BF Fun"], option[value="pts"], #logFixed'), function (el) { el.remove(); });
    var bfSlide = document.querySelector('#faqBody [data-slide="4"]');
    if (bfSlide) bfSlide.remove();
    var bfDot = document.querySelector('#faqProg [data-goto="4"]');
    if (bfDot) bfDot.remove();
    Array.prototype.forEach.call(document.querySelectorAll("#faqProg [data-goto]"), function (b, i) { b.setAttribute("data-goto", String(i)); });
    Array.prototype.forEach.call(document.querySelectorAll("#faqBody .faq-slide"), function (el, i) { el.setAttribute("data-slide", String(i)); });

    var signOut = document.getElementById("profileSignOutBtn");
    if (signOut) signOut.textContent = "Reset demo";

    var badge = document.createElement("div");
    badge.className = "demo-badge";
    badge.setAttribute("role", "note");
    badge.textContent = "Demo · sample data";
    var style = document.createElement("style");
    style.textContent =
      ".demo-badge{position:fixed;left:50%;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);" +
      "z-index:5;padding:4px 10px;border-radius:999px;background:rgba(20,20,20,.72);color:#fff;" +
      "font:500 11px/1.4 Poppins,system-ui,sans-serif;letter-spacing:.02em;pointer-events:none;}" +
      "body.log-mode .demo-badge,body.profile-mode .demo-badge{display:none;}";
    document.head.appendChild(style);
    document.body.appendChild(badge);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", patchDom_);
  else patchDom_();

  window.DEMO_MODE = true;
  window.BNEXT_DEMO = {
    targetPoints: TARGET_POINTS,
    categories: ["Spiritual", "Relationship", "Others"],
    deadlineIso: db.deadlineIso,
    auth: { idToken: "demo", email: DEMO_ME.email, name: DEMO_ME.username, picture: "", userId: DEMO_ME.userId, exp: 0 },
    api: { list: list, profile: profile, write: write },
    reset: reset
  };
})();
