/* Serenly v2 concept demo — vanilla JS. Fictional sample data throughout.
   Flow: splash → phone → code → quiz → photos → discovery → match → verify → chat.
   Patterns: Hinge (one question/screen, black pill pinned low, prompt cards),
   Tinder (counters, full-screen card, circular actions, match celebration),
   Bumble ("things in common" card, learning toasts). */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

  /* ---------- scroll reveal (landing) ---------- */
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

  /* ---------- screen navigation ---------- */
  function showScreen(id) {
    document.querySelectorAll(".screen").forEach(function (s) {
      s.classList.toggle("is-active", s.id === id);
    });
    var phone = $("phone");
    var y = phone.getBoundingClientRect().top + window.pageYOffset - 70;
    if (Math.abs(window.pageYOffset - y) > 40) {
      window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
    }
  }

  /* ---------- splash → phone ---------- */
  $("splashCreate").addEventListener("click", function () { showScreen("screen-phone"); });
  $("splashSignin").addEventListener("click", function () { showScreen("screen-phone"); });

  /* ---------- phone ---------- */
  var phoneInput = $("phoneInput"), phoneNext = $("phoneNext");
  phoneInput.addEventListener("input", function () {
    phoneNext.disabled = phoneInput.value.replace(/\D/g, "").length < 7;
  });
  phoneNext.addEventListener("click", function () {
    $("codeSentTo").textContent = "+44 " + phoneInput.value.trim();
    showScreen("screen-code");
    var first = document.querySelector(".code-box");
    if (first) first.focus();
  });
  $("phoneBack").addEventListener("click", function () { showScreen("screen-splash"); });

  /* ---------- code (Tinder counter pattern: "Next n/6") ---------- */
  var codeBoxes = Array.prototype.slice.call(document.querySelectorAll(".code-box"));
  var codeNext = $("codeNext"), codeCounter = $("codeCounter");
  function codeCount() {
    return codeBoxes.filter(function (b) { return b.value.trim() !== ""; }).length;
  }
  function refreshCode() {
    var n = codeCount();
    codeCounter.textContent = "Next " + n + "/6";
    codeNext.disabled = n < 6;
  }
  codeBoxes.forEach(function (box, i) {
    box.addEventListener("input", function () {
      box.value = box.value.replace(/\D/g, "").slice(0, 1);
      if (box.value && i < codeBoxes.length - 1) codeBoxes[i + 1].focus();
      refreshCode();
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Backspace" && !box.value && i > 0) codeBoxes[i - 1].focus();
    });
  });
  codeNext.addEventListener("click", function () { showScreen("screen-quiz"); });
  $("codeBack").addEventListener("click", function () { showScreen("screen-phone"); });
  $("codeResend").addEventListener("click", function (e) {
    e.preventDefault();
    codeBoxes.forEach(function (b) { b.value = ""; });
    refreshCode();
    codeBoxes[0].focus();
  });
  refreshCode();

  /* ---------- quiz data ---------- */
  var TRAITS = ["Warmth", "Depth", "Ambition", "Play", "Calm"];
  var BASE = 12;
  var scores = { Warmth: BASE, Depth: BASE, Ambition: BASE, Play: BASE, Calm: BASE };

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

  var NOTES = [
    "Answer to sharpen your matches.",
    "Good — your first trait signal is in.",
    "Your profile is taking shape.",
    "Halfway. Matches are getting noticeably sharper.",
    "Strong signal now. Almost there.",
    "One more and your photos unlock your first batch.",
    "Starter quiz complete."
  ];

  var qIndex = 0, currentPick = null, picks = [];
  var quizQ = $("quizQuestion"), quizOpts = $("quizOptions"),
      quizCounter = $("quizCounter"), quizNext = $("quizNext"),
      accPct = $("accPct"), accBar = $("accBar"), accNote = $("accNote"),
      traitBars = $("traitBars"), quizSegs = $("quizSegs").children;

  function answeredCount() { return picks.filter(Boolean).length; }
  function accuracy() { return Math.min(92, 38 + answeredCount() * 9); }

  function renderTraits() {
    traitBars.innerHTML = "";
    TRAITS.forEach(function (name) {
      var pct = Math.min(98, Math.round(scores[name]));
      var row = document.createElement("div");
      row.className = "trait-row";
      row.innerHTML = "<span>" + name + "</span>" +
        "<div class='meter'><i style='width:" + pct + "%'></i></div><b>" + pct + "</b>";
      traitBars.appendChild(row);
    });
    var a = accuracy();
    accPct.textContent = a + "%";
    accBar.style.width = a + "%";
    accNote.textContent = NOTES[Math.min(answeredCount(), NOTES.length - 1)];
    for (var i = 0; i < quizSegs.length; i++) {
      quizSegs[i].classList.toggle("done", !!picks[i]);
    }
  }

  function applyAdd(add, sign) {
    Object.keys(add).forEach(function (k) { scores[k] += sign * add[k]; });
  }

  function renderQuestion() {
    var item = QUESTIONS[qIndex];
    currentPick = picks[qIndex] || null;
    quizCounter.textContent = "Question " + (qIndex + 1) + " of " + QUESTIONS.length;
    quizQ.textContent = item.q;
    quizOpts.innerHTML = "";
    item.options.forEach(function (opt) {
      var b = document.createElement("button");
      b.className = "opt" + (opt === currentPick ? " selected" : "");
      b.type = "button";
      b.innerHTML = "<span class='radio' aria-hidden='true'></span><span>" + opt.t + "</span>";
      b.addEventListener("click", function () {
        if (currentPick === opt) return;
        if (currentPick) applyAdd(currentPick.add, -1);
        currentPick = opt;
        picks[qIndex] = opt;
        applyAdd(opt.add, 1);
        quizOpts.querySelectorAll(".opt").forEach(function (o) { o.classList.remove("selected"); });
        b.classList.add("selected");
        quizNext.disabled = false;
        renderTraits();
      });
      quizOpts.appendChild(b);
    });
    quizNext.disabled = !currentPick;
    quizNext.textContent = qIndex === QUESTIONS.length - 1 ? "See my batch" : "Next";
    renderTraits();
  }

  quizNext.addEventListener("click", function () {
    if (!currentPick) return;
    qIndex++;
    if (qIndex < QUESTIONS.length) { renderQuestion(); }
    else { showScreen("screen-photos"); }
  });
  $("quizBack").addEventListener("click", function () {
    if (qIndex > 0) {
      qIndex--;
      renderQuestion();
    } else { showScreen("screen-code"); }
  });

  function sortedTraits() {
    return TRAITS.slice().sort(function (a, b) { return scores[b] - scores[a]; });
  }
  function traitPct(name, offset) {
    return Math.max(72, Math.min(97, Math.round(scores[name]) - (offset || 0)));
  }

  /* ---------- photos (Hinge 6-tile grid, Bumble numbering) ---------- */
  var TILE_GRADS = [
    "linear-gradient(140deg,#C97B63,#8A4B6E)", "linear-gradient(140deg,#A98F68,#3E5C5A)",
    "linear-gradient(140deg,#8A4B6E,#3A142C)", "linear-gradient(140deg,#D9A05B,#B5542D)",
    "linear-gradient(140deg,#5B7A99,#2E4057)", "linear-gradient(140deg,#7A9E7E,#3E5C48)"
  ];
  var FACE_SVG = "<svg class='tile-face' viewBox='0 0 60 60' aria-hidden='true'><circle cx='30' cy='24' r='11' fill='rgba(255,248,243,.9)'/><path d='M8 56c3-13 12-19 22-19s19 6 22 19z' fill='rgba(255,248,243,.9)'/></svg>";
  var photoGrid = $("photoGrid"), photosNext = $("photosNext"),
      photosCounter = $("photosCounter"), photosHint = $("photosHint");
  var filledCount = 0;
  for (var t = 0; t < 6; t++) {
    (function (idx) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.setAttribute("aria-label", "Photo slot " + (idx + 1));
      tile.innerHTML = "+";
      tile.addEventListener("click", function () {
        if (tile.classList.contains("filled")) {
          tile.classList.remove("filled");
          tile.style.background = "";
          tile.innerHTML = "+";
          filledCount--;
        } else {
          tile.classList.add("filled");
          tile.style.background = TILE_GRADS[idx];
          tile.innerHTML = "<span class='tile-num'>" + (idx + 1) + "</span>" + FACE_SVG;
          filledCount++;
        }
        photosCounter.textContent = filledCount + " of 6 added";
        photosNext.disabled = filledCount < 3;
        photosHint.textContent = filledCount >= 3
          ? "That's enough to start. You can add the rest any time."
          : "Demo: tap tiles to add photos. You need at least 3 to continue.";
      });
      photoGrid.appendChild(tile);
    })(t);
  }
  photosNext.addEventListener("click", function () { showScreen("screen-discovery"); });
  $("photosBack").addEventListener("click", function () { showScreen("screen-quiz"); });

  /* ---------- people / discovery ---------- */
  var PEOPLE = [
    {
      key: "maya", name: "Maya", age: 29, initial: "M",
      meta: "Product designer · London · Looking for a life partner",
      artId: "discArtMaya", pct: 94, shared: 212,
      common: ["Warmth 92%", "Depth 88%", "No-ghosting rule", "Long walks", "Sunday markets"],
      prompts: [
        { label: "My answers say…", text: "…that I plan trips like quests and still cancel everything for a really good book." },
        { label: "Two truths and a lie", text: "I have run a marathon, I make my own pasta, I once cried at an airport goodbye that wasn't mine." },
        { label: "The way to my heart", text: "Ask me the long version of anything. Then actually listen to it." }
      ],
      watchouts: {
        Warmth: "Maya recharges alone after big weeks — give her the quiet Sunday, not the surprise party.",
        Depth: "Maya skims small talk fast. Skip the weather; she will meet you at the deep end.",
        Ambition: "You plan; Maya improvises. Decide early who books dinner.",
        Play: "Maya takes some things seriously that you would laugh off. Ask before you tease.",
        Calm: "Maya moves fast when she is sure. Your pace is slower — name it early, it works."
      },
      context: "You matched on <strong>Warmth</strong> — you both chose &ldquo;tell me the long version&rdquo;.",
      reply: "Okay, that is already the best first message I have had on any app. The long version: three weeks, one broken-down car, and a village wedding we were not invited to but somehow catered. Your turn — and no short version allowed."
    },
    {
      key: "jonas", name: "Jonas", age: 31, initial: "J",
      meta: "Architect · London · Looking for a life partner",
      artId: "discArtJonas", pct: 87, shared: 168,
      common: ["Calm 90%", "Depth 84%", "Night trains", "Cooking badly, joyfully"],
      prompts: [
        { label: "My answers say…", text: "…that Sunday is for markets, long lunches and absolutely no spreadsheets." },
        { label: "A perfect day", text: "Ferry to somewhere I can't pronounce, back by dark, phones in a drawer." },
        { label: "Green flags I look for", text: "Asks follow-up questions. Remembers the answer next time." }
      ],
      watchouts: {
        Warmth: "Jonas shows care in acts, not words — judge the doing, not the saying.",
        Depth: "Jonas needs one quiet hour a day. It is not about you; give it freely.",
        Ambition: "You chase goals out loud; Jonas moves quietly. His pace is real, just silent.",
        Play: "Jonas is drier than he looks. Half his jokes land a minute late — worth the wait.",
        Calm: "You both run calm — lovely, until nobody books anything. Alternate who plans."
      },
      context: "You matched on <strong>Calm</strong> — you both picked &ldquo;no rush, I'm here&rdquo;.",
      reply: "Ha — fair. The long version involves a night train and a stranger's wedding playlist. Ask me anything; I answer in full sentences."
    }
  ];

  var personIndex = 0, lastPersonIndex = -1, currentPerson = PEOPLE[0];
  var toastTimer = null;
  function toast(msg) {
    var el = $("discToast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }

  function renderPerson(p) {
    currentPerson = p;
    PEOPLE.forEach(function (other) {
      $(other.artId).hidden = other !== p;
    });
    $("discName").textContent = p.name + ", " + p.age;
    $("discMeta").textContent = p.meta;
    var chips = $("commonChips");
    chips.innerHTML = "";
    p.common.forEach(function (c) {
      var s = document.createElement("span");
      s.textContent = c;
      chips.appendChild(s);
    });
    var prompts = $("discPrompts");
    prompts.innerHTML = "";
    p.prompts.forEach(function (pr) {
      var d = document.createElement("div");
      d.className = "prompt-card";
      d.innerHTML = "<p class='p-label'>" + pr.label + "</p><p class='p-text'>" + pr.text + "</p>" +
        "<div class='p-actions'><button class='p-act' type='button' aria-label='Like this prompt'>&#10084;</button>" +
        "<button class='p-act' type='button' aria-label='Comment on this prompt'>&#9998;</button></div>";
      d.querySelectorAll(".p-act").forEach(function (btn) {
        btn.addEventListener("click", function () {
          toast("Noted — likes with a comment get roughly twice the replies here.");
        });
      });
      prompts.appendChild(d);
    });
    var align = $("alignBars");
    align.innerHTML = "";
    sortedTraits().slice(0, 3).forEach(function (name, i) {
      var pct = traitPct(name, i * 5 + (p.key === "jonas" ? 6 : 0));
      var row = document.createElement("div");
      row.className = "trait-row";
      row.innerHTML = "<span>" + name + "</span><div class='meter'><i style='width:" + pct + "%'></i></div><b>" + pct + "</b>";
      align.appendChild(row);
    });
    $("discScroll").scrollTop = 0;
  }

  function nextPerson() {
    lastPersonIndex = personIndex;
    personIndex = (personIndex + 1) % PEOPLE.length;
    renderPerson(PEOPLE[personIndex]);
  }

  $("btnPass").addEventListener("click", function () {
    nextPerson();
    toast("Passed. Your batch learns — fewer like " + PEOPLE[lastPersonIndex].name + ", more of what you keep.");
  });
  $("btnRewind").addEventListener("click", function () {
    if (lastPersonIndex >= 0 && lastPersonIndex !== personIndex) {
      personIndex = lastPersonIndex;
      lastPersonIndex = -1;
      renderPerson(PEOPLE[personIndex]);
      toast("Brought back. Second looks are allowed here.");
    } else {
      toast("Nothing to rewind yet.");
    }
  });
  $("btnStar").addEventListener("click", function () {
    toast("Super like sent — " + currentPerson.name + " sees your top shared trait first.");
  });
  $("btnLike").addEventListener("click", function () {
    buildMatch(currentPerson);
    showScreen("screen-match");
  });

  /* ---------- match celebration ---------- */
  var matchedPerson = PEOPLE[0];
  function buildMatch(p) {
    matchedPerson = p;
    var ranked = sortedTraits();
    var top = ranked.slice(0, 3);
    var lowest = ranked[ranked.length - 1];
    $("matchInit").textContent = p.initial;
    document.querySelector(".mp-them").classList.toggle("jonas", p.key === "jonas");
    $("matchName").textContent = "You and " + p.name;
    $("matchPct").textContent = p.pct + "%";
    $("matchBased").textContent = "match · based on " + p.shared + " shared questions · accuracy " + accuracy() + "%";
    var ul = $("whyList");
    ul.innerHTML = "";
    top.forEach(function (name, i) {
      var li = document.createElement("li");
      var pct = traitPct(name, i * 4 + (p.key === "jonas" ? 6 : 0));
      li.innerHTML = "<span>" + name + " — you answer alike</span><b>" + pct + "%</b>";
      ul.appendChild(li);
    });
    $("watchOut").innerHTML = "<strong>Watch-out:</strong> " + p.watchouts[lowest];
    var mp = $("matchPrompts");
    mp.innerHTML = "";
    p.prompts.forEach(function (pr) {
      var d = document.createElement("div");
      d.className = "prompt-card";
      d.innerHTML = "<p class='p-label'>" + pr.label + "</p><p class='p-text'>" + pr.text + "</p>";
      mp.appendChild(d);
    });
    $("verifyWho").textContent = p.name;
  }

  $("matchKeep").addEventListener("click", function () { showScreen("screen-discovery"); });

  /* ---------- verification (oval selfie, purple accent) ---------- */
  var verified = false, verifying = false;
  var verifyBtn = $("verifyBtn");
  $("matchSayHello").addEventListener("click", function () {
    if (verified) { openChat(); }
    else { showScreen("screen-verify"); }
  });
  $("verifyBack").addEventListener("click", function () { showScreen("screen-match"); });
  $("verifyLater").addEventListener("click", function () {
    $("verifyNote").textContent = "No problem — your match is saved. Verify any time to unlock the conversation.";
    showScreen("screen-match");
  });
  verifyBtn.addEventListener("click", function () {
    if (verified) { openChat(); return; }
    if (verifying) return;
    verifying = true;
    verifyBtn.disabled = true;
    verifyBtn.textContent = "Scanning…";
    var status = $("ovalStatus");
    var steps = ["vStep1", "vStep2", "vStep3"];
    status.textContent = "I'm ready — hold still";
    setTimeout(function () { status.textContent = "Move a little closer"; }, 700);
    setTimeout(function () {
      status.textContent = "Hold steady";
      $(steps[0]).classList.add("done");
    }, 1400);
    setTimeout(function () { $(steps[1]).classList.add("done"); }, 2000);
    setTimeout(function () {
      $(steps[2]).classList.add("done");
      $("ovalFrame").classList.add("done");
      $("verifyBadge").hidden = false;
      status.textContent = "Face scanned — liveness proven. You're verified.";
      verified = true;
      verifying = false;
      verifyBtn.disabled = false;
      verifyBtn.textContent = "Continue to chat";
      verifyBtn.classList.remove("btn-purple");
      verifyBtn.classList.add("btn-dark");
    }, 2600);
  });

  /* ---------- chat ---------- */
  var chatLog = $("chatLog"), chatForm = $("chatForm"), chatInput = $("chatInput");
  var chatOpened = false, replied = false;

  function addBubble(text, who) {
    var d = document.createElement("div");
    d.className = "bubble " + who;
    d.innerHTML = text;
    chatLog.appendChild(d);
    chatLog.scrollTop = chatLog.scrollHeight;
    return d;
  }

  function openChat() {
    var p = matchedPerson;
    $("chatAvatar").textContent = p.initial;
    $("chatAvatar").classList.toggle("jonas", p.key === "jonas");
    $("chatName").textContent = p.name;
    $("chatSub").textContent = p.pct + "% match · based on " + p.shared + " shared questions";
    $("chatContext").innerHTML = p.context +
      " <strong>The Serenly rule:</strong> your first message must be unique across the whole app — &ldquo;hey&rdquo; was taken in 2026.";
    var chips = $("openerChips");
    chips.innerHTML = "";
    var topTrait = sortedTraits()[0];
    var openers = [
      "Your " + topTrait.toLowerCase() + " answers matched mine almost line for line — especially the one about the long version. So: tell me the long version of your last trip.",
      "We scored " + p.pct + "% and the watch-out says one of us has to book dinner. I'm volunteering — but you pick the place.",
      "Your prompt about the long version got me. What's the story you tell when nobody's in a hurry?"
    ];
    openers.forEach(function (text) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "opener-chip";
      b.textContent = "\u201C" + text + "\u201D";
      b.addEventListener("click", function () {
        b.disabled = true;
        sendMessage(text);
      });
      chips.appendChild(b);
    });
    showScreen("screen-chat");
    if (!chatOpened) {
      chatOpened = true;
      addBubble("You matched with " + p.name + ". Say the real thing — openers here are one of a kind.", "system");
    }
  }
  $("chatBack").addEventListener("click", function () { showScreen("screen-match"); });

  var BLOCKED = ["hey", "hi", "hello", "hey there", "hiya", "heyy", "hi there"];
  function isBlocked(text) {
    var clean = text.trim().toLowerCase().replace(/[!.,\s]+$/, "");
    return BLOCKED.indexOf(clean) !== -1 || clean.length < 3;
  }

  function themReply() {
    if (replied) return;
    replied = true;
    var typing = addBubble(matchedPerson.name + " is typing…", "typing");
    setTimeout(function () {
      typing.remove();
      addBubble(matchedPerson.reply, "them");
    }, 1500);
  }

  function sendMessage(text) {
    var clean = (text || "").trim();
    if (!clean) return;
    if (isBlocked(clean)) {
      addBubble("Serenly blocked that one — &ldquo;hey&rdquo; is already taken, and openers under a sentence don't land here. Try the real thing.", "system");
      return;
    }
    addBubble(clean.replace(/</g, "&lt;"), "me");
    chatInput.value = "";
    setTimeout(themReply, 500);
  }

  chatForm.addEventListener("submit", function (e) {
    e.preventDefault();
    sendMessage(chatInput.value);
  });

  /* ---------- init ---------- */
  renderQuestion();
  renderPerson(PEOPLE[0]);
  buildMatch(PEOPLE[0]);
})();
