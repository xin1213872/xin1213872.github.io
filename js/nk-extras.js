/* ===== 暖暖小站扩展脚本：樱花飘落 / 点击爱心 / 迷你音乐播放器 / 访问量统计 ===== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- 1. 樱花飘落 ---------- */
  if (!reduceMotion) {
    var canvas = document.createElement("canvas");
    canvas.id = "nk-sakura";
    canvas.setAttribute("aria-hidden", "true");
    document.body.appendChild(canvas);

    var ctx = canvas.getContext("2d");
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var petals = [];
    var COLORS = ["255,183,213", "255,208,229", "255,236,244", "246,196,230"];

    var newPetal = function (initial) {
      var s = 5 + Math.random() * 7;
      return {
        x: Math.random() * window.innerWidth,
        y: initial ? Math.random() * window.innerHeight : -20,
        s: s,
        vy: 0.5 + Math.random() * 0.8,
        vx: -0.35 + Math.random() * 0.7,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.035,
        sway: Math.random() * Math.PI * 2,
        vs: 0.02 + Math.random() * 0.025,
        alpha: 0.45 + Math.random() * 0.4,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      };
    };

    var resize = function () {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = W + "px";
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var want = Math.max(10, Math.min(22, Math.round(W / 70)));
      while (petals.length < want) petals.push(newPetal(true));
      if (petals.length > want) petals.length = want;
    };

    var drawPetal = function (p) {
      var s = p.s;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.65, s * 0.85, s * 0.55, 0, s);
      ctx.bezierCurveTo(-s * 0.85, s * 0.55, -s * 0.95, -s * 0.65, 0, -s);
      ctx.fillStyle = "rgba(" + p.color + "," + p.alpha + ")";
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.55);
      ctx.quadraticCurveTo(s * 0.22, 0, 0, s * 0.65);
      ctx.strokeStyle = "rgba(255,255,255," + (p.alpha * 0.5) + ")";
      ctx.lineWidth = Math.max(0.6, s * 0.08);
      ctx.stroke();
      ctx.restore();
    };

    var last = 0;
    var loop = function (ts) {
      if (ts - last > 26) {
        last = ts;
        ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < petals.length; i++) {
          var p = petals[i];
          p.sway += p.vs;
          p.y += p.vy;
          p.x += p.vx + Math.sin(p.sway) * 0.55;
          p.rot += p.vr;
          if (p.y > H + 30 || p.x < -40 || p.x > W + 40) {
            petals[i] = newPetal(false);
            continue;
          }
          drawPetal(p);
        }
      }
      window.requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", resize);
    window.requestAnimationFrame(loop);
  }

  /* ---------- 2. 点击冒出小爱心 ---------- */
  if (!reduceMotion) {
    var HEART_SVG = '<svg viewBox="0 0 24 24" style="width:100%;height:100%;display:block;fill:currentColor" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
    var HEART_COLORS = ["#ff8fbd", "#ffa9d0", "#c9b2ff", "#ffc4dd"];

    document.addEventListener("click", function (e) {
      if (e.clientX === 0 && e.clientY === 0) return;
      if (e.target && e.target.closest && e.target.closest("#nk-music")) return;
      var size = 10 + Math.round(Math.random() * 8);
      var el = document.createElement("span");
      el.className = "nk-heart";
      el.style.left = (e.clientX - size / 2) + "px";
      el.style.top = (e.clientY - size / 2) + "px";
      el.style.width = size + "px";
      el.style.height = size + "px";
      el.style.color = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
      el.innerHTML = HEART_SVG;
      document.body.appendChild(el);

      var dx = (Math.random() - 0.5) * 36;
      var rise = 46 + Math.random() * 26;
      var spin = (Math.random() - 0.5) * 50;
      var anim = el.animate([
        { transform: "translate(0,0) scale(.5) rotate(0deg)", opacity: 0.95 },
        { transform: "translate(" + dx * 0.55 + "px," + (-rise * 0.55) + "px) scale(1.08) rotate(" + spin * 0.4 + "deg)", opacity: 0.9, offset: 0.55 },
        { transform: "translate(" + dx + "px," + (-rise) + "px) scale(.7) rotate(" + spin + "deg)", opacity: 0 }
      ], { duration: 780 + Math.random() * 240, easing: "cubic-bezier(.22,.61,.36,1)" });
      if (anim && anim.finished && anim.finished.then) {
        anim.finished.then(function () { el.remove(); }).catch(function () { el.remove(); });
      } else {
        anim.onfinish = function () { el.remove(); };
      }
    }, { passive: true });
  }

  /* ---------- 3. 迷你音乐播放器 ---------- */
  (function initMusic() {
    var box = document.getElementById("nk-music");
    if (!box) return;

    var TRACKS = [
      { src: "/music/heartwarming.mp3", title: "Heartwarming", artist: "Kevin MacLeod" },
      { src: "/music/frost-waltz.mp3", title: "Frost Waltz", artist: "Kevin MacLeod" },
      { src: "/music/piano-between.mp3", title: "Piano Between", artist: "Kevin MacLeod" }
    ];

    var audio = new Audio();
    audio.preload = "metadata";

    var idx = 0, seeking = false;
    var toggle = document.getElementById("nk-music-toggle");
    var playBtn = document.getElementById("nk-music-play");
    var titleEl = document.getElementById("nk-music-title");
    var artistEl = document.getElementById("nk-music-artist");
    var progress = document.getElementById("nk-music-progress");
    var timeEl = document.getElementById("nk-music-time");
    var ICON_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
    var ICON_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';

    function fmt(sec) {
      if (!isFinite(sec) || sec < 0) sec = 0;
      var m = Math.floor(sec / 60), s = Math.floor(sec % 60);
      return m + ":" + (s < 10 ? "0" : "") + s;
    }

    function load(i, autoplay) {
      idx = (i + TRACKS.length) % TRACKS.length;
      audio.src = TRACKS[idx].src;
      titleEl.textContent = TRACKS[idx].title;
      artistEl.textContent = TRACKS[idx].artist;
      progress.value = 0;
      timeEl.textContent = "0:00";
      if (autoplay) {
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      }
    }

    function setPlaying(v) {
      box.classList.toggle("playing", v);
      playBtn.innerHTML = v ? ICON_PAUSE : ICON_PLAY;
      playBtn.setAttribute("aria-label", v ? "暂停" : "播放");
      toggle.setAttribute("aria-label", v ? "音乐播放中，点击展开面板" : "打开音乐播放器");
    }

    toggle.addEventListener("click", function () {
      var open = box.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    playBtn.addEventListener("click", function () {
      if (!audio.src) {
        load(idx, true);
      } else if (audio.paused) {
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        audio.pause();
      }
    });

    document.getElementById("nk-music-prev").addEventListener("click", function () { load(idx - 1, true); });
    document.getElementById("nk-music-next").addEventListener("click", function () { load(idx + 1, true); });

    audio.addEventListener("play", function () { setPlaying(true); });
    audio.addEventListener("pause", function () { setPlaying(false); });
    audio.addEventListener("ended", function () { load(idx + 1, true); });
    audio.addEventListener("timeupdate", function () {
      if (!seeking && audio.duration) {
        progress.value = Math.round((audio.currentTime / audio.duration) * 1000);
        timeEl.textContent = fmt(audio.currentTime);
      }
    });
    audio.addEventListener("loadedmetadata", function () {
      timeEl.textContent = fmt(audio.duration);
    });
    audio.addEventListener("error", function () {
      timeEl.textContent = "加载失败";
      setPlaying(false);
    });

    progress.addEventListener("input", function () {
      if (audio.duration) {
        audio.currentTime = (progress.value / 1000) * audio.duration;
        timeEl.textContent = fmt(audio.currentTime);
      }
    });
    progress.addEventListener("pointerdown", function () { seeking = true; });
    window.addEventListener("pointerup", function () { seeking = false; });

    load(0, false);
  })();

  /* ---------- 4. 访问量统计（Vercount，兼容不蒜子的 vercount_value_* 占位） ---------- */
  (function initStats() {
    var SCRIPT_SRC = "https://events.vercount.one/js";
    var QUERY_API = "https://events.vercount.one/api/v2/log";
    var lastRun = 0;

    // 把卡片里的站内路径转成与地址栏一致的完整 URL（中文会自动编码）
    function fullUrl(path) {
      try { return new URL(path, window.location.origin).href; } catch (e) { return null; }
    }

    // 首页文章卡片：每张卡片带 data-nk-pv="文章路径"，用只读 GET 查询各自的阅读数（不会增加 PV）
    function fillCardViews() {
      if (!window.fetch || !window.URL) return;
      var nodes = document.querySelectorAll("[data-nk-pv]");
      if (!nodes.length) return;
      var seen = {};
      Array.prototype.forEach.call(nodes, function (el) {
        var url = fullUrl(el.getAttribute("data-nk-pv") || "");
        if (!url || seen[url]) return;
        seen[url] = true;
        fetch(QUERY_API + "?url=" + encodeURIComponent(url), { method: "GET" })
          .then(function (res) { return res.ok ? res.json() : null; })
          .then(function (data) {
            if (!data || !data.data) return;
            var pv = Number(data.data.page_pv);
            if (!isFinite(pv)) return;
            var all = document.querySelectorAll("[data-nk-pv]");
            for (var i = 0; i < all.length; i++) {
              if (fullUrl(all[i].getAttribute("data-nk-pv") || "") === url) {
                all[i].textContent = String(pv);
              }
            }
          })
          .catch(function () {});
      });
    }

    function refresh() {
      fillCardViews();
      // 页面没有任何统计占位就不加载
      if (!document.querySelector('[id^="vercount_value_"]')) return;
      var now = Date.now();
      if (now - lastRun < 350) return;
      lastRun = now;

      // 移除上一次的脚本再重新插入，让计数器在 PJAX 切页后重新取数
      var old = document.getElementById("nk-stats-loader");
      if (old && old.parentNode) old.parentNode.removeChild(old);

      var s = document.createElement("script");
      s.id = "nk-stats-loader";
      s.src = SCRIPT_SRC;
      s.async = true;
      s.onerror = function () {
        // 统计服务不可用时保持占位符 "-"，不影响页面
        if (s.parentNode) s.parentNode.removeChild(s);
      };
      document.head.appendChild(s);
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", refresh, { once: true });
    } else {
      refresh();
    }

    // 主题用 PJAX 做无刷新切换，切页后 #main 里是新内容，需要重新统计一次
    window.addEventListener("pjax:complete", function () {
      setTimeout(refresh, 40);
    });
  })();
})();
