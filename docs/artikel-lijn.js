/* Rode draad (blauwe lijn) voor artikelen. Voeg in een artikel vlak voor </body> toe: <script src="artikel-lijn.js"></script>
   Verwacht: <main> met de kop .ahero, de tekstkolom .col en (optioneel) het blauwe slotblok .cta.
   Werkt ook op landingspagina's met .hero + .narrow-secties (bv. accountants).
   De lijn loopt alleen in de lege rechtermarge, nooit door tekst, tekent mee met lezen (leesbalk)
   en buigt onderaan het blauwe blok in. Alleen op brede schermen (vanaf 1100px). */
(function () {
  var main = document.querySelector('main'), col = document.querySelector('main .col') || document.querySelector('main .narrow'), hero = document.querySelector('.ahero') || document.querySelector('main .hero');
  if (!main || !col || !hero) return;
  var css = document.createElement('style');
  css.textContent = '.dataline{position:absolute;top:0;left:0;pointer-events:none;z-index:3;overflow:visible}' +
    '.dataline .track{stroke:var(--line);stroke-width:1.5;fill:none}' +
    '.dataline .draw{stroke:var(--bright);stroke-width:2;fill:none;stroke-linecap:round}' +
    '.dataline .head{fill:var(--bright);animation:dlblink 1.6s ease-in-out infinite}' +
    '.dataline .halo{fill:var(--bright);transform-box:fill-box;transform-origin:center;animation:dlhalo 1.6s ease-out infinite}' +
    '#dl-dot{transition:opacity .3s}' +
    '@keyframes dlblink{0%,100%{opacity:1}50%{opacity:.35}}@keyframes dlhalo{0%{transform:scale(.5);opacity:.45}100%{transform:scale(2.2);opacity:0}}' +
    '@media (max-width:1100px){.dataline{display:none}}';
  document.head.appendChild(css);
  if (getComputedStyle(main).position === 'static') main.style.position = 'relative';
  var NS = 'http://www.w3.org/2000/svg';
  main.insertAdjacentHTML('afterbegin', '<svg class="dataline" id="dataline" aria-hidden="true"><path class="track" id="dl-track"/><path class="draw" id="dl-draw"/><g id="dl-dot"><circle class="halo" r="10"/><circle class="head" r="4.5"/></g></svg>');
  var dl = document.getElementById('dataline'), track = document.getElementById('dl-track'), drawP = document.getElementById('dl-draw'), dot = document.getElementById('dl-dot');
  var len = 0, on = false;
  function zf() { return (main.getBoundingClientRect().height / main.offsetHeight) || 1; }
  // vaste plek in tekenmaat (offsetTop-keten): telt geen inschuifbeweging en geen zoom mee
  function zr(el, Z) {
    var x = 0, y = 0, e = el;
    while (e && e !== main) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    var m = main.getBoundingClientRect();
    if (e !== main) { var r = el.getBoundingClientRect(); x = (r.left - m.left) / Z; y = (r.top - m.top) / Z; }
    return { top: y, bottom: y + el.offsetHeight, left: x, right: x + el.offsetWidth, height: el.offsetHeight };
  }
  function build() {
    var W = main.clientWidth, Z = zf(), c = zr(col, Z);
    // alleen als er rechts van de tekst ruim plek is
    on = window.innerWidth > 1100 && W - c.right > 140; dl.style.display = on ? '' : 'none'; if (!on) return;
    var H = main.offsetHeight;
    dl.setAttribute('width', W); dl.setAttribute('height', H); dl.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    var R = Math.min(W - 40, c.right + 96), a0 = zr(hero, Z).bottom - 30, cta = document.querySelector('main .cta'), d;
    if (cta) {
      var b = zr(cta, Z), y2 = b.top + b.height / 2;
      d = 'M ' + R + ' ' + a0 + ' L ' + R + ' ' + (y2 - 60) + ' C ' + R + ' ' + (y2 - 10) + ', ' + (R - 20) + ' ' + y2 + ', ' + (b.right - 1) + ' ' + y2;
    } else {
      d = 'M ' + R + ' ' + a0 + ' L ' + R + ' ' + (c.bottom - 40);
    }
    track.setAttribute('d', d); drawP.setAttribute('d', d); len = drawP.getTotalLength(); drawP.style.strokeDasharray = len; update();
  }
  function lenAtY(yy) { var lo = 0, hi = len; for (var k = 0; k < 22; k++) { var m = (lo + hi) / 2; if (drawP.getPointAtLength(m).y < yy) lo = m; else hi = m; } return lo; }
  function update() {
    if (!on || !len) return;
    // de kop van de lijn staat steeds op 60% van de schermhoogte
    var Z = zf(), yStart = drawP.getPointAtLength(0).y, yEnd = drawP.getPointAtLength(len).y;
    var yHead = (window.innerHeight * .6 - main.getBoundingClientRect().top) / Z;
    var l = yHead <= yStart ? 0 : (yHead >= yEnd ? len : lenAtY(yHead));
    drawP.style.strokeDashoffset = len - l; var pt = drawP.getPointAtLength(l);
    dot.querySelectorAll('circle').forEach(function (ci) { ci.setAttribute('cx', pt.x); ci.setAttribute('cy', pt.y); }); dot.style.opacity = l > 2 ? 1 : 0;
  }
  window.addEventListener('scroll', update, { passive: true }); window.addEventListener('resize', build); window.addEventListener('load', build);
  if (document.fonts) document.fonts.ready.then(build);
  var lastH = 0; setInterval(function () { var h = main.offsetHeight; if (h !== lastH) { lastH = h; build(); } }, 800);
  build();
})();
