<?php
/* Page loader (every page; was homepage only until 2026-12-10): a safari jeep drives along a forest road, its headlights
   draw the logo in, a gold shine runs across it, then the curtain lifts and the
   hero's own intro starts. Shown on every load of the homepage; with reduced
   motion it stands still and fades out. Pure CSS animation (transform / opacity / clip-path) plus a tiny script;
   js/redesign.js calls jjjLoaderClose() when the hero's images are ready. */
?>
<style>
  html.jl-on, html.jl-on body { overflow: hidden; }
  .jl {
    position: fixed; inset: 0; z-index: 100000;
    display: grid; place-items: center;
    background:
      radial-gradient(900px 520px at 50% 38%, rgba(239, 168, 14, .14), transparent 65%),
      linear-gradient(180deg, #0a1b18 0%, #0f2521 60%, #0a1a17 100%);
    transition: transform .9s cubic-bezier(.76, 0, .24, 1), visibility 0s .9s;
  }
  .jl.is-out { transform: translateY(-100%); visibility: hidden; }
  .jl__in { display: flex; flex-direction: column; align-items: center; width: min(560px, 86vw); transition: transform .9s cubic-bezier(.76, 0, .24, 1), opacity .5s; }
  .jl.is-out .jl__in { transform: translateY(40%); opacity: 0; }

  /* the logo, drawn in from left to right as the jeep passes under it */
  .jl__logo { position: relative; width: clamp(130px, 14vw, 180px); aspect-ratio: 215 / 166; }
  .jl__logo img { display: block; width: 100%; height: auto; clip-path: inset(0 100% 0 0); filter: drop-shadow(0 10px 24px rgba(0, 0, 0, .45)); animation: jl-draw 1.25s .35s cubic-bezier(.65, 0, .35, 1) forwards; }
  .jl__shine { position: absolute; inset: 0; overflow: hidden; pointer-events: none;
    -webkit-mask: url(images/foot-logo.png) center / 100% 100% no-repeat; mask: url(images/foot-logo.png) center / 100% 100% no-repeat; }
  .jl__shine::before { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 45%;
    background: linear-gradient(100deg, transparent, rgba(255, 236, 170, .9), transparent);
    transform: translateX(-120%); animation: jl-shine .9s 1.6s ease-in-out forwards; }

  /* the road: the jeep drives across, wheels turning, lamps lighting the way */
  .jl__road { position: relative; width: 100%; height: 64px; margin-top: 22px; overflow: hidden; }
  .jl__road::after { content: ""; position: absolute; left: 0; right: 0; bottom: 8px; height: 1px;
    background: linear-gradient(90deg, transparent, rgba(252, 205, 82, .55) 20%, rgba(252, 205, 82, .55) 80%, transparent); }
  .jl__trees { position: absolute; left: 0; right: 0; bottom: 8px; width: 100%; height: 40px; opacity: .55; }
  .jl__drive { position: absolute; inset: 0; transform: translateX(-28%); animation: jl-drive 1.9s .1s cubic-bezier(.45, .05, .4, .95) forwards; }
  .jl__car { position: absolute; left: 0; bottom: 6px; width: 104px; animation: jl-bump .32s ease-in-out infinite alternate; }
  .jl__car > svg { display: block; width: 100%; height: auto; }
  .jl__beam { position: absolute; left: 92%; top: 38%; width: 130px; height: 34px; transform: translateY(-50%);
    background: radial-gradient(closest-side at 0 50%, rgba(255, 240, 190, .55), transparent); }
  .jl__wheel { position: absolute; top: 58.3%; width: 17.65%; animation: jl-roll .5s linear infinite; }
  .jl__wheel svg { display: block; width: 100%; height: auto; }
  .jl__wheel--r { left: 14.7%; } .jl__wheel--f { left: 69.1%; }

  /* only seen if the page is slow: three dots keep breathing under the road */
  .jl__dots { display: flex; gap: 8px; margin-top: 18px; opacity: 0; animation: jl-fade .4s 2.3s forwards; }
  .jl__dots i { width: 6px; height: 6px; border-radius: 50%; background: #fccd52; animation: jl-dot 1s ease-in-out infinite; }
  .jl__dots i:nth-child(2) { animation-delay: .15s; } .jl__dots i:nth-child(3) { animation-delay: .3s; }

  @keyframes jl-draw { to { clip-path: inset(0 0 0 0); } }
  @keyframes jl-shine { to { transform: translateX(260%); } }
  @keyframes jl-drive { to { transform: translateX(100%); } }
  @keyframes jl-bump { to { transform: translateY(-1.5px); } }
  @keyframes jl-roll { to { transform: rotate(360deg); } }
  @keyframes jl-fade { to { opacity: 1; } }
  @keyframes jl-dot { 0%, 100% { transform: scale(.6); opacity: .4; } 50% { transform: scale(1); opacity: 1; } }

  /* phones/computers set to reduce motion: the same screen, standing still (logo
     drawn, jeep parked mid-road, dots steady), and it fades out instead of sliding */
  @media (prefers-reduced-motion: reduce) {
    .jl *, .jl *::before { animation: none !important; }
    .jl__logo img { clip-path: none; }
    .jl__drive { transform: translateX(42%); }
    .jl__dots { opacity: 1; }
    .jl { transition: opacity .45s ease, visibility 0s .45s; }
    .jl.is-out { transform: none; opacity: 0; }
    .jl.is-out .jl__in { transform: none; }
  }
</style>
<div class="jl" id="jl" aria-hidden="true">
  <div class="jl__in">
    <div class="jl__logo"><img src="images/foot-logo.png" alt="" width="215" height="166"><span class="jl__shine"></span></div>
    <div class="jl__road">
      <svg class="jl__trees" viewBox="0 0 560 40" preserveAspectRatio="none"><path fill="#16362f" d="M0,40V30L14,18L22,28L34,8L46,26L58,20L70,30L84,12L96,28L110,22L124,32L140,14L152,26L166,20L178,30L194,6L206,26L220,18L234,30L250,16L262,28L278,22L292,32L306,10L320,28L334,20L348,30L362,14L376,26L390,18L404,30L420,8L432,26L446,22L460,32L474,16L488,28L502,20L516,30L532,12L546,26L560,22V40Z"/></svg>
      <div class="jl__drive">
        <div class="jl__car">
          <span class="jl__beam"></span>
          <svg viewBox="0 0 136 60"><defs><linearGradient id="jlBody" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6d8250"/><stop offset=".3" stop-color="#536538"/><stop offset="1" stop-color="#303c22"/></linearGradient><linearGradient id="jlTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7b27e"/><stop offset="1" stop-color="#8f7d52"/></linearGradient></defs><rect x="4.5" y="25" width="7" height="17" rx="2.8" fill="#151915"/><path d="M15,24V10M52,24V10" stroke="#262e1e" stroke-width="2.2" stroke-linecap="round"/><path d="M11,11.5Q11,6.5 16,6.5H86Q89.6,6.5 89,9.8L88.6,11.5Z" fill="url(#jlTop)"/><path d="M90.2,23.5L86.4,11.2H88.8L92.8,23.5Z" fill="#a9c6cc" fill-opacity=".35"/><path d="M91.6,24L87.4,10" stroke="#2b3423" stroke-width="2.4" stroke-linecap="round"/><path d="M12,46Q10,46 10,44V26Q10,23.5 12.5,23.5H90L95,28.5L123,30Q129.5,30.6 129.5,36V44Q129.5,46 127.5,46H119.5A13.5,13.5 0 0 0 92.5,46H45.5A13.5,13.5 0 0 0 18.5,46Z" fill="url(#jlBody)"/><path d="M56,25.5V44.5M11,34.5H91" stroke="#28321e" stroke-width="1"/><path d="M11,24.1H89.6L94.6,29.1L123,30.7" fill="none" stroke="#d2ebd7" stroke-opacity=".45" stroke-width=".9"/><rect x="124" y="40.5" width="10" height="3.6" rx="1.5" fill="#1b2017"/><circle cx="128.8" cy="34" r="2.4" fill="#fffbe6"/><rect x="9.6" y="27" width="2.6" height="5" rx="1" fill="#ff5a3c"/></svg>
          <span class="jl__wheel jl__wheel--r"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.6" fill="#0f110f"/><circle cx="12" cy="12" r="6.2" fill="#5e6852"/><path d="M12,7.2V9.6M16.6,10.5L14.3,11.3M14.8,15.9L13.4,13.9M9.2,15.9L10.6,13.9M7.4,10.5L9.7,11.3" stroke="#272c23" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="12" r="1.7" fill="#272c23"/></svg></span>
          <span class="jl__wheel jl__wheel--f"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11.6" fill="#0f110f"/><circle cx="12" cy="12" r="6.2" fill="#5e6852"/><path d="M12,7.2V9.6M16.6,10.5L14.3,11.3M14.8,15.9L13.4,13.9M9.2,15.9L10.6,13.9M7.4,10.5L9.7,11.3" stroke="#272c23" stroke-width="1.5" stroke-linecap="round"/><circle cx="12" cy="12" r="1.7" fill="#272c23"/></svg></span>
        </div>
      </div>
    </div>
    <div class="jl__dots"><i></i><i></i><i></i></div>
  </div>
</div>
<script>
  (function () {
    var d = document.documentElement, L = document.getElementById('jl'), done = false, res;
    var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    d.classList.add('jl-on');
    var t0 = Date.now(), MIN = still ? 400 : 2300, MAX = 13000;
    window.jjjLoader = new Promise(function (r) { res = r; });
    /* lift the curtain: not before the drive and the shine have played, and not before
       the banner's pictures are in (slow phones), but never later than MAX */
    window.jjjLoaderClose = function () {
      if (done) return; done = true;
      setTimeout(function () {
        L.classList.add('is-out');
        d.classList.remove('jl-on');
        setTimeout(res, 200);
        setTimeout(function () { if (L.parentNode) L.parentNode.removeChild(L); }, 1000);
      }, Math.max(0, MIN - (Date.now() - t0)));
    };
    setTimeout(window.jjjLoaderClose, MAX);
    /* inner pages have no homepage banner to call jjjLoaderClose(): lift the curtain
       once the page is built (its photos keep loading behind), at the latest after 4 s */
    <?php if (basename($_SERVER['SCRIPT_NAME']) !== 'index.php'): ?>
    if (document.readyState !== 'loading') window.jjjLoaderClose();
    else document.addEventListener('DOMContentLoaded', window.jjjLoaderClose);
    setTimeout(window.jjjLoaderClose, 4000);
    <?php endif; ?>
  })();
</script>
