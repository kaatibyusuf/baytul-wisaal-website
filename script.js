(function () {
  var links = document.getElementById('links');
  var menu = document.getElementById('menu');

  function setMenu(open) {
    menu.setAttribute('aria-expanded', open ? 'true' : 'false');
    links.classList.toggle('open', open);
  }
  menu.addEventListener('click', function () { setMenu(menu.getAttribute('aria-expanded') !== 'true'); });
  links.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  // Sliders: arrows, drag on desktop, and a highlight on the slides in view.
  document.querySelectorAll('[data-slider]').forEach(function (s) {
    var track = s.querySelector('.track');
    var slides = [].slice.call(track.querySelectorAll('.slide'));
    var prev = s.querySelector('.prev'), next = s.querySelector('.next');
    function step() { return slides.length > 1 ? slides[1].offsetLeft - slides[0].offsetLeft : slides[0].offsetWidth; }
    function mark() {
      var l = track.scrollLeft, r = l + track.clientWidth;
      slides.forEach(function (sl) {
        var a = sl.offsetLeft, b = a + sl.offsetWidth;
        sl.classList.toggle('on', Math.min(b, r) - Math.max(a, l) > sl.offsetWidth * 0.6);
      });
      prev.disabled = l < 4;
      next.disabled = l + track.clientWidth >= track.scrollWidth - 4;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', mark, { passive: true });
    window.addEventListener('resize', mark);
    var down = false, sx = 0, sl0 = 0, moved = false;
    track.addEventListener('dragstart', function (e) { e.preventDefault(); });
    track.addEventListener('mousedown', function (e) { down = true; moved = false; sx = e.pageX; sl0 = track.scrollLeft; });
    window.addEventListener('mousemove', function (e) {
      if (!down) return;
      var dx = e.pageX - sx;
      if (Math.abs(dx) > 4) { moved = true; track.classList.add('drag'); }
      if (moved) track.scrollLeft = sl0 - dx;
    });
    window.addEventListener('mouseup', function () {
      if (!down) return;
      down = false;
      if (moved) {
        track.classList.remove('drag');
        var i = Math.round(track.scrollLeft / step());
        track.scrollTo({ left: i * step(), behavior: 'smooth' });
      }
    });
    track.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    mark();
  });

  // Reveal sections as they scroll into view.
  var items = document.querySelectorAll('.rv');
  if (!('IntersectionObserver' in window)) { items.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();
