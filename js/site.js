/* ============================================================
   RETROVERSE — site behaviour
   Everything here is optional. The page works without it.
   ============================================================ */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ----------------------------------------------------------
     Hit counter (the sacred old-web institution)
     ---------------------------------------------------------- */

  function initCounters() {
    var counters = document.querySelectorAll("[data-counter]");
    if (!counters.length) return;

    var base = 1337;
    var extra = 0;

    try {
      var stored = parseInt(window.localStorage.getItem("retroverse.visits") || "0", 10);
      if (!isNaN(stored) && stored > 0) extra = stored;

      if (!window.sessionStorage.getItem("retroverse.counted")) {
        extra += 1;
        window.localStorage.setItem("retroverse.visits", String(extra));
        window.sessionStorage.setItem("retroverse.counted", "1");
      }
    } catch (err) {
      extra = 1;
    }

    var total = String(base + extra).padStart(6, "0");

    Array.prototype.forEach.call(counters, function (el) {
      el.textContent = "";
      total.split("").forEach(function (digit) {
        var span = document.createElement("span");
        span.className = "digit";
        span.textContent = digit;
        el.appendChild(span);
      });
    });
  }

  /* ----------------------------------------------------------
     Chiptune player — original theme, square waves and all
     ---------------------------------------------------------- */

  function initMidi() {
    var button = document.querySelector("[data-midi]");
    if (!button) return;

    var vizBars = document.querySelectorAll(".viz i");
    var bpm = 138;
    var stepDur = 60 / bpm / 4;
    var totalSteps = 64;

    /* A minor, four bars, I-VI-III-VII. */
    var lead = [
      69, null, 72, null, 76, null, 74, null, 72, null, 76, null, 79, null, 76, null,
      77, null, 76, null, 74, null, 72, null, 69, null, 72, null, 74, null, 76, null,
      76, null, 79, null, 81, null, 79, null, 76, null, 72, null, 74, null, 76, null,
      74, null, 72, null, 71, null, 69, null, 67, null, 69, null, 72, null, null, null
    ];

    var bass = [
      45, null, 45, null, 57, null, 45, null, 45, null, 45, null, 52, null, 52, null,
      41, null, 41, null, 53, null, 41, null, 41, null, 41, null, 48, null, 48, null,
      48, null, 48, null, 60, null, 48, null, 48, null, 48, null, 55, null, 55, null,
      43, null, 43, null, 55, null, 43, null, 43, null, 43, null, 50, null, 50, null
    ];

    var ctx = null;
    var master = null;
    var leadBus = null;
    var bassBus = null;
    var drumBus = null;
    var analyser = null;
    var freqData = null;
    var noiseBuffer = null;
    var timer = null;
    var nextTime = 0;
    var step = 0;
    var playing = false;

    function midiToHz(note) {
      return 440 * Math.pow(2, (note - 69) / 12);
    }

    function buildContext() {
      var AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return false;

      ctx = new AudioCtor();

      var compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 20;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.004;
      compressor.release.value = 0.2;

      master = ctx.createGain();
      master.gain.value = 0.7;

      analyser = ctx.createAnalyser();
      analyser.fftSize = 32;
      analyser.smoothingTimeConstant = 0.72;
      freqData = new Uint8Array(analyser.frequencyBinCount);

      leadBus = ctx.createGain();
      leadBus.gain.value = 1;

      bassBus = ctx.createGain();
      bassBus.gain.value = 1;

      drumBus = ctx.createGain();
      drumBus.gain.value = 1;

      leadBus.connect(master);
      bassBus.connect(master);
      drumBus.connect(master);
      master.connect(compressor);
      compressor.connect(analyser);
      analyser.connect(ctx.destination);

      /* A short echo makes the square lead feel like it is in a big room. */
      var delay = ctx.createDelay(1);
      delay.delayTime.value = stepDur * 3;
      var feedback = ctx.createGain();
      feedback.gain.value = 0.26;
      var wet = ctx.createGain();
      wet.gain.value = 0.16;
      leadBus.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(wet);
      wet.connect(master);

      /* One second of noise for the hi-hat. */
      noiseBuffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
      var data = noiseBuffer.getChannelData(0);
      for (var i = 0; i < data.length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }

      return true;
    }

    function tone(note, time, duration, type, volume, destination) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(midiToHz(note), time);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(volume, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      osc.connect(gain);
      gain.connect(destination);
      osc.start(time);
      osc.stop(time + duration + 0.03);
    }

    function kick(time) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(128, time);
      osc.frequency.exponentialRampToValueAtTime(44, time + 0.12);
      gain.gain.setValueAtTime(0.24, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.17);
      osc.connect(gain);
      gain.connect(drumBus);
      osc.start(time);
      osc.stop(time + 0.2);
    }

    function hat(time, volume) {
      var source = ctx.createBufferSource();
      source.buffer = noiseBuffer;
      var highpass = ctx.createBiquadFilter();
      highpass.type = "highpass";
      highpass.frequency.value = 6500;
      var gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.04);
      source.connect(highpass);
      highpass.connect(gain);
      gain.connect(drumBus);
      source.start(time);
      source.stop(time + 0.06);
    }

    function scheduleStep(index, time) {
      if (lead[index] !== null) {
        tone(lead[index], time, stepDur * 1.65, "square", 0.075, leadBus);
      }
      if (bass[index] !== null) {
        tone(bass[index], time, stepDur * 1.8, "triangle", 0.14, bassBus);
      }
      if (index % 2 === 0) {
        hat(time, index % 4 === 0 ? 0.035 : 0.018);
      }
      if (index % 8 === 0) {
        kick(time);
      }
    }

    function scheduler() {
      while (nextTime < ctx.currentTime + 0.15) {
        scheduleStep(step, nextTime);
        nextTime += stepDur;
        step = (step + 1) % totalSteps;
      }
    }

    function resetViz() {
      Array.prototype.forEach.call(vizBars, function (bar) {
        bar.style.height = "3px";
      });
    }

    function drawViz() {
      if (!playing || !analyser) return;
      window.requestAnimationFrame(drawViz);
      analyser.getByteFrequencyData(freqData);
      Array.prototype.forEach.call(vizBars, function (bar, i) {
        var value = freqData[i + 1] || 0;
        bar.style.height = (3 + (value / 255) * 24).toFixed(1) + "px";
      });
    }

    function start() {
      if (!ctx && !buildContext()) {
        button.textContent = "NO AUDIO :(";
        button.disabled = true;
        return;
      }

      if (ctx.state === "suspended") {
        ctx.resume();
      }

      playing = true;
      step = 0;
      nextTime = ctx.currentTime + 0.06;
      timer = window.setInterval(scheduler, 25);
      button.textContent = "■ STOP";
      button.setAttribute("aria-pressed", "true");
      document.body.classList.add("is-playing");
      drawViz();
    }

    function stop() {
      playing = false;
      window.clearInterval(timer);
      timer = null;
      button.textContent = "▶ PLAY";
      button.setAttribute("aria-pressed", "false");
      document.body.classList.remove("is-playing");
      resetViz();
    }

    button.addEventListener("click", function () {
      if (playing) {
        stop();
      } else {
        start();
      }
    });

    window.addEventListener("pagehide", function () {
      if (playing) stop();
    });

    resetViz();
  }

  /* ----------------------------------------------------------
     Cursor sparkles (turn them off if they get too much)
     ---------------------------------------------------------- */

  function initSparkles() {
    var toggle = document.querySelector("[data-sparkles]");
    if (!toggle) return;

    var KEY = "retroverse.sparkles";
    var colors = ["#ffd400", "#ff2fb3", "#7fffd4", "#ffffff", "#b44bff"];
    var finePointer = window.matchMedia("(pointer: fine)").matches;
    var on = true;
    var last = 0;

    try {
      on = window.localStorage.getItem(KEY) !== "off";
    } catch (err) {
      on = true;
    }

    function render() {
      toggle.textContent = on ? "✦ sparkles: on" : "✦ sparkles: off";
      toggle.setAttribute("aria-pressed", String(on));
    }

    function spawn(x, y) {
      var spark = document.createElement("span");
      var size = 3 + Math.random() * 5;
      spark.className = "sparkle";
      spark.style.left = x + "px";
      spark.style.top = y + "px";
      spark.style.width = size.toFixed(0) + "px";
      spark.style.height = size.toFixed(0) + "px";
      spark.style.background = colors[Math.floor(Math.random() * colors.length)];
      spark.style.setProperty("--dx", (Math.random() * 28 - 14).toFixed(0) + "px");
      document.body.appendChild(spark);
      window.setTimeout(function () {
        spark.remove();
      }, 760);
    }

    document.addEventListener("pointermove", function (event) {
      if (!on || !finePointer || reduceMotion || event.pointerType === "touch") return;
      var now = window.performance.now();
      if (now - last < 55) return;
      last = now;
      spawn(event.clientX, event.clientY);
    }, { passive: true });

    toggle.addEventListener("click", function () {
      on = !on;
      try {
        window.localStorage.setItem(KEY, on ? "on" : "off");
      } catch (err) {
        /* no storage, no problem */
      }
      render();
    });

    render();
  }

  /* ----------------------------------------------------------
     "Pick one for me"
     ---------------------------------------------------------- */

  function initPick() {
    var buttons = document.querySelectorAll("[data-pick]");
    var ideas = Array.prototype.slice.call(document.querySelectorAll("[data-idea]"));
    var status = document.getElementById("pick-status");

    if (!buttons.length || !ideas.length) return;

    var current = -1;

    function pick() {
      var next;
      do {
        next = Math.floor(Math.random() * ideas.length);
      } while (ideas.length > 1 && next === current);

      if (current >= 0) ideas[current].classList.remove("is-picked");
      current = next;

      var idea = ideas[current];
      var title = idea.querySelector("h3");
      idea.classList.add("is-picked");

      if (status) {
        status.textContent = "Picked: " + (title ? title.textContent : "this one") + ". Now go make it.";
      }

      idea.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "center"
      });
    }

    Array.prototype.forEach.call(buttons, function (button) {
      button.addEventListener("click", pick);
    });
  }

  /* ----------------------------------------------------------
     Guestbook — saved in this browser, no server, no tracking
     ---------------------------------------------------------- */

  function initGuestbook() {
    var form = document.querySelector("[data-guestbook]");
    var list = document.querySelector("[data-entries]");
    if (!form || !list) return;

    var status = form.querySelector("[data-form-status]");
    var nameInput = form.querySelector('[name="name"]');
    var locationInput = form.querySelector('[name="location"]');
    var websiteInput = form.querySelector('[name="website"]');
    var messageInput = form.querySelector('[name="message"]');
    var KEY = "retroverse.guestbook.v1";
    var saved = [];

    try {
      saved = JSON.parse(window.localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(saved)) saved = [];
    } catch (err) {
      saved = [];
    }

    function formatDate(iso) {
      var date = new Date(iso);
      if (isNaN(date.getTime())) date = new Date();
      try {
        return date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric"
        }).toUpperCase();
      } catch (err) {
        return "SOMETIME";
      }
    }

    function entryNode(entry) {
      var article = document.createElement("article");
      article.className = "entry entry--local";

      var head = document.createElement("header");
      head.className = "entry__head";

      var name = document.createElement("span");
      name.className = "entry__name";
      name.textContent = entry.name;

      var meta = document.createElement("span");
      meta.className = "entry__meta";
      meta.textContent = (entry.location ? "from " + entry.location + " · " : "") + formatDate(entry.date);

      head.appendChild(name);
      head.appendChild(meta);
      article.appendChild(head);

      var message = document.createElement("p");
      message.className = "entry__msg";
      message.textContent = entry.message;
      article.appendChild(message);

      if (entry.website && /^https?:\/\//i.test(entry.website)) {
        var linkLine = document.createElement("p");
        linkLine.className = "entry__link";
        var link = document.createElement("a");
        link.href = entry.website;
        link.textContent = entry.website;
        link.rel = "nofollow noopener";
        link.target = "_blank";
        linkLine.appendChild(link);
        article.appendChild(linkLine);
      }

      return article;
    }

    saved.forEach(function (entry) {
      if (entry && entry.name && entry.message) {
        list.insertBefore(entryNode(entry), list.firstChild);
      }
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var name = String(nameInput.value || "").trim().slice(0, 40);
      var location = String(locationInput.value || "").trim().slice(0, 40);
      var website = String(websiteInput.value || "").trim().slice(0, 120);
      var message = String(messageInput.value || "").trim().slice(0, 500);

      if (!name || !message) {
        if (status) status.textContent = "Please add a name and a message.";
        return;
      }

      var entry = {
        name: name,
        location: location,
        website: website,
        message: message,
        date: new Date().toISOString()
      };

      saved.push(entry);
      try {
        window.localStorage.setItem(KEY, JSON.stringify(saved));
      } catch (err) {
        /* it still shows on this page even if storage is full */
      }

      list.insertBefore(entryNode(entry), list.firstChild);
      form.reset();
      if (status) status.textContent = "Thanks, " + name + "! Your entry is in the book.";
    });

    var clear = document.querySelector("[data-clear-guestbook]");
    if (clear) {
      clear.addEventListener("click", function () {
        if (!window.confirm("Remove the entries you signed in this browser?")) return;
        saved = [];
        try {
          window.localStorage.removeItem(KEY);
        } catch (err) {
          /* nothing to clear */
        }
        Array.prototype.forEach.call(list.querySelectorAll(".entry--local"), function (node) {
          node.remove();
        });
        if (status) status.textContent = "Your entries were removed from this browser.";
      });
    }
  }

  /* ----------------------------------------------------------
     Random old-web site
     ---------------------------------------------------------- */

  function initRandomSite() {
    var button = document.querySelector("[data-random-site]");
    if (!button) return;

    var sites = Array.prototype.slice.call(document.querySelectorAll("[data-tour-site]"));
    if (!sites.length) return;

    button.addEventListener("click", function () {
      var site = sites[Math.floor(Math.random() * sites.length)];
      window.open(site.href, "_blank", "noopener");
    });
  }

  initCounters();
  initMidi();
  initSparkles();
  initPick();
  initGuestbook();
  initRandomSite();
})();
