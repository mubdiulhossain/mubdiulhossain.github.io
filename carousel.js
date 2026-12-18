(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var INTERVAL = 5000;
  var carousels = Array.prototype.slice.call(document.querySelectorAll('.carousel'));

  function setup(c) {
    var track = c.querySelector('.slides');
    var prev = c.querySelector('.prev');
    var next = c.querySelector('.next');
    var controls = c.querySelector('.controls');
    var toggle = c.querySelector('.toggle');
    var dotsBox = c.querySelector('.dots');
    var story = c.classList.contains('story');
    var timer = null, hovering = false, visible = true, stopped = false;

    function count() { return track.children.length; }
    function index() { return Math.round(track.scrollLeft / track.clientWidth); }

    function goTo(i) {
      var n = count();
      i = (i + n) % n;
      track.scrollTo({ left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    }

    function paintDots() {
      var i = index();
      dotsBox.querySelectorAll('button').forEach(function (d, k) {
        if (k === i) { d.setAttribute('aria-current', 'true'); } else { d.removeAttribute('aria-current'); }
      });
    }

    function sync() {
      var run = !reduce && !story && !stopped && !hovering && visible && !document.hidden && count() > 1;
      if (run && !timer) { timer = setInterval(function () { goTo(index() + 1); }, INTERVAL); }
      if (!run && timer) { clearInterval(timer); timer = null; }
    }

    function paintToggle() {
      toggle.classList.toggle('is-paused', stopped);
      toggle.setAttribute('aria-label', stopped ? 'Play slideshow' : 'Pause slideshow');
    }

    function userControl() { stopped = true; paintToggle(); sync(); }

    c.ready = function () {
      var n = count();
      if (n === 0) {
        var panel = c.closest('.panel');
        if (panel) { panel.classList.add('no-media'); }
        c.remove();
        return;
      }
      dotsBox.innerHTML = '';
      Array.prototype.forEach.call(track.children, function (f, k) {
        var b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', 'Show slide ' + (k + 1));
        b.addEventListener('click', function () { userControl(); goTo(k); });
        dotsBox.appendChild(b);
      });
      prev.hidden = next.hidden = controls.hidden = n < 2;
      toggle.hidden = reduce || story;
      paintDots();
      sync();
    };

    prev.addEventListener('click', function () { userControl(); goTo(index() - 1); });
    next.addEventListener('click', function () { userControl(); goTo(index() + 1); });
    toggle.addEventListener('click', function () { stopped = !stopped; paintToggle(); sync(); });

    track.addEventListener('scroll', function () { window.requestAnimationFrame(paintDots); });
    track.addEventListener('pointerdown', userControl);
    track.addEventListener('keydown', userControl);

    c.addEventListener('mouseenter', function () { hovering = true; sync(); });
    c.addEventListener('mouseleave', function () { hovering = false; sync(); });
    c.addEventListener('focusin', function () { hovering = true; sync(); });
    c.addEventListener('focusout', function () { hovering = false; sync(); });
    document.addEventListener('visibilitychange', sync);

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        sync();
      }, { threshold: 0.4 }).observe(c);
    }
  }

  carousels.forEach(setup);

  // Photos that are not in the folder yet are removed, so only real images appear.
  window.addEventListener('load', function () {
    document.querySelectorAll('.slides img').forEach(function (img) {
      if (img.naturalWidth === 0) {
        var pic = img.closest('.pic');
        if (pic) { pic.closest('.slide').classList.add('text-only'); pic.remove(); }
        else { img.closest('figure').remove(); }
      }
    });
    carousels.forEach(function (c) { c.ready(); });
  });
})();