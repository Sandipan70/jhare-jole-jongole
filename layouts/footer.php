<!-- =======================
     FOOTER (Optimized)
======================== -->
<footer class="footer">
  <div class="container">
    <div class="row">

      <div class="col-lg-3">
        <div class="foot-logo">
          <!-- Below the fold: lazy + decoding + fixed size to prevent CLS -->
          <img src="images/foot-logo.png"
               alt="Jhore Jole Jongole"
               width="220" height="147"
               loading="lazy"
               decoding="async">
        </div>
      </div>

      <div class="col-lg-3 col-6">
        <div class="foot-cont">
          <h4>Links</h4>
          <ul class="foot-list">
            <li><a href="index.php">Home</a></li>
            <li><a href="rooms.php">Rooms</a></li>
            <li><a href="cuisine-of-forrest.php">Cuisine of Forrest</a></li>
            <li><a href="activity.php">Activities</a></li>
          </ul>
        </div>
      </div>

      <div class="col-lg-3 col-6">
        <div class="foot-cont">
          <h4>&nbsp;</h4>
          <ul class="foot-list">
            <li><a href="safari.php">Jungle Safari</a></li>
            <li><a href="gallery.php">Gallery</a></li>
            <li><a href="edutourism.php">Edutourism</a></li>
            <li><a href="contact.php">Contact</a></li>
          </ul>
        </div>
      </div>

      <div class="col-lg-3">
        <div class="foot-cont">
          <h4>Location</h4>
          <ul class="foot-list foot-contact">
            <h4>Phone Support</h4>
            <li class="ph-no">
              <!-- tel should not contain spaces -->
              <a href="tel:+916294798832">+91 6294798832</a>
            </li>
            <li class="address">
              South 24 Parganas, Lot No 126, West Bengal - 743312
            </li>
            <li>
              <!-- FIX: mail link should be mailto: -->
              <a href="mailto:technoecoresort@gmail.com" class="mail-id">
                technoecoresort@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="col-12">
        <div class="foot-bottom">
          <div class="foot-copyright">
            <p>We Are Here to Answer All Your Questions</p>
          </div>

          <div class="social">
            <ul class="social-lists">
              <li>
                <a href="https://www.facebook.com/jharkhaliresort/"
                   target="_blank" rel="noopener">
                  <i class="fa-brands fa-facebook-f" aria-hidden="true"></i>
                  <span class="visually-hidden">Facebook</span>
                </a>
              </li>
              <li>
                <a href="https://www.instagram.com/jhorejolejongole/"
                   target="_blank" rel="noopener">
                  <i class="fa-brands fa-instagram" aria-hidden="true"></i>
                  <span class="visually-hidden">Instagram</span>
                </a>
              </li>
              <li>
                <a href="https://www.youtube.com/@Jhorejolejongole_Sundarbans"
                   target="_blank" rel="noopener">
                  <i class="fa-brands fa-youtube" aria-hidden="true"></i>
                  <span class="visually-hidden">YouTube</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div class="col-12">
        <div class="foot-bottom-para">
          <p><a href="privacy_policy.php">Privacy &amp; Cancellation Policy</a></p>
          <p><a href="terms_conditions.php">Terms &amp; Conditions</a></p>
        </div>
      </div>

    </div>
  </div>
</footer>




<!-- =======================
     JS (Optimized)
     Put these just before </body>
======================== -->
<script src="js/jquery.min.js" defer></script>
<script src="js/bootstrap.min.js" defer></script>
<script src="js/plugins.min.js" defer></script>
<script src="js/slick.min.js" defer></script>
<script src="js/jquery.lazy.plugins.min.js" defer></script>
<script src="js/main.js?v=8" defer></script>
<!-- Redesign animations (GSAP + ScrollTrigger, self-hosted) -->
<script src="js/vendor/gsap.min.js" defer></script>
<script src="js/vendor/ScrollTrigger.min.js" defer></script>
<!-- Smooth scrolling (Lenis, self-hosted) + header behaviour, every page -->
<script src="js/vendor/lenis.min.js" defer></script>
<script src="js/site.js?v=10" defer></script>
<script src="js/booking.js?v=8" defer></script>
<!-- homepage banner motion (vanilla JS; js/redesign.js, the old scene, is no longer loaded) -->
<script src="js/hero.js?v=14" defer></script>
<script src="js/home.js?v=81" defer></script>
<?php if (basename($_SERVER["SCRIPT_NAME"]) !== "index.php"): ?>
<script src="js/inner.js?v=31" defer></script>
<?php endif; ?>
