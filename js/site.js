/* Retroverse behaviour. Optional: the pages read without it. */
(function () {
  "use strict";

  /* Chiptune player. One button, no autoplay, no visualiser. */
  function initPlayer() {
    var button = document.querySelector("[data-midi]");
    if (!button) return;

    var bpm = 138;
    var stepDur = 60 / bpm / 4;
    var totalSteps = 64;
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
    var noise = null;
    var timer = null;
    var nextTime = 0;
    var step = 0;
    var playing = false;

    function hz(note) {
      return 440 * Math.pow(2, (note - 69) / 12);
    }

    function build() {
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
      leadBus = ctx.createGain();
      bassBus = ctx.createGain();
      drumBus = ctx.createGain();
      leadBus.connect(master);
      bassBus.connect(master);
      drumBus.connect(master);
      master.connect(compressor);
      compressor.connect(ctx.destination);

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

      noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
      var data = noise.getChannelData(0);
      for (var i = 0; i < data.length; i += 1) {
        data[i] = Math.random() * 2 - 1;
      }
      return true;
    }

    function tone(note, time, duration, type, volume, destination) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(hz(note), time);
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
      source.buffer = noise;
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

    function schedule(index, time) {
      if (lead[index] !== null) tone(lead[index], time, stepDur * 1.65, "square", 0.075, leadBus);
      if (bass[index] !== null) tone(bass[index], time, stepDur * 1.8, "triangle", 0.14, bassBus);
      if (index % 2 === 0) hat(time, index % 4 === 0 ? 0.035 : 0.018);
      if (index % 8 === 0) kick(time);
    }

    function tick() {
      while (nextTime < ctx.currentTime + 0.15) {
        schedule(step, nextTime);
        nextTime += stepDur;
        step = (step + 1) % totalSteps;
      }
    }

    function start() {
      if (!ctx && !build()) {
        button.textContent = "No audio";
        button.disabled = true;
        return;
      }
      if (ctx.state === "suspended") ctx.resume();
      playing = true;
      step = 0;
      nextTime = ctx.currentTime + 0.06;
      timer = window.setInterval(tick, 25);
      button.textContent = "Pause";
      button.setAttribute("aria-pressed", "true");
    }

    function stop() {
      playing = false;
      window.clearInterval(timer);
      timer = null;
      button.textContent = "Play";
      button.setAttribute("aria-pressed", "false");
    }

    button.addEventListener("click", function () {
      if (playing) stop();
      else start();
    });

    window.addEventListener("pagehide", function () {
      if (playing) stop();
    });
  }

  /* Guestbook. Local to this browser, no server, no tracking. */
  function initGuestbook() {
    var form = document.querySelector("[data-guestbook]");
    var list = document.querySelector("[data-entries]");
    if (!form || !list) return;

    var status = form.querySelector("[data-form-status]");
    var nameInput = form.querySelector('[name="name"]');
    var locationInput = form.querySelector('[name="location"]');
    var websiteInput = form.querySelector('[name="website"]');
    var messageInput = form.querySelector('[name="message"]');
    var empty = list.querySelector("[data-empty-entries]");
    var KEY = "retroverse.guestbook.v1";
    var saved = [];

    try {
      saved = JSON.parse(window.localStorage.getItem(KEY) || "[]");
      if (!Array.isArray(saved)) saved = [];
    } catch (err) {
      saved = [];
    }

    function refreshEmpty() {
      if (empty) empty.hidden = Boolean(list.querySelector(".entry"));
    }

    function formatDate(iso) {
      var date = new Date(iso);
      if (isNaN(date.getTime())) date = new Date();
      try {
        return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
      } catch (err) {
        return "Sometime";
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
      meta.textContent = (entry.location ? "from " + entry.location + " / " : "") + formatDate(entry.date);

      head.appendChild(name);
      head.appendChild(meta);
      article.appendChild(head);

      var message = document.createElement("p");
      message.className = "entry__msg";
      message.textContent = entry.message;
      article.appendChild(message);

      if (entry.website && /^https?:\/\//i.test(entry.website)) {
        var line = document.createElement("p");
        line.className = "entry__link";
        var link = document.createElement("a");
        link.href = entry.website;
        link.textContent = entry.website;
        link.rel = "nofollow noopener";
        link.target = "_blank";
        line.appendChild(link);
        article.appendChild(line);
      }

      return article;
    }

    saved.forEach(function (entry) {
      if (entry && entry.name && entry.message) {
        list.insertBefore(entryNode(entry), list.firstChild);
      }
    });
    refreshEmpty();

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

      var entry = { name: name, location: location, website: website, message: message, date: new Date().toISOString() };
      saved.push(entry);
      try {
        window.localStorage.setItem(KEY, JSON.stringify(saved));
      } catch (err) {
        /* The entry still shows on this page. */
      }

      list.insertBefore(entryNode(entry), list.firstChild);
      refreshEmpty();
      form.reset();
      if (status) status.textContent = "Thanks, " + name + ". Your entry is in the book.";
    });

    var clear = document.querySelector("[data-clear-guestbook]");
    if (clear) {
      clear.addEventListener("click", function () {
        if (!window.confirm("Remove the entries you signed in this browser?")) return;
        saved = [];
        try {
          window.localStorage.removeItem(KEY);
        } catch (err) {
          /* Nothing to clear. */
        }
        Array.prototype.forEach.call(list.querySelectorAll(".entry--local"), function (node) {
          node.remove();
        });
        refreshEmpty();
        if (status) status.textContent = "Your entries were removed from this browser.";
      });
    }
  }

  function initShelf() {
    var s = document.querySelector("[data-shelf]");
    if (!s) return;
    var f = document.querySelector("[data-ideas-fallback]");
    var b = Array.prototype.slice.call(s.querySelectorAll("[data-idea]"));
    var p = Array.prototype.slice.call(s.querySelectorAll("[data-panel]"));
    var k = s.querySelector("[data-pick]");
    if (!b.length) return;
    s.hidden = false;
    if (f) f.hidden = true;
    function close(e) {
      var q = e ? e.getAttribute("aria-controls") : null;
      b.forEach(function (x) { if (x !== e) x.setAttribute("aria-expanded", "false"); });
      p.forEach(function (d) { if (d.id !== q) d.hidden = true; });
    }
    function open(x) {
      var d = document.getElementById(x.getAttribute("aria-controls"));
      var o = x.getAttribute("aria-expanded") === "true";
      close(x);
      x.setAttribute("aria-expanded", o ? "false" : "true");
      if (d) d.hidden = o;
    }
    b.forEach(function (x, i) {
      x.addEventListener("click", function () { open(x); });
      x.addEventListener("keydown", function (ev) {
        var n = null;
        if (ev.key === "ArrowRight" || ev.key === "ArrowDown") n = b[(i + 1) % b.length];
        else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") n = b[(i - 1 + b.length) % b.length];
        else if (ev.key === "Home") n = b[0];
        else if (ev.key === "End") n = b[b.length - 1];
        if (n) { ev.preventDefault(); n.focus(); }
      });
    });
    if (k) k.addEventListener("click", function () {
      var x = b[Math.floor(Math.random() * b.length)];
      open(x);
      x.focus();
      var d = document.getElementById(x.getAttribute("aria-controls"));
      if (d) d.scrollIntoView({ block: "nearest" });
    });
  }

  initShelf();
  initPlayer();
  initGuestbook();
})();
