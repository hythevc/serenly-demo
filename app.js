/* Serenly v4 concept demo — vanilla JS. Fictional sample data throughout.
   Coded from Figma "Serenly — App & Web Design" (parity rebuild + phase 2, 11 Dec 2026):
   frames 01-16 + 06b/06c/07b, tokens bound in the file, photography per the
   art-direction board (all imagery self-hosted under assets/img — F2).
   Flow: splash → phone → code → quiz → PHOTOS → first-match finale → discovery
   (Maya / Elena / Sofia / Jonas, league lens, prompt scroll) → profile / daily →
   match (07 Maya, 07b Daniel & Sofia) → verify → chat.
   v4 fixes from the e2e feedback log: F1 photo stage routed into the flow;
   F2 fonts + photos self-hosted; F3 code error persists until the user acts.
   Motion per the Figma 60fps-format spec panels (quiz reward spring response .48
   ζ1.0; discovery drag response .45 ζ0.9, rubber-band 0.35 past 140pt; match
   photos response .53 ζ0.93; paywall sheet response .47 ζ1.0), with reference
   implementations adapted from UI Moments (MIT, guanmo-ai/ui-moments): its
   analytic damped spring + rubber-band + drag arbitration (interaction.mjs),
   Like Burst (actions), Code Shake (actions), Plan Picker (inputs). */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }
  function clamp(v, min, max) { return Math.min(max, Math.max(min, v)); }
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
  function motionOK() { return !RM.matches; }
  var IMG = "assets/img/";

  /* ---------- spring engine (adapted from UI Moments interaction.mjs, MIT) ----------
     Analytic damped spring: samples from the CURRENT value, inherits velocity,
     interruptible at any frame — the apple-design rule the Figma specs cite. */
  function springValue(initial, paint) {
    var value = initial.slice(), frame = 0;
    function stop() { cancelAnimationFrame(frame); frame = 0; }
    function set(next) { stop(); value = next.slice(); paint(value); }
    function to(target, velocity) {
      stop();
      velocity = velocity || [];
      if (!motionOK()) { set(target); return; }
      var from = value.slice(), start = performance.now();
      function tick(now) {
        var t = Math.max(0, now - start) / 1000;
        if (!motionOK() || t >= 0.48) { set(target); return; }
        var decay = Math.exp(-15 * t), cos = Math.cos(13 * t), sin = Math.sin(13 * t);
        value = target.map(function (end, i) {
          var d = from[i] - end;
          var v = clamp(velocity[i] || 0, -1100, 1100);
          return end + decay * (d * cos + (v + 15 * d) / 13 * sin);
        });
        paint(value);
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    return { get value() { return value; }, set: set, to: to, stop: stop };
  }
  /* rubber-band boundary resistance (UI Moments interaction.mjs, MIT) */
  function rubberBand(value, min, max, limit) {
    limit = limit || 28;
    var edge = clamp(value, min, max);
    var excess = (value - edge) * 0.35;
    return edge + excess / (1 + Math.abs(excess) / limit);
  }
  /* simple tween for count-ups (ease-out, per Figma specs) */
  function countUp(el, from, to, dur, suffix) {
    suffix = suffix || "%";
    if (!motionOK()) { el.textContent = to + suffix; return; }
    var start = performance.now();
    (function tick(now) {
      var t = clamp((now - start) / dur, 0, 1);
      var eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(from + (to - from) * eased) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    })(start);
  }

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
  var splashPlayed = false;
  function showScreen(id) {
    document.querySelectorAll(".screen").forEach(function (s) {
      s.classList.toggle("is-active", s.id === id);
    });
    if (id === "screen-splash" && !splashPlayed) { splashPlayed = true; playSplash(); }
    if (id === "screen-match") playMatchChoreo();
    if (!showScreen.seen) { showScreen.seen = true; return; } /* never yank the page on first load — the hero comes first */
    var phone = $("phone");
    var y = phone.getBoundingClientRect().top + window.pageYOffset - 70;
    if (Math.abs(window.pageYOffset - y) > 40) {
      window.scrollTo({ top: Math.max(0, y), behavior: motionOK() ? "smooth" : "auto" });
    }
  }

  /* ---------- splash entrance (Figma spec: motif bars sweep, stagger 80ms, spring family) ---------- */
  function playSplash() {
    document.querySelectorAll(".motif-bar").forEach(function (bar, i) {
      var target = parseFloat(bar.getAttribute("data-w")) || 0;
      if (!motionOK()) { bar.style.width = target + "%"; return; }
      var start = performance.now() + 260 + i * 80;
      (function tick(now) {
        var t = clamp((now - start) / 520, 0, 1);
        if (t > 0) {
          var eased = 1 - Math.pow(1 - t, 3);
          bar.style.width = (target * eased) + "%";
        }
        if (t < 1) requestAnimationFrame(tick);
      })(performance.now());
    });
  }

  /* ---------- splash → phone ---------- */
  $("splashCreate").addEventListener("click", function () { showScreen("screen-phone"); });
  $("splashSignin").addEventListener("click", function () { showScreen("screen-phone"); });

  /* ---------- phone ---------- */
  /* UK display format: +44 drops the trunk 0, then 4-3-3 grouping
     (07123456789 -> "+44 7123 456789"). Tolerates a typed +44 / 44 prefix. */
  function formatUKNumber(raw) {
    var digits = String(raw).replace(/\D/g, "");
    var national = digits;
    if (digits.indexOf("44") === 0 && digits.length > 10) national = digits.slice(2);
    else if (digits.charAt(0) === "0") national = digits.slice(1);
    if (!national) return "+44";
    var grouped = national.length > 4 ? national.slice(0, 4) + " " + national.slice(4) : national;
    return "+44 " + grouped;
  }
  var phoneInput = $("phoneInput"), phoneNext = $("phoneNext");
  phoneInput.addEventListener("input", function () {
    phoneNext.disabled = phoneInput.value.replace(/\D/g, "").length < 7;
  });
  phoneNext.addEventListener("click", function () {
    $("codeSentTo").textContent = formatUKNumber(phoneInput.value);
    showScreen("screen-code");
    startResendTimer();
    var first = document.querySelector(".code-box");
    if (first) first.focus();
  });
  $("phoneBack").addEventListener("click", function () { showScreen("screen-splash"); });

  /* ---------- code (Figma 03 state set + Code Shake, UI Moments) ----------
     F3: the error state PERSISTS — message, digits and red boxes stay until
     the user edits a digit or resends. Nothing self-erases. */
  var codeBoxes = Array.prototype.slice.call(document.querySelectorAll(".code-box"));
  var codeNext = $("codeNext"), codeCounter = $("codeCounter"),
      codeRow = $("codeBoxes"), codeMsg = $("codeMsg");
  var codeState = "", resendTimer = null, resendLeft = 0;

  function codeCount() { return codeBoxes.filter(function (b) { return b.value.trim() !== ""; }).length; }
  function refreshCode() {
    var n = codeCount();
    codeCounter.textContent = "Next " + n + "/6";
    codeNext.disabled = n < 6 || codeState === "error" || codeState === "success";
    codeBoxes.forEach(function (b) {
      if (codeState === "error") b.setAttribute("aria-invalid", "true");
      else b.removeAttribute("aria-invalid");
    });
  }
  function setCodeState(state, msg) {
    codeState = state;
    codeRow.classList.toggle("is-error", state === "error");
    codeRow.classList.toggle("is-success", state === "success");
    codeMsg.className = "code-msg" + (state ? " " + state : "");
    codeMsg.textContent = msg || "";
    refreshCode();
  }
  function startResendTimer() {
    clearInterval(resendTimer);
    resendLeft = 24;
    $("codeResendWrap").hidden = true;
    $("codeResendTimer").hidden = false;
    $("codeResendTimer").textContent = "Resend code in 0:24";
    resendTimer = setInterval(function () {
      resendLeft--;
      if (resendLeft <= 0) {
        clearInterval(resendTimer);
        $("codeResendWrap").hidden = false;
        $("codeResendTimer").hidden = true;
      } else {
        $("codeResendTimer").textContent = "Resend code in 0:" + (resendLeft < 10 ? "0" : "") + resendLeft;
      }
    }, 1000);
  }
  function fillCode(start, digits) {
    digits.split("").forEach(function (d, off) {
      if (codeBoxes[start + off]) codeBoxes[start + off].value = d;
    });
    var next = Math.min(codeBoxes.length - 1, start + digits.length);
    codeBoxes[next].focus();
    if (codeState) setCodeState("", "");
    refreshCode();
  }
  codeBoxes.forEach(function (box, i) {
    /* OTP pattern: focusing a box selects its digit, so typing replaces it
       (a full maxlength=1 box otherwise swallows the keystroke silently) */
    box.addEventListener("focus", function () { box.select(); });
    box.addEventListener("input", function () {
      var digits = box.value.replace(/\D/g, "");
      box.value = "";
      if (!digits) {
        /* deleting a digit also counts as acting on the error (F3) */
        if (codeState === "error") setCodeState("", "");
        refreshCode();
        return;
      }
      fillCode(i, digits.slice(0, codeBoxes.length - i));
    });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Backspace") {
        /* handled manually: deterministic in every browser, and it is the
           gesture that dismisses a persistent error (F3) */
        e.preventDefault();
        if (codeState === "error") setCodeState("", "");
        if (box.value) { box.value = ""; refreshCode(); }
        else if (i > 0) { codeBoxes[i - 1].value = ""; codeBoxes[i - 1].focus(); refreshCode(); }
      }
      if (e.key === "ArrowLeft" && i > 0) codeBoxes[i - 1].focus();
      if (e.key === "ArrowRight" && i < codeBoxes.length - 1) codeBoxes[i + 1].focus();
    });
    box.addEventListener("paste", function (e) {
      e.preventDefault();
      var text = (e.clipboardData || window.clipboardData).getData("text") || "";
      fillCode(i, text.replace(/\D/g, "").slice(0, codeBoxes.length - i));
    });
  });
  codeNext.addEventListener("click", function () {
    var value = codeBoxes.map(function (b) { return b.value; }).join("");
    if (value === "000000") {
      /* Code Shake (UI Moments) — then the error STAYS (F3) */
      setCodeState("error", "That code doesn't match. Check the text and try again.");
      if (motionOK()) {
        codeRow.animate([
          { transform: "translateX(0)" }, { transform: "translateX(-9px)" },
          { transform: "translateX(8px)" }, { transform: "translateX(-6px)" },
          { transform: "translateX(4px)" }, { transform: "translateX(0)" }
        ], { duration: 420, easing: "ease-out" });
      }
      codeBoxes[0].focus();
      codeBoxes[0].select();
      return;
    }
    /* success state (Figma 03 success frame): boxes light up staggered, then through */
    setCodeState("success", "Verified — welcome to Serenly.");
    if (motionOK()) {
      codeBoxes.forEach(function (box, i) {
        box.animate([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }],
          { duration: 320, delay: i * 60, easing: "ease-out" });
      });
    }
    setTimeout(function () { showScreen("screen-quiz"); }, motionOK() ? 700 : 60);
  });
  $("codeBack").addEventListener("click", function () { showScreen("screen-phone"); });
  $("codeResend").addEventListener("click", function (e) {
    e.preventDefault();
    codeBoxes.forEach(function (b) { b.value = ""; });
    setCodeState("", "");
    startResendTimer();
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
    "One more and your photos unlock your first match.",
    "Starter quiz complete."
  ];

  var qIndex = 0, currentPick = null, picks = [];
  var quizQ = $("quizQuestion"), quizOpts = $("quizOptions"),
      quizCounter = $("quizCounter"), quizNext = $("quizNext"),
      accPct = $("accPct"), accBar = $("accBar"), accNote = $("accNote"),
      traitBars = $("traitBars"), deltaChip = $("deltaChip"), quizStage = $("quizStage");

  /* trait bars are spring-driven (Figma quiz spec: sweep from CURRENT value,
     .spring(response: 0.48, dampingFraction: 1.0) — converted house spring) */
  var barSprings = {};
  var traitRows = {};
  function answeredCount() { return picks.filter(Boolean).length; }
  function accuracy() { return Math.min(92, 38 + answeredCount() * 9); }
  function traitPct(name) { return clamp(Math.round(scores[name]), 0, 98); }

  function buildTraitBars() {
    traitBars.innerHTML = "";
    TRAITS.forEach(function (name) {
      var row = document.createElement("div");
      row.className = "trait-row";
      row.innerHTML = "<span>" + name + "</span><div class='meter'><i></i></div><b>0</b>";
      traitBars.appendChild(row);
      traitRows[name] = row;
      var fill = row.querySelector("i"), num = row.querySelector("b");
      var spring = springValue([traitPct(name)], function (v) {
        fill.style.width = v[0] + "%";
        num.textContent = Math.round(v[0]);
      });
      spring.set([traitPct(name)]);
      barSprings[name] = spring;
    });
  }
  var accSpring = springValue([38], function (v) {
    accBar.style.width = v[0] + "%";
    accPct.textContent = Math.round(v[0]) + "%";
  });

  function refreshQuizMeta(animateAccFrom) {
    TRAITS.forEach(function (name) { barSprings[name].to([traitPct(name)]); });
    if (animateAccFrom !== undefined) {
      /* accuracy counts up over 450ms as part of the same choreographed group */
      var from = animateAccFrom, to = accuracy(), start = performance.now();
      if (!motionOK()) { accSpring.set([to]); }
      else {
        (function tick(now) {
          var t = clamp((now - start) / 450, 0, 1);
          var eased = 1 - Math.pow(1 - t, 3);
          var v = from + (to - from) * eased;
          accBar.style.width = v + "%";
          accPct.textContent = Math.round(v) + "%";
          if (t < 1) requestAnimationFrame(tick); else accSpring.set([to]);
        })(start);
      }
    } else {
      accSpring.set([accuracy()]);
    }
    accNote.textContent = NOTES[Math.min(answeredCount(), NOTES.length - 1)];
  }

  var chipTimer = null;
  function showDeltaChip(opt) {
    /* delta chip per Figma quiz spec: rise 8pt, fade 160ms, hold 900ms, out 240ms */
    var topTrait = null, topVal = -1;
    Object.keys(opt.add).forEach(function (k) {
      if (opt.add[k] > topVal) { topVal = opt.add[k]; topTrait = k; }
    });
    if (!topTrait) return;
    deltaChip.textContent = "+" + topVal + " " + topTrait;
    /* anchor the badge to the gaining trait's own row (CSS positions it in
       the gap above that row, clear of the bar) */
    var hostRow = traitRows[topTrait];
    if (hostRow) hostRow.appendChild(deltaChip);
    deltaChip.hidden = false;
    clearTimeout(chipTimer);
    if (motionOK()) {
      deltaChip.animate([
        { transform: "translateY(8px)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1 }
      ], { duration: 160, easing: "ease-out", fill: "forwards" });
      chipTimer = setTimeout(function () {
        deltaChip.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, fill: "forwards" })
          .onfinish = function () { deltaChip.hidden = true; };
      }, 900);
    } else {
      chipTimer = setTimeout(function () { deltaChip.hidden = true; }, 900);
    }
  }

  function applyAdd(add, sign) {
    Object.keys(add).forEach(function (k) { scores[k] += sign * add[k]; });
  }

  function renderQuestion(slide) {
    var item = QUESTIONS[qIndex];
    currentPick = picks[qIndex] || null;
    quizCounter.textContent = "Question " + (qIndex + 1) + " of " + QUESTIONS.length;
    quizQ.textContent = item.q;
    quizOpts.innerHTML = "";
    item.options.forEach(function (opt) {
      var b = document.createElement("button");
      b.className = "opt" + (opt === currentPick ? " selected" : "");
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", opt === currentPick ? "true" : "false");
      b.innerHTML = "<span class='radio' aria-hidden='true'></span><span>" + opt.t + "</span>";
      /* Figma spec: respond on pointer-down, never on release */
      b.addEventListener("pointerdown", function () {
        if (currentPick === opt) return;
        var accBefore = accuracy();
        if (currentPick) applyAdd(currentPick.add, -1);
        currentPick = opt;
        picks[qIndex] = opt;
        applyAdd(opt.add, 1);
        quizOpts.querySelectorAll(".opt").forEach(function (o) {
          o.classList.remove("selected");
          o.setAttribute("aria-checked", "false");
        });
        b.classList.add("selected");
        b.setAttribute("aria-checked", "true");
        quizNext.disabled = false;
        refreshQuizMeta(accBefore);
        showDeltaChip(opt);
      });
      quizOpts.appendChild(b);
    });
    quizNext.disabled = !currentPick;
    quizNext.textContent = qIndex === QUESTIONS.length - 1 ? "Add my photos" : "Next";
    if (slide && motionOK()) {
      quizStage.classList.remove("slide-in");
      void quizStage.offsetWidth;
      quizStage.classList.add("slide-in");
    }
    refreshQuizMeta();
  }

  function quizAdvance() {
    qIndex++;
    if (qIndex < QUESTIONS.length) { renderQuestion(true); }
    else { showScreen("screen-photos"); } /* F1: photos follow the quiz — always */
  }
  quizNext.addEventListener("click", function () { if (currentPick) quizAdvance(); });
  $("quizSkip").addEventListener("click", function () {
    /* Skip (Bumble pattern, Figma 04): advance without scoring */
    if (currentPick) { applyAdd(currentPick.add, -1); picks[qIndex] = null; currentPick = null; }
    quizAdvance();
  });
  $("quizBack").addEventListener("click", function () {
    if (qIndex > 0) { qIndex--; renderQuestion(false); }
    else { showScreen("screen-code"); }
  });

  function sortedTraits() {
    return TRAITS.slice().sort(function (a, b) { return scores[b] - scores[a]; });
  }
  function alignPct(name, offset) {
    return clamp(Math.round(scores[name]) - (offset || 0), 72, 97);
  }

  /* ---------- photos (Figma 05: empty / partial / complete coaching states) ----------
     Filled tiles carry the real demo set (the art-direction board's Maya set),
     exactly as frame 05 shows them — no gradient stand-ins. */
  var TILE_PHOTOS = ["maya-hero.jpg", "maya-running.jpg", "maya-food.jpg", "maya-travel.jpg", "maya-social.jpg", "maya-yoga.jpg"];
  var photoGrid = $("photoGrid"), photosNext = $("photosNext"),
      photosCounter = $("photosCounter"), photosHint = $("photosHint"),
      photosPraise = $("photosPraise"), photosCoach = $("photosCoach");
  var filledCount = 0;
  function refreshPhotos() {
    photosCounter.textContent = filledCount + " of 6 added";
    photosNext.disabled = filledCount < 3;
    photosPraise.hidden = filledCount !== 6;
    if (filledCount === 0) {
      photosCoach.textContent = "Six spots, faces first. Photo 1 is the face your matches see first — clear faces verify faster, and verified profiles get shown first.";
      photosHint.textContent = "Demo: tap tiles to add photos. You need at least 3 to continue.";
    } else if (filledCount < 3) {
      photosCoach.textContent = "Faces first — photo 1 is the face your matches see first. Face detected on " + filledCount + " so far.";
      photosHint.textContent = "Good start. " + (3 - filledCount) + " more to continue.";
    } else if (filledCount < 6) {
      photosCoach.textContent = "Faces first — photo 1 is the face your matches see first. Face detected on all " + filledCount + ".";
      photosHint.textContent = "That's enough to start. Add all six for the full effect.";
    } else {
      photosCoach.textContent = "All six in. Every face detected, every crop face-centred.";
      photosHint.textContent = "Complete — your first match is waiting.";
    }
  }
  for (var t = 0; t < 6; t++) {
    (function (idx) {
      var tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.setAttribute("aria-label", "Photo slot " + (idx + 1));
      tile.innerHTML = "<span class='tile-num'>" + (idx + 1) + "</span>+";
      tile.addEventListener("click", function () {
        if (tile.classList.contains("filled")) {
          tile.classList.remove("filled");
          tile.innerHTML = "<span class='tile-num'>" + (idx + 1) + "</span>+";
          filledCount--;
        } else {
          tile.classList.add("filled");
          tile.innerHTML = "<span class='tile-num'>" + (idx + 1) + "</span><img src='" + IMG + TILE_PHOTOS[idx] +
            "' alt=''><span class='tile-tick'>&#10003;</span>";
          filledCount++;
        }
        refreshPhotos();
      });
      photoGrid.appendChild(tile);
    })(t);
  }
  photosNext.addEventListener("click", function () { buildFinale(); showScreen("screen-finale"); });
  $("photosBack").addEventListener("click", function () { showScreen("screen-quiz"); });
  refreshPhotos();

  /* ---------- people / discovery (Figma 06 Maya, 06b Elena, 06c Sofia, Jonas) ---------- */
  var PEOPLE = [
    {
      key: "maya", name: "Maya", age: 29, initial: "M",
      meta: "Runners London · 2.1 mi away",
      profileMeta: "London · 2.1 mi away · Runners London",
      pct: 94, shared: 212, photo: "maya-hero.jpg",
      photos: ["maya-hero.jpg", "maya-running.jpg", "maya-food.jpg", "maya-travel.jpg", "maya-social.jpg", "maya-yoga.jpg"],
      attribution: "&#9829; Maya liked your Depth answers",
      likedTrait: "Depth",
      leagues: ["Runners", "Wine", "Readers", "Yoga"],
      primaryLeague: "Runners",
      common: ["Warmth", "Depth", "Slow Sundays"],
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
      openerCta: "Ask Maya about slow Sundays",
      context: "You matched on <strong>Warmth</strong> — you both chose &ldquo;tell me the long version&rdquo;.",
      reply: "Okay, that is already the best first message I have had on any app. The long version: three weeks, one broken-down car, and a village wedding we were not invited to but somehow catered. Your turn — and no short version allowed."
    },
    {
      key: "elena", name: "Elena", age: 31, initial: "E",
      meta: "Yoga · North London · 3.8 mi away",
      profileMeta: "North London · 3.8 mi away · Yoga teacher",
      pct: 92, shared: 196, photo: "elena-hero.jpg",
      photos: ["elena-hero.jpg", "elena-gym.jpg", "elena-food.jpg", "elena-social.jpg", "elena-travel.jpg", "elena-tennis.jpg"],
      attribution: "&#9829; Elena liked your Calm answers",
      likedTrait: "Calm",
      leagues: ["Yoga", "Gym", "Readers"],
      primaryLeague: "Yoga",
      common: ["Calm", "Depth", "Early mornings"],
      prompts: [
        { label: "My answers say…", text: "…that I am up before the city and completely unreachable after 9pm." },
        { label: "A perfect morning", text: "Sunrise practice, market flowers, coffee I did not have to queue for." },
        { label: "Green flags I look for", text: "Steady. Says the quiet thing out loud. Owns a houseplant and it is alive." }
      ],
      watchouts: {
        Warmth: "Elena warms slowly and stays. The first weeks are quiet, not cold.",
        Depth: "Elena thinks before she speaks — silence from her is processing, not distance.",
        Ambition: "Elena guards her mornings fiercely. Ambition that respects 6am wins her.",
        Play: "Elena's humour is dry and lands late. Give it a beat.",
        Calm: "You both run calm — lovely, until nobody books anything. Alternate who plans."
      },
      openerCta: "Ask Elena about sunrise starts",
      context: "You matched on <strong>Calm</strong> — you both picked &ldquo;no rush, I'm here&rdquo;.",
      reply: "That is a properly good first message. Sunrise starts: up at five, practice as the light comes in, then the market before the crowds. Tell me yours — the long version, obviously."
    },
    {
      key: "sofia", name: "Sofia", age: 28, initial: "S",
      meta: "Foodies · East London · 1.6 mi away",
      profileMeta: "East London · 1.6 mi away · Food writer",
      pct: 89, shared: 164, photo: "sofia-hero.jpg",
      /* the honest set from the art-direction board: 3 of 6 exist — never faked */
      photos: ["sofia-hero.jpg", "sofia-running.jpg", "sofia-food.jpg"],
      photosNote: "3 of 6 photos — Sofia is still adding hers.",
      attribution: "&#9829; Sofia liked your Play answers",
      likedTrait: "Play",
      leagues: ["Foodies", "Runners"],
      primaryLeague: "Foodies",
      common: ["Play", "Warmth", "Street food"],
      prompts: [
        { label: "My answers say…", text: "…that I plan holidays around markets and have a ranked list of London bakeries." },
        { label: "Two truths and a lie", text: "I review restaurants for a living, I have eaten breakfast in 14 countries, I can fold a dumpling in four seconds." },
        { label: "The way to my heart", text: "Take me somewhere with no menu translations and a queue of locals." }
      ],
      watchouts: {
        Warmth: "Sofia feeds people as a love language. You will be fed. Accept gracefully.",
        Depth: "Sofia goes deep through taste, not talk — cook with her and the conversation comes.",
        Ambition: "Sofia books the restaurant six weeks out. Spontaneity needs a reservation.",
        Play: "Sofia rates everything out of ten, including dates. It is affectionate. Mostly.",
        Calm: "Sofia's calendar is a tasting menu. Your calm will need to keep up at weekends."
      },
      openerCta: "Ask Sofia about the market crawl",
      context: "You matched on <strong>Play</strong> — you both chose &ldquo;laughter, every time&rdquo;.",
      reply: "Finally, someone who leads with food. The market crawl: four markets, one rule — never eat the first thing you see. It has never once survived contact with the first market. Your turn."
    },
    {
      key: "jonas", name: "Jonas", age: 31, initial: "J",
      meta: "Hampstead · 3.4 mi away",
      profileMeta: "Hampstead · 3.4 mi away",
      pct: 87, shared: 168, photo: null,
      photos: [],
      attribution: "&#9829; Jonas liked your Calm answers",
      likedTrait: "Calm",
      leagues: ["Gym", "Series"],
      primaryLeague: null,
      common: ["Calm", "Depth", "Night trains"],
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
      openerCta: "Ask Jonas about night trains",
      context: "You matched on <strong>Calm</strong> — you both picked &ldquo;no rush, I'm here&rdquo;.",
      reply: "Ha — fair. The long version involves a night train and a stranger's wedding playlist. Ask me anything; I answer in full sentences."
    }
  ];
  function personByKey(key) {
    for (var i = 0; i < PEOPLE.length; i++) if (PEOPLE[i].key === key) return PEOPLE[i];
    return PEOPLE[0];
  }

  var personIndex = 0, lastPersonIndex = -1, currentPerson = PEOPLE[0];
  var selectedLeague = "All";
  var toastTimer = null;
  function toast(msg) {
    var el = $("discToast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 2600);
  }

  /* ---------- leagues (Figma 14: lens, never a partition) ---------- */
  var LEAGUES = ["All", "Runners", "Padel", "Gym", "Yoga", "Wine", "Readers", "Series", "Foodies"];
  var leagueChipsEl = $("leagueChips"), lensCopy = $("lensCopy");
  LEAGUES.forEach(function (league) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "league-chip" + (league === "All" ? " is-on" : "");
    b.setAttribute("aria-pressed", league === "All" ? "true" : "false");
    b.textContent = league;
    b.addEventListener("click", function () {
      selectedLeague = league;
      leagueChipsEl.querySelectorAll(".league-chip").forEach(function (c) {
        var on = c.textContent === league;
        c.classList.toggle("is-on", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      lensCopy.textContent = league === "All"
        ? "League is a lens — you still match with everyone."
        : "League is a lens — you still match with everyone. " + league + " just surface first in your batch.";
      renderSegmentLine();
    });
    leagueChipsEl.appendChild(b);
  });
  function segmentText(p) {
    if (selectedLeague !== "All") {
      return p.leagues.indexOf(selectedLeague) !== -1
        ? "Both in " + selectedLeague + " · " + p.pct + "% on traits" : "";
    }
    return p.primaryLeague ? "Both in " + p.primaryLeague + " · " + p.pct + "% on traits" : "";
  }
  function renderSegmentLine() {
    var txt = segmentText(currentPerson);
    $("discSegment").style.display = txt ? "" : "none";
    if (txt) $("discSegmentText").textContent = txt;
  }

  function renderPerson(p) {
    currentPerson = p;
    var img = $("discImg");
    img.hidden = !p.photo;
    $("discArtJonas").hidden = !!p.photo;
    if (p.photo) { img.src = IMG + p.photo; img.alt = p.name; }
    $("discAttribution").innerHTML = p.attribution;
    $("discName").textContent = p.name + ", " + p.age;
    $("discMeta").textContent = p.meta;
    $("commonPct").textContent = p.pct + "%";
    $("commonBased").textContent = "Based on " + p.shared + " shared questions";
    $("viewProfile").textContent = "View " + p.name + "'s profile — leagues, photos & more";
    var chips = $("commonChips");
    chips.innerHTML = "";
    p.common.forEach(function (c) {
      var s = document.createElement("span");
      s.textContent = c;
      chips.appendChild(s);
    });
    renderSegmentLine();
    var prompts = $("discPrompts");
    prompts.innerHTML = "";
    var head = document.createElement("p");
    head.className = "lens-label";
    head.style.marginTop = "1rem";
    head.textContent = "Get to know " + p.name;
    prompts.appendChild(head);
    p.prompts.forEach(function (pr) {
      var d = document.createElement("div");
      d.className = "prompt-card";
      d.innerHTML = "<p class='p-eyebrow'>" + p.name + " answered in the quiz</p>" +
        "<p class='p-label'>" + pr.label + "</p><p class='p-text'>" + pr.text + "</p>" +
        "<div class='p-actions'><button class='p-act' type='button' aria-label='Like this prompt'>&#10084;</button>" +
        "<button class='p-act' type='button' aria-label='Comment on this prompt'>&#9998;</button>" +
        "<span class='p-note'>Likes with a comment get roughly twice the replies</span></div>";
      d.querySelectorAll(".p-act").forEach(function (btn) {
        btn.addEventListener("click", function () {
          toast("Noted — " + p.name + " sees which prompt you liked, and the trait behind it.");
        });
      });
      prompts.appendChild(d);
    });
    $("discScroll").scrollTop = 0;
  }

  function nextPerson() {
    lastPersonIndex = personIndex;
    personIndex = (personIndex + 1) % PEOPLE.length;
    renderPerson(PEOPLE[personIndex]);
  }

  /* ---------- discovery card drag (Figma discovery-drag spec: 1:1 tracking,
       tilt = dx/18 clamped ±10°, overlays across the first 110pt, rubber-band
       0.35 past 140pt, fling inherits velocity, spring response .45 ζ0.9) ---------- */
  var cardEl = $("discCard");
  var cardX = springValue([0], function (v) {
    var x = v[0];
    cardEl.style.transform = "translateX(" + x + "px) rotate(" + clamp(x / 18, -10, 10) + "deg)";
  });
  (function bindCardDrag() {
    var startX = 0, startY = 0, dragging = false, decided = false, samples = [];
    cardEl.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || !e.isPrimary) return;
      cardX.stop();
      startX = e.clientX; startY = e.clientY;
      dragging = true; decided = false;
      samples = [{ x: e.clientX, t: e.timeStamp }];
    });
    cardEl.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      var dx = e.clientX - startX, dy = e.clientY - startY;
      if (!decided) {
        /* horizontal drag only starts once it wins against vertical scrolling */
        if (Math.abs(dy) >= 7 && Math.abs(dy) >= Math.abs(dx)) { dragging = false; return; }
        if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(dy)) return;
        decided = true;
        try { cardEl.setPointerCapture(e.pointerId); } catch (err) {}
      }
      samples.push({ x: e.clientX, t: e.timeStamp });
      while (samples.length > 2 && e.timeStamp - samples[1].t >= 100) samples.shift();
      cardX.set([rubberBand(dx, -140, 140, 140)]);
    });
    function endDrag(e, released) {
      if (!dragging) return;
      dragging = false;
      if (!decided) return;
      decided = false;
      var x = cardX.value[0];
      var vx = 0;
      if (released && samples.length > 1) {
        var last = samples[samples.length - 1], first = samples[0];
        var age = e.timeStamp - last.t;
        var seconds = Math.max(0.008, (last.t - first.t) / 1000);
        var weight = Math.max(0, 1 - age / 100);
        vx = (last.x - first.x) * weight / seconds;
      }
      var w = cardEl.offsetWidth;
      var projected = x + vx * 0.12;
      if (released && projected > w * 0.32) { flingCard(1, vx); }
      else if (released && projected < -w * 0.32) { flingCard(-1, vx); }
      else { cardX.to([0], [vx * 0.4]); }
    }
    cardEl.addEventListener("pointerup", function (e) { endDrag(e, true); });
    cardEl.addEventListener("pointercancel", function (e) { endDrag(e, false); });
  })();
  function flingCard(dir, vx) {
    var w = cardEl.offsetWidth;
    cardX.to([dir * (w + 90)], [vx || dir * 500]);
    setTimeout(function () {
      if (dir > 0) { buildMatch(currentPerson); showScreen("screen-match"); }
      else {
        nextPerson();
        toast("Passed. Your batch learns — fewer like " + PEOPLE[lastPersonIndex].name + ", more of what you keep.");
      }
      cardX.set([0]);
    }, motionOK() ? 300 : 30);
  }

  $("btnPass").addEventListener("click", function () { flingCard(-1, -500); });
  $("btnLike").addEventListener("click", function () {
    likeBurst();
    setTimeout(function () { flingCard(1, 500); }, motionOK() ? 180 : 0);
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
  $("btnBolt").addEventListener("click", function () {
    toast("Boosts are attention for sale. Serenly doesn't sell it — your traits do the work.");
  });

  /* Like Burst (UI Moments, actions): heart squash-rebound + ring + sparks.
     Lives on the Like press only — the match screen itself stays restrained. */
  function likeBurst() {
    if (!motionOK()) return;
    var btn = $("btnLike");
    var heart = btn.querySelector(".like-heart");
    var ring = btn.querySelector(".like-ring");
    var sparks = Array.prototype.slice.call(btn.querySelectorAll(".like-sparks i"));
    heart.animate([
      { transform: "scale(1)" }, { transform: "scale(.7)" }, { transform: "scale(1.28)" },
      { transform: "scale(.95)" }, { transform: "scale(1)" }
    ], { duration: 520, easing: "ease-out" });
    ring.animate([
      { transform: "scale(.4)", opacity: 0.9 }, { transform: "scale(1.55)", opacity: 0 }
    ], { duration: 520, easing: "cubic-bezier(.2,.7,.3,1)" });
    sparks.forEach(function (spark, i) {
      var angle = i / sparks.length * Math.PI * 2 + 0.2;
      var dist = i % 2 ? 40 : 50;
      spark.animate([
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: "translate(" + Math.cos(angle) * dist + "px," + Math.sin(angle) * dist + "px) scale(.2)", opacity: 0 }
      ], { duration: 560, delay: 60, easing: "cubic-bezier(.15,.75,.3,1)" });
    });
  }

  /* ---------- finale (Figma 12) ---------- */
  function barRowHTML(name, pct) {
    return "<div class='trait-row'><span>" + name + "</span><div class='meter'><i style='width:" + pct + "%'></i></div><b>" + pct + "</b></div>";
  }
  function buildFinale() {
    var ranked = sortedTraits();
    var bars = $("finaleBars");
    bars.innerHTML = "";
    ranked.slice(0, 3).forEach(function (name, i) {
      bars.innerHTML += barRowHTML(name, alignPct(name, i * 4));
    });
  }
  $("finaleSayHello").addEventListener("click", function () { startConversation(PEOPLE[0], "screen-finale"); });
  $("finaleBatch").addEventListener("click", function () { showScreen("screen-discovery"); });

  /* ---------- daily most compatible (Figma 13 — Elena, phase 2) ---------- */
  function dailyCountdown() {
    var now = new Date();
    var end = new Date(now); end.setHours(24, 0, 0, 0);
    var s = Math.max(0, Math.floor((end - now) / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    function p(n) { return (n < 10 ? "0" : "") + n; }
    return "Refreshes in " + p(h) + ":" + p(m) + ":" + p(sec);
  }
  setInterval(function () {
    $("dailyCount").textContent = dailyCountdown();
    $("dailyCounter").textContent = dailyCountdown();
  }, 1000);
  $("dailyBanner").addEventListener("click", function () { showScreen("screen-daily"); });
  $("dailyBack").addEventListener("click", function () { showScreen("screen-discovery"); });
  $("dailyLater").addEventListener("click", function () { showScreen("screen-discovery"); });
  $("dailySayHello").addEventListener("click", function () { startConversation(personByKey("elena"), "screen-daily"); });

  /* ---------- profile (Figma 15, data-driven; Sofia's grid shows only her real 3) ---------- */
  var profilePerson = PEOPLE[0];
  function renderProfile(p) {
    profilePerson = p;
    var img = $("profileImg");
    if (p.photo) { img.src = IMG + p.photo; img.alt = p.name; img.hidden = false; }
    else { img.hidden = true; }
    $("profilePhotoNote").textContent = p.key === "maya" ? "Photos connected from Instagram" : "Photos " + p.name + " chose to share";
    $("profileName").textContent = p.name + ", " + p.age;
    $("profileMeta").textContent = p.profileMeta;
    var leagues = $("profileLeagues");
    leagues.innerHTML = "";
    p.leagues.forEach(function (l) {
      var s = document.createElement("span");
      s.textContent = l;
      leagues.appendChild(s);
    });
    var strip = $("profilePhotos");
    strip.innerHTML = "";
    p.photos.forEach(function (src) {
      var im = document.createElement("img");
      im.src = IMG + src;
      im.alt = "";
      im.loading = "lazy";
      strip.appendChild(im);
    });
    $("profilePhotosNote").textContent = p.photosNote ||
      (p.photos.length ? p.photos.length + " of 6 photos — every one face-checked." : "No photos yet — " + p.name + " is still adding his.");
    var info = $("profileInfo");
    if (p.key === "maya") {
      info.innerHTML =
        "<p class='lens-label'>Work &amp; education</p>" +
        "<div class='info-card'><p class='info-label'>Work</p>" +
        "<p class='info-main'>Product Designer <span class='verified-chip'>&#10003; Verified via LinkedIn</span></p>" +
        "<p class='info-sub'>Fintech &middot; London</p></div>" +
        "<div class='info-card'><p class='info-label'>Education</p>" +
        "<p class='info-main'>BA (Hons) Design <span class='verified-chip'>&#10003; Verified via LinkedIn</span></p>" +
        "<p class='info-sub'>Central Saint Martins</p></div>" +
        "<p class='consent-note'>Maya connected LinkedIn and Instagram herself. Serenly imports only what members choose to share — nothing is scraped, nothing is guessed.</p>";
    } else {
      info.innerHTML =
        "<div class='info-card'><p class='info-label'>About</p>" +
        "<p class='info-main'>" + p.profileMeta + "</p>" +
        "<p class='info-sub'>Verified identity — face matched to her photos. Work and education appear here when a member connects LinkedIn, exactly as Maya did.</p></div>";
    }
    $("profileSayHello").textContent = p.openerCta;
    document.querySelector(".profile-scroll").scrollTop = 0;
  }
  $("viewProfile").addEventListener("click", function () { renderProfile(currentPerson); showScreen("screen-profile"); });
  $("profileBack").addEventListener("click", function () { showScreen("screen-discovery"); });
  $("profileSayHello").addEventListener("click", function () { startConversation(profilePerson, "screen-profile"); });

  /* ---------- match celebration (Figma 07 + 07b + match spec panel) ----------
     Maya/Jonas/Elena match as "You and X". Sofia's frame IS 07b — Daniel & Sofia,
     91% on 178 shared questions, fixed trait values, the exact watch-out line. */
  var matchedPerson = PEOPLE[0];
  var matchFixed = null; /* frame-07b values when set */
  function buildMatch(p) {
    matchedPerson = p;
    var ranked = sortedTraits();
    var top = ranked.slice(0, 3);
    var lowest = ranked[ranked.length - 1];
    var photo = $("matchPhoto"), letter = $("matchInit"), youImg = $("matchYou");
    matchFixed = null;
    if (p.key === "sofia") {
      /* Figma 07b, verbatim */
      matchFixed = { pct: 91, shared: 178, traits: [91, 86, 83] };
      youImg.hidden = false;
      youImg.src = IMG + "daniel.jpg";
      photo.hidden = false; letter.hidden = true;
      photo.src = IMG + p.photo;
      $("matchName").textContent = "Daniel and Sofia";
      $("matchBased").textContent = "match · based on 178 shared questions";
      $("watchOut").innerHTML = "<strong>Watch-out:</strong> she books; he wings it.";
      $("matchSegment").style.display = "";
      $("matchSegmentText").textContent = "Both in Foodies · 91% on traits";
      $("matchAttribution").textContent = "Sofia liked your Play answers — she will see yours too.";
    } else {
      youImg.hidden = false;
      youImg.src = IMG + "you.jpg";
      if (p.photo) { photo.hidden = false; letter.hidden = true; photo.src = IMG + p.photo; }
      else { photo.hidden = true; letter.hidden = false; letter.textContent = p.initial; }
      $("matchName").textContent = "You and " + p.name;
      $("matchBased").textContent = "match · based on " + p.shared + " shared questions · accuracy " + accuracy() + "%";
      $("watchOut").innerHTML = "<strong>Watch-out:</strong> " + p.watchouts[lowest];
      var seg = segmentText(p) || (p.key === "maya" ? "Both in Runners · 94% on traits" : "");
      $("matchSegment").style.display = seg ? "" : "none";
      if (seg) $("matchSegmentText").textContent = seg;
      $("matchAttribution").textContent = p.name + " liked your " + p.likedTrait + " answers — she will see yours too.";
    }
    var ul = $("whyList");
    ul.innerHTML = "";
    top.forEach(function (name, i) {
      var li = document.createElement("li");
      var val = matchFixed ? matchFixed.traits[i]
        : alignPct(name, i * 4 + (p.key === "jonas" ? 6 : 0));
      li.innerHTML = "<span>" + name + " — you answer alike</span><b class='match-bar-num' data-pct='" + val + "'>0%</b>";
      ul.appendChild(li);
    });
    $("matchSayHello").textContent = p.openerCta;
    $("verifyWho").textContent = p.name;
    var mp = $("matchPrompts");
    mp.innerHTML = "";
    p.prompts.forEach(function (pr) {
      var d = document.createElement("div");
      d.className = "prompt-card";
      d.innerHTML = "<p class='p-eyebrow'>" + p.name + " answered in the quiz</p>" +
        "<p class='p-label'>" + pr.label + "</p><p class='p-text'>" + pr.text + "</p>";
      mp.appendChild(d);
    });
  }

  function playMatchChoreo() {
    /* Figma match spec (60fps format): portraits spring in (response .53, ζ0.93)
       → % counts 0→pct over 700ms → evidence rows stagger 70ms → watch-out LAST
       → CTA breathes once. No confetti. Restraint is the brand. */
    var p = matchedPerson;
    var portraits = document.querySelector(".match-portraits");
    var pctEl = $("matchPct");
    var rows = Array.prototype.slice.call(document.querySelectorAll("#whyList li"));
    var watch = $("watchOut");
    var cta = $("matchSayHello");
    var target = matchFixed ? matchFixed.pct : p.pct;
    if (!motionOK()) {
      pctEl.textContent = target + "%";
      rows.forEach(function (li) {
        var b = li.querySelector(".match-bar-num");
        b.textContent = b.getAttribute("data-pct") + "%";
      });
      return;
    }
    portraits.animate([
      { transform: "scale(.92)", opacity: 0.4 }, { transform: "scale(1)", opacity: 1 }
    ], { duration: 550, easing: "cubic-bezier(.2,.9,.3,1.15)" });
    countUp(pctEl, 0, target, 700);
    rows.forEach(function (li, i) {
      li.animate([{ opacity: 0, transform: "translateY(8px)" }, { opacity: 1, transform: "none" }],
        { duration: 380, delay: 250 + i * 70, easing: "ease-out", fill: "backwards" });
      var b = li.querySelector(".match-bar-num");
      setTimeout(function () { countUp(b, 0, parseInt(b.getAttribute("data-pct"), 10), 500); }, 250 + i * 70);
    });
    var settle = 250 + rows.length * 70 + 500;
    watch.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: settle + 200, fill: "backwards" });
    setTimeout(function () { cta.classList.add("breathe"); }, settle + 350);
    setTimeout(function () { cta.classList.remove("breathe"); }, settle + 1100);
  }

  $("matchKeep").addEventListener("click", function () { showScreen("screen-discovery"); });
  $("matchSayHello").addEventListener("click", function () { startConversation(matchedPerson, "screen-match"); });

  /* ---------- paywall sheet (Figma 10 + sheet spec + Plan Picker, UI Moments) ---------- */
  var sheet = $("paywallSheet"), backdrop = $("sheetBackdrop");
  var PLANS = {
    free: "Start free",
    monthly: "Continue · £39",
    annual: "Continue · £288/year"
  };
  var selectedPlan = "annual";
  var sheetY = springValue([420], function (v) {
    sheet.style.transform = "translateY(" + v[0] + "px)";
  });
  function placePlanRing(animate) {
    var ring = $("planRing");
    var card = sheet.querySelector('.plan-card[data-plan="' + selectedPlan + '"]');
    if (!card) return;
    ring.style.height = card.offsetHeight + "px";
    ring.style.transform = "translateY(" + card.offsetTop + "px)";
    if (animate && motionOK()) {
      ring.removeAttribute("data-move");
      void ring.offsetWidth;
      ring.setAttribute("data-move", "");
    }
  }
  function selectPlan(key, animate) {
    selectedPlan = key;
    sheet.querySelectorAll(".plan-card").forEach(function (c) {
      var on = c.getAttribute("data-plan") === key;
      c.classList.toggle("selected", on);
      c.setAttribute("aria-checked", on ? "true" : "false");
    });
    placePlanRing(animate);
    /* CTA total cross-fades on plan change (spec: no rolling numbers) */
    var cta = $("sheetCta");
    if (animate && motionOK()) {
      cta.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    }
    cta.textContent = PLANS[key];
    $("sheetNote").hidden = true;
  }
  sheet.querySelectorAll(".plan-card").forEach(function (card) {
    card.addEventListener("click", function () { selectPlan(card.getAttribute("data-plan"), true); });
  });
  function openSheet() {
    sheet.hidden = false;
    backdrop.hidden = false;
    if (motionOK()) {
      backdrop.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "forwards" });
      sheetY.set([sheet.offsetHeight || 420]);
      sheetY.to([0]);
      /* plan cards stagger up 40ms apart, 12px travel */
      sheet.querySelectorAll(".plan-card").forEach(function (card, i) {
        card.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
          { duration: 320, delay: 90 + i * 40, easing: "ease-out", fill: "backwards" });
      });
    } else {
      sheetY.set([0]);
    }
    requestAnimationFrame(function () { placePlanRing(false); });
  }
  function closeSheet() {
    if (motionOK()) {
      backdrop.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, fill: "forwards" });
      sheetY.to([sheet.offsetHeight || 420]);
      setTimeout(function () { sheet.hidden = true; backdrop.hidden = true; }, 300);
    } else {
      sheet.hidden = true;
      backdrop.hidden = true;
    }
  }
  $("matchPlus").addEventListener("click", openSheet);
  $("sheetClose").addEventListener("click", closeSheet);
  backdrop.addEventListener("click", closeSheet);
  $("sheetCta").addEventListener("click", function () { $("sheetNote").hidden = false; });

  /* ---------- verification (Figma 08: consent + deferral states) ---------- */
  var verified = false, verifying = false;
  var verifyBtn = $("verifyBtn");
  var verifyReturn = "screen-match";
  function startConversation(p, fromScreen) {
    buildMatch(p);
    if (verified) { openChat(); }
    else { verifyReturn = fromScreen; showScreen("screen-verify"); }
  }
  $("verifyBack").addEventListener("click", function () { showScreen(verifyReturn); });
  $("verifyLater").addEventListener("click", function () {
    /* deferral with soft-confirm (Figma 08 / Tinder pattern, Serenly voice) */
    $("verifyNote").textContent = "No problem — your match is saved. Browse first; you'll verify before your first message. Everyone does.";
    showScreen(verifyReturn);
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

  /* ---------- chat (Figma 09: context header + 7-day close line) ---------- */
  var chatLog = $("chatLog"), chatForm = $("chatForm"), chatInput = $("chatInput");
  var chatOpenedFor = "";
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
    var avatar = $("chatAvatar");
    if (p.photo) { avatar.src = IMG + p.photo; avatar.style.visibility = "visible"; }
    else { avatar.style.visibility = "hidden"; }
    $("chatName").textContent = p.name;
    $("chatSub").textContent = p.pct + "% match · based on " + p.shared + " shared questions";
    $("chatContext").innerHTML = p.context +
      " <strong>The Serenly rule:</strong> your first message must be unique across the whole app — &ldquo;hey&rdquo; was taken in 2026.";
    var chips = $("openerChips");
    chips.innerHTML = "";
    var topTrait = sortedTraits()[0];
    var openers = [
      p.openerCta + " — and I want the long version, not the summary.",
      "Your " + topTrait.toLowerCase() + " answers matched mine almost line for line. So: tell me the long version of your last trip.",
      "We scored " + p.pct + "% and the watch-out says one of us has to book dinner. I'm volunteering — but you pick the place."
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
    if (chatOpenedFor !== p.key) {
      chatOpenedFor = p.key;
      chatLog.innerHTML = "";
      addBubble("You matched with " + p.name + ". Say the real thing — openers here are one of a kind.", "system");
    }
  }
  $("chatBack").addEventListener("click", function () { showScreen("screen-match"); });

  var BLOCKED = ["hey", "hi", "hello", "hey there", "hiya", "heyy", "hi there"];
  function isBlocked(text) {
    var clean = text.trim().toLowerCase().replace(/[!.,\s]+$/, "");
    return BLOCKED.indexOf(clean) !== -1 || clean.length < 3;
  }
  var repliedFor = "";
  function themReply() {
    if (repliedFor === matchedPerson.key) return;
    repliedFor = matchedPerson.key;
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

  /* ---------- chapter (Figma 16, landing) ---------- */
  var joined = false;
  $("chapterJoin").addEventListener("click", function () {
    joined = !joined;
    this.textContent = joined ? "Joined — you're in ✓" : "Join Runners London";
    this.classList.toggle("joined", joined);
  });

  /* ---------- init ---------- */
  buildTraitBars();
  renderQuestion(false);
  renderPerson(PEOPLE[0]);
  buildMatch(PEOPLE[0]);
  buildFinale();
  showScreen("screen-splash");
})();
