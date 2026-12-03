// Lights up the pipeline as you scroll: stages pass, the stage bar follows along, content fades in.
// The page is complete without this script (see the .no-js styles).
(function () {
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  if (!('IntersectionObserver' in window)) {
    root.classList.remove('js');
    root.classList.add('no-js');
    return;
  }

  var stages = Array.prototype.slice.call(document.querySelectorAll('[data-stage]'));
  var links = {};
  document.querySelectorAll('.stagebar li[data-for]').forEach(function (li) { links[li.dataset.for] = li; });

  function mark(current) {
    var reached = true;
    stages.forEach(function (s) {
      var id = s.dataset.stage;
      var li = links[id];
      if (reached) s.classList.add('passed');
      if (li) {
        li.classList.toggle('passed', reached && id !== current);
        li.classList.toggle('active', id === current);
        // On narrow screens the stage list scrolls sideways; keep the current stage in view.
        if (id === current && li.parentNode.scrollWidth > li.parentNode.clientWidth) {
          li.parentNode.scrollTo({ left: Math.max(0, li.offsetLeft - 24), behavior: 'smooth' });
        }
      }
      if (id === current) reached = false;
    });
  }

  var visible = new Map();
  var stageObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { visible.set(e.target, e.isIntersecting ? e.intersectionRatio : 0); });
    var best = null, bestTop = Infinity;
    stages.forEach(function (s) {
      if (visible.get(s) > 0) {
        var top = Math.abs(s.getBoundingClientRect().top - 90);
        if (top < bestTop) { bestTop = top; best = s; }
      }
    });
    if (best) mark(best.dataset.stage);
  }, { rootMargin: '-80px 0px -45% 0px', threshold: [0, 0.01] });
  stages.forEach(function (s) { stageObs.observe(s); });

  // Reaching the bottom of the page passes every stage.
  window.addEventListener('scroll', function () {
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4 && stages.length) {
      mark(stages[stages.length - 1].dataset.stage);
      var last = links[stages[stages.length - 1].dataset.stage];
      if (last) { last.classList.add('passed'); }
    }
  }, { passive: true });

  var revealObs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); revealObs.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { revealObs.observe(el); });
})();
