/* Serenly concept demo — vanilla JS. Fictional sample data throughout. */
(function () {
  "use strict";

  /* ---------- scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- quiz data ---------- */
  var TRAITS = ["Warmth", "Depth", "Ambition", "Play", "Calm"];
  var scores = { Warmth: 12, Depth: 12, Ambition: 12, Play: 12, Calm: 12 };

  var QUESTIONS = [
    {
      q: "Your ideal first date?",
      options: [
        { t: "A long walk that turns into dinner", add: { Warmth: 16, Depth: 10 } },
        { t: "A gallery, then debating art over wine", add: { Depth: 16, Play: 8 } },
        { t: "Cooking together, badly, laughing throughout", add: { Warmth: 12, Play: 16 } },
        { t: "A sunrise hike, coffee at the top", add: { Ambition: 14, Calm: 12 } }
      ]
    },
    {
      q: "In a relationship, you are the one who…",
      options: [
        { t: "Remembers the small things", add: { Warmth: 18, Calm: 6 } },
        { t: "Asks the hard questions, kindly", add: { Depth: 18, Warmth: 6 } },
        { t: "Plans the adventures", add: { Ambition: 14, Play: 12 } },
        { t: "Keeps things steady when life gets loud", add: { Calm: 18, Warmth: 6 } }
      ]
    },
    {
      q: "Pick the message you'd most love to receive:",
      options: [
        { t: "\u201CSaw this and thought of you.\u201D", add: { Warmth: 16, Depth: 6 } },
        { t: "\u201CTell me the long version.\u201D", add: { Depth: 18, Calm: 6 } },
        { t: "\u201CBooked it. Pack a bag.\u201D", add: { Ambition: 12, Play: 16 } },
        { t: "\u201CNo rush. I'm here.\u201D", add: { Calm: 16, Warmth: 10 } }
      ]
    },
    {
      q: "Your friends would describe you as…",
      options: [
        { t: "The warm one", add: { Warmth: 18, Play: 4 } },
        { t: "The deep thinker", add: { Depth: 18, Calm: 6 } },
        { t: "The driven one", add: { Ambition: 18, Depth: 4 } },
        { t: "The calm in the storm", add: { Calm: 18, Warmth: 6 } },
        { t: "The spark", add: { Play: 18, Warmth: 6 } }
      ]
    },
    {
      q: "What ends a connection fastest for you?",
      options: [
        { t: "Ghosting. Just say you're not feeling it", add: { Warmth: 10, Depth: 12 } },
        { t: "Small talk that never goes anywhere", add: { Depth: 18, Play: 4 } },
        { t: "Flakiness and cancelled plans", add: { Ambition: 14, Calm: 8 } },
        { t: "Drama for its own sake", add: { Calm: 16, Warmth: 6 } }
      ]
    },
    {
      q: "Love, to you, is mostly…",
      options: [
        { t: "Being chosen, every day", add: { Warmth: 18, Depth: 6 } },
        { t: "Being truly known", add: { Depth: 18, Warmth: 6 } },
        { t: "Building something together", add: { Ambition: 16, Warmth: 6 } },
        { t: "Peace", add: { Calm: 18, Depth: 6 } },
        { t: "Laughter", add: { Play: 18, Warmth: 4 } }
      ]
    }
  ];

  var ACCURACY_START = 38, ACCURACY_STEP = 9;
  var NOTES = [
    "Answer to sharpen your matches.",
    "Good — your first trait signal is in.",
    "Your profile is taking shape.",
    "Halfway. Matches are getting noticeably sharper.",
    "Strong signal now. Almost there.",
    "One more and your first match unlocks.",
    "Starter quiz complete."
  ];

  var qIndex = 0, accuracy = ACCURACY_START;
  var quizQ = document.getElementById("quizQuestion");
  var quizOpts = document.getElementById("quizOptions");
  var stepLabel = document.getElementById("quizStepLabel");
  var accPct = document.getElementById("accuracyPct");
  var accBar = document.getElementById("accuracyBar");
  var accNote = document.getElementById("accuracyNote");
  var traitPanel = document.getElementById("traitPanel");

  function renderTraits() {
    traitPanel.innerHTML = "";
    TRAITS.forEach(function (name) {
      var row = document.createElement("div");
      row.className = "trait-row";
      var pct = Math.min(98, Math.round(scores[name]));
      row.innerHTML = "<span>" + name + "</span>" +
        "<div class='meter'><i style='width:" + pct + "%'></i></div>" +
        "<b>" + pct + "</b>";
      traitPanel.appendChild(row);
    });
  }

  function renderAccuracy() {
    accPct.textContent = accuracy + "%";
    accBar.style.width = accuracy + "%";
    accNote.textContent = NOTES[Math.min(qIndex + 1, NOTES.length - 1)];
  }

  function renderQuestion() {
    var item = QUESTIONS[qIndex];
    stepLabel.textContent = "Question " + (qIndex + 1) + " of " + QUESTIONS.length;
    quizQ.textContent = item.q;
    quizOpts.innerHTML = "";
    item.options.forEach(function (opt) {
      var b = document.createElement("button");
      b.className = "quiz-opt";
      b.type = "button";
      b.textContent = opt.t;
      b.addEventListener("click", function () {
        b.classList.add("picked");
        answer(opt);
      });
      quizOpts.appendChild(b);
    });
  }

  function answer(opt) {
    Object.keys(opt.add).forEach(function (k) { scores[k] += opt.add[k]; });
    accuracy = Math.min(92, accuracy + ACCURACY_STEP);
    qIndex++;
    renderTraits();
    renderAccuracy();
    var buttons = quizOpts.querySelectorAll("button");
    buttons.forEach(function (b) { b.disabled = true; });
    setTimeout(function () {
      if (qIndex < QUESTIONS.length) { renderQuestion(); }
      else { buildMatch(); showScreen("screen-match"); }
    }, 420);
  }

  /* ---------- match screen ---------- */
  function sortedTraits() {
    return TRAITS.slice().sort(function (a, b) { return scores[b] - scores[a]; });
  }

  var WATCHOUTS = {
    Warmth: "Maya recharges alone after big weeks — give her the quiet Sunday, not the surprise party.",
    Depth: "Maya skims small talk fast. Skip the weather; she will meet you at the deep end.",
    Ambition: "You plan; Maya improvises. Decide early who books dinner.",
    Play: "Maya takes some things seriously that you would laugh off. Ask before you tease.",
    Calm: "Maya moves fast when she is sure. Your pace is slower — name it early, it works."
  };

  var PROMPT_TEMPLATES = [
    { label: "My answers say…", text: "…that I plan trips like quests and still cancel everything for a really good book." },
    { label: "Two truths and a lie", text: "I have run a marathon, I make my own pasta, I once cried at an airport goodbye that wasn't mine." },
    { label: "The way to my heart", text: "Ask me the long version of anything. Then actually listen to it." }
  ];

  function buildMatch() {
    var ranked = sortedTraits();
    var top = ranked.slice(0, 3);
    var lowest = ranked[ranked.length - 1];
    document.getElementById("finalAccuracy").textContent = accuracy + "%";
    var ul = document.getElementById("sharedTraits");
    ul.innerHTML = "";
    top.forEach(function (name, i) {
      var li = document.createElement("li");
      var pct = Math.max(74, Math.min(96, Math.round(scores[name]) - i * 4));
      li.innerHTML = "<span>" + name + " — you answer alike</span><b>" + pct + "%</b>";
      ul.appendChild(li);
    });
    document.getElementById("watchOut").innerHTML =
      "<strong>Watch-out:</strong> " + WATCHOUTS[lowest];
    var pl = document.getElementById("promptList");
    pl.innerHTML = "";
    PROMPT_TEMPLATES.forEach(function (p) {
      var d = document.createElement("div");
      d.className = "prompt";
      d.innerHTML = "<p class='p-label'>" + p.label + "</p><p>" + p.text + "</p>";
      pl.appendChild(d);
    });
    var lead = top[0].toLowerCase();
    document.getElementById("chatSharedLine").textContent =
      "you share " + lead + ", depth and a no-ghosting rule";
    document.getElementById("openerChip").textContent =
      "\u201CYour " + lead + " answers matched mine almost line for line — especially the one about the long version. So: tell me the long version of your last trip.\u201D";
  }

  /* ---------- screen navigation ---------- */
  function showScreen(id) {
    document.querySelectorAll(".screen").forEach(function (s) {
      s.classList.toggle("is-active", s.id === id);
    });
    var phone = document.getElementById("phone");
    var y = phone.getBoundingClientRect().top + window.pageYOffset - 80;
    window.scrollTo({ top: y, behavior: "smooth" });
  }

  document.getElementById("toVerifyBtn").addEventListener("click", function () {
    showScreen("screen-verify");
  });
  document.getElementById("verifyLaterBtn").addEventListener("click", function () {
    document.getElementById("verifyNote").textContent =
      "No problem — your match is saved. Verify any time to unlock the conversation.";
    showScreen("screen-match");
  });

  /* ---------- verification simulation ---------- */
  var verifyBtn = document.getElementById("verifyBtn");
  var verified = false;
  verifyBtn.addEventListener("click", function () {
    if (verified) { showScreen("screen-chat"); return; }
    verifyBtn.disabled = true;
    verifyBtn.textContent = "Verifying…";
    var bar = document.getElementById("verifyBar");
    var steps = ["vStep1", "vStep2", "vStep3"];
    bar.style.transition = "width 2.1s cubic-bezier(.22,1,.36,1)";
    bar.style.width = "100%";
    steps.forEach(function (id, i) {
      setTimeout(function () { document.getElementById(id).classList.add("done"); }, 650 * (i + 1));
    });
    setTimeout(function () {
      document.getElementById("verifyIcon").classList.add("done");
      document.getElementById("matchVerifiedBadge").hidden = false;
      verified = true;
      verifyBtn.textContent = "Verified — say hello";
      verifyBtn.disabled = false;
    }, 2250);
  });

  /* ---------- chat ---------- */
  var chatLog = document.getElementById("chatLog");
  var chatForm = document.getElementById("chatForm");
  var chatInput = document.getElementById("chatInput");
  var openerChip = document.getElementById("openerChip");
  var replied = false;

  function addBubble(text, who) {
    var d = document.createElement("div");
    d.className = "bubble " + who;
    d.textContent = text;
    chatLog.appendChild(d);
    return d;
  }

  function mayaReply() {
    if (replied) return;
    replied = true;
    var typing = addBubble("Maya is typing…", "them typing");
    setTimeout(function () {
      typing.remove();
      addBubble("Okay, that is already the best first message I have had on any app. The long version: three weeks, one broken-down car, and a village wedding we were not invited to but somehow catered. Your turn — and no short version allowed.", "them");
    }, 1400);
  }

  function sendMessage(text) {
    var clean = text.trim();
    if (!clean) return;
    if (clean.toLowerCase() === "hey" || clean.toLowerCase() === "hi") {
      addBubble("Serenly blocked that one — \"hey\" is already taken. Try a real sentence.", "them typing");
      return;
    }
    addBubble(clean, "me");
    chatInput.value = "";
    setTimeout(mayaReply, 500);
  }

  openerChip.addEventListener("click", function () {
    openerChip.disabled = true;
    sendMessage(openerChip.textContent.replace(/[\u201C\u201D]/g, ""));
  });
  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    sendMessage(chatInput.value);
  });

  /* ---------- init ---------- */
  renderTraits();
  renderAccuracy();
  renderQuestion();
})();
