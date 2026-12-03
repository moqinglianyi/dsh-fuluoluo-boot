(function () {
  var root = document.getElementById("phrolova-boot");
  if (!root) return;
  try { if (localStorage.getItem("phrolova-startup") === "0") { root.remove(); return; } } catch (error) {}

  var video = root.querySelector(".ph-video");
  var logo = root.querySelector(".ph-logo");
  var q1 = root.querySelector(".ph-q1");
  var q2 = root.querySelector(".ph-q2");
  var sub = root.querySelector(".ph-sub");
  var subtext = root.querySelector(".ph-subtext");
  var skip = root.querySelector(".ph-skip");
  var mute = root.querySelector(".ph-mute");
  var timers = [];
  var done = false;

  function later(fn, ms) {
    var id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function clearAll() {
    timers.forEach(function (id) { clearTimeout(id); });
    timers.length = 0;
  }

  function type(el, text, delay, cb) {
    if (!el) { if (cb) cb(); return; }
    var i = 0;
    var id = setInterval(function () {
      i++;
      el.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(id);
        if (cb) cb();
      }
    }, delay);
    timers.push(id);
  }

  function showLogo() {
    if (!logo || logo.classList.contains("ph-on")) return;
    logo.classList.add("ph-on");
    later(function () {
      type(q1, "“我或曾梦见，与你亲密无间；", 62, function () {
        type(q2, "醒来后发现，你我形同陌路。”", 62);
      });
    }, 240);
  }

  function showSub() {
    if (!sub || sub.classList.contains("ph-on")) return;
    sub.classList.add("ph-on");
    type(subtext, "来吧，让我们一起，完成这场万众期待的演奏。", 80);
  }

  function fadeOut() {
    if (done) return;
    done = true;
    clearAll();
    try { if (video) video.pause(); } catch (error) {}
    root.classList.add("ph-out");
    later(function () {
      try { root.remove(); } catch (error) {}
    }, 950);
  }

  if (skip) {
    skip.addEventListener("click", function (event) {
      event.stopPropagation();
      fadeOut();
    });
  }
  if (mute) {
    mute.addEventListener("click", function (event) {
      event.stopPropagation();
      if (!video) return;
      video.muted = !video.muted;
      mute.textContent = video.muted ? "🔇" : "🔊";
      mute.setAttribute("aria-label", video.muted ? "取消静音" : "静音");
    });
  }
  root.addEventListener("click", function (event) {
    if (event.target && event.target.closest && event.target.closest(".ph-mute")) return;
    fadeOut();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === "Escape") {
      event.preventDefault();
      fadeOut();
    }
  });

  if (video) {
    video.addEventListener("ended", function () { later(fadeOut, 350); });
    video.addEventListener("error", function () { later(fadeOut, 600); });
    video.addEventListener("timeupdate", function () {
      var duration = isFinite(video.duration) && video.duration > 0 ? video.duration : 19;
      if (video.currentTime >= duration * 0.45) showSub();
    });
    later(function () {
      if (done) return;
      root.classList.add("ph-video-on");
      try { video.muted = false; } catch (error) {}
      var started = null;
      try { started = video.play(); } catch (error) {}
      if (started && started.catch) {
        started.catch(function () {
          try { video.muted = true; } catch (error) {}
          if (mute) mute.textContent = "🔇";
          try { video.play(); } catch (error) {}
        });
      }
    }, 700);
  }

  later(showLogo, 2100);
  later(showSub, 9000);
  later(function () { if (!done) fadeOut(); }, 32000);
})();
