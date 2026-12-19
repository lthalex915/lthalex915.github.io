(function () {
  var track = document.getElementById('track');
  var panels = Array.prototype.slice.call(track.querySelectorAll('.panel'));
  var rail = document.getElementById('rail');
  var buttons = Array.prototype.slice.call(rail.querySelectorAll('button'));
  var count = panels.length;

  var index = 0;
  var locked = false;
  var lockTimer = null;
  var LOCK_MS = 820; // matches CSS transition duration

  function paint() {
    track.style.transform = 'translate3d(0,' + (index * -100) + 'svh,0)';
    panels.forEach(function (p, k) { p.classList.toggle('on', k === index); });
    buttons.forEach(function (b, k) { b.classList.toggle('on', k === index); });
    rail.classList.toggle('on-dark', index === count - 1);
  }

  function go(n) {
    var next = Math.max(0, Math.min(count - 1, n));
    if (next === index) return;
    index = next;
    paint();
    locked = true;
    clearTimeout(lockTimer);
    lockTimer = setTimeout(function () { locked = false; }, LOCK_MS);
  }

  function step(dir) {
    if (locked) return;
    go(index + dir);
  }

  /* ---- wheel: any scroll down -> next section, any scroll up -> previous ---- */
  window.addEventListener('wheel', function (e) {
    e.preventDefault();
    if (locked) return;

    var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    if (dy === 0) return;

    step(dy > 0 ? 1 : -1);
  }, { passive: false });

  /* ---- keyboard ---- */
  window.addEventListener('keydown', function (e) {
    var k = e.key;
    if (k === 'ArrowDown' || k === 'PageDown' || k === ' ' || k === 'Spacebar') {
      e.preventDefault();
      step(1);
    } else if (k === 'ArrowUp' || k === 'PageUp') {
      e.preventDefault();
      step(-1);
    } else if (k === 'Home') {
      e.preventDefault();
      go(0);
    } else if (k === 'End') {
      e.preventDefault();
      go(count - 1);
    }
  });

  /* ---- touch swipe ---- */
  var touchY = null;
  window.addEventListener('touchstart', function (e) {
    touchY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', function (e) {
    e.preventDefault();
  }, { passive: false });

  window.addEventListener('touchend', function (e) {
    if (touchY === null) return;
    var dy = touchY - e.changedTouches[0].clientY;
    touchY = null;
    if (Math.abs(dy) > 20) step(dy > 0 ? 1 : -1);
  }, { passive: true });

  /* ---- click navigation ---- */
  document.querySelectorAll('[data-go]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      go(parseInt(el.getAttribute('data-go'), 10));
    });
  });

  /* ---- clock ---- */
  var clock = document.getElementById('clock');
  function tick() {
    var d = new Date();
    var p = function (n) { return String(n).padStart(2, '0'); };
    clock.textContent = 'HKT ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  tick();
  setInterval(tick, 15000);

  paint();
})();
