(function () {
  'use strict';
  var CONTACT_EMAIL = 'hackcrodile@gmail.com';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var yr = document.getElementById('yr');
  if (yr) yr.textContent = String(new Date().getFullYear());

  /* ---------- Matrix rain (rAF, throttled, pauses when tab hidden) ---------- */
  var c = document.getElementById('rain');
  if (c && c.getContext && !reduceMotion) {
    var x = c.getContext('2d');
    var cols = 0, drops = [], fs = 16, ch = '01HACKCRODILE<>/{}#$%';
    var last = 0, running = true, looping = true, resizeTimer;

    var size = function () {
      c.width = window.innerWidth;
      c.height = window.innerHeight;
      cols = Math.max(1, Math.floor(c.width / fs));
      drops = [];
      for (var i = 0; i < cols; i++) drops[i] = Math.random() * (c.height / fs);
    };
    size();
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(size, 150);
    });

    var frame = function (t) {
      if (!running) { looping = false; return; }
      if (t - last >= 60) {
        last = t;
        x.fillStyle = 'rgba(5,6,5,.12)';
        x.fillRect(0, 0, c.width, c.height);
        x.fillStyle = '#39ff14';
        x.font = fs + 'px monospace';
        for (var i = 0; i < cols; i++) {
          x.fillText(ch.charAt(Math.floor(Math.random() * ch.length)), i * fs, drops[i] * fs);
          if (drops[i] * fs > c.height && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        }
      }
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    document.addEventListener('visibilitychange', function () {
      running = !document.hidden;
      if (running && !looping) { looping = true; requestAnimationFrame(frame); }
    });
  }

  /* ---------- Typing lines ---------- */
  var ty = document.getElementById('ty');
  if (ty) {
    var lines = [
      'we build digital experiences that matter.',
      'development. artificial intelligence. cybersecurity.',
      'one team. one vision. welcome to HackCrodile.'
    ];
    if (reduceMotion) {
      ty.textContent = lines[1];
    } else {
      var li = 0, ci = 0, del = false;
      (function tick() {
        var s = lines[li];
        ty.textContent = s.slice(0, ci);
        if (!del && ci < s.length) { ci++; setTimeout(tick, 55); }
        else if (!del) { del = true; setTimeout(tick, 1800); }
        else if (ci > 0) { ci--; setTimeout(tick, 25); }
        else { del = false; li = (li + 1) % lines.length; setTimeout(tick, 400); }
      })();
    }
  }

  /* ---------- Scroll reveal + counters ---------- */
  var revealEls = document.querySelectorAll('.rv');
  var counters = document.querySelectorAll('[data-n]');

  // Start counters at 0 only when JS + motion are available; HTML holds the final values as fallback.
  if (!reduceMotion) counters.forEach(function (el) { el.textContent = '0'; });

  function animateSection(target) {
    target.classList.add('on');
    target.querySelectorAll('[data-n]').forEach(function (el) {
      if (el.dataset.done === '1') return;
      el.dataset.done = '1';
      var t = parseInt(el.dataset.n, 10) || 0;
      if (reduceMotion) { el.textContent = String(t); return; }
      var v = 0, step = Math.max(1, Math.ceil(t / 30));
      var timer = setInterval(function () {
        v += step;
        if (v >= t) { v = t; clearInterval(timer); }
        el.textContent = String(v);
      }, 35);
    });
  }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { animateSection(entry.target); io.unobserve(entry.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(animateSection);
  }

  /* ---------- Status helper ---------- */
  var statusEl = document.getElementById('st');
  function say(cls, msg) {
    if (!statusEl) return;
    statusEl.className = cls;
    statusEl.textContent = msg;
  }

  /* ---------- Copy email ---------- */
  var copyBtn = document.getElementById('copy-email');
  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var fallback = function () { say('ok', '> direct email: ' + CONTACT_EMAIL); };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(CONTACT_EMAIL)
          .then(function () { say('ok', '> copied ' + CONTACT_EMAIL + ' to clipboard.'); })
          .catch(fallback);
      } else {
        fallback();
      }
    });
  }

  /* ---------- Contact form (static mailto — no server needed) ---------- */
  var form = document.getElementById('f');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var n = document.getElementById('nm').value.trim();
      var e = document.getElementById('em').value.trim();
      var m = document.getElementById('ms').value.trim();

      if (!n || !e || !m) { say('err', '> error: please fill out all fields.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) { say('err', '> error: that email address looks invalid.'); return; }

      say('ok', '> preparing transmission for ' + CONTACT_EMAIL + '...');

      var body = 'Codename / Name: ' + n + '\nReply Email: ' + e + '\n\nMessage:\n' + m;
      var url = 'mailto:' + CONTACT_EMAIL +
        '?subject=' + encodeURIComponent('HackCrodile contact from ' + n) +
        '&body=' + encodeURIComponent(body);
      window.location.href = url;

      setTimeout(function () {
        say('ok', '> email draft opened. If no mail app appeared, email us directly at ' + CONTACT_EMAIL + '.');
      }, 600);
    });
  }
})();
