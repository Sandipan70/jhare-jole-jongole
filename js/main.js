
/* jquery.lazy hides each image while it loads and then calls .show(0), which runs
   jQuery's animation code and makes the browser recalculate the whole page's
   styles for every image (dozens of times while a phone opens the page). This
   effect just shows the image again, with the same result on screen. */
$.fn.jjjReveal = function () {
  return this.each(function () { this.style.display = ''; });
};
$(function() {
  $('.lazy').lazy({ effect: 'jjjReveal' });
});

$("map").imageMapResize();

$(document).ready(function(){
    // Show popup every time home page loads
    $("#onload-popup").addClass("active");

    // Close button
    $(".close-btn").click(function(){
        $("#onload-popup").removeClass("active");
    });

    // Click outside
    $("#onload-popup").click(function(e){
        if($(e.target).is("#onload-popup")){
            $("#onload-popup").removeClass("active");
        }
    });
});


$('.inner-banner1 .banner-slider').owlCarousel({
    // loop: true,
    margin: 0,
    nav: false,
    dots: false,
    responsive: {
        0: {
            items: 1
        },
        600: {
            items: 1
        },
        1000: {
            items: 1
        }
    }
})

/* banquet background parallax: not on the redesigned homepage (.hp-sec), where
   the photo sits under a dark overlay and moving it on every scroll event
   (a layout read plus a repaint each time) made scrolling stutter */
if ($('.banquet-section').length && !document.querySelector('.hp-sec')) {
  $(window).on('scroll', function() {
    var scrollTop = $(window).scrollTop();
    var parallaxSpeed = 0.3; // joto kom hobe toto slow parallax speed
    $('.banquet-section').css('background-position', 'center ' + (-scrollTop * parallaxSpeed) + 'px');
  });
}

/* the carousels (slick + owl). On the redesigned homepage they sit in sections
   far below the banner, so they start when the browser is idle instead of while
   the page loads (they were one long task right when the banner intro begins);
   js/home.js calls jjjSliders() before it builds the sections, whichever comes first */
var sliderSteps = [function () {
  $('#slick-row').slick({
      rows: 2,
      dots: false,
      arrows: true,
      infinite: false,
      speed: 300,
      slidesToShow: 3,
      slidesToScroll: 3,
      prevArrow: "<button type='button' class='slick-prev'><i class='fa-solid fa-chevron-left'></i></button>",
      nextArrow: "<button type='button' class='slick-next'><i class='fa-solid fa-chevron-right'></i></button>",
  
      responsive: [
          {
            breakpoint: 991,
            settings: {
              slidesToShow: 2,
              slidesToScroll: 2,
            }
          },
          {
            breakpoint: 767,
            settings: {
              slidesToShow: 1,
              slidesToScroll: 1,
            }
          }
      ]
  });
}];

/* one step per room slider pair, run when its room comes near the screen */
var nearSteps = [];
$('.syning-slick').each(function() {
  var group = this;
  nearSteps.push([group, function () {
      const $group = $(group);
      const $for = $group.find('.slider-for');
      const $nav = $group.find('.slider-nav');
  
      $for.slick({
          slidesToShow: 1,
          slidesToScroll: 1,
          arrows: false,
          fade: true,
          draggable: false,
          swipe: false,
          asNavFor: $nav
      });
  
      $nav.slick({
          slidesToShow: 3,
          slidesToScroll: 1,
          arrows: false,
          focusOnSelect: true,
          asNavFor: $for
      });
  }]);
});

sliderSteps.push(function () {
  $('.about-slider').owlCarousel({
      loop: false,
      margin: 10,
      nav: true,
      dots: false,
      responsive: {
          0: {
              items: 1
          },
          600: {
              items: 1
          },
          1000: {
              items: 1
          }
      }
  })
  
  $('.slider').owlCarousel({
      loop: true,
      margin: 10,
      nav: true,
      dots: false,
      autoplay: true,
      responsive: {
          0: {
              items: 1
          },
          600: {
              items: 4
          },
          1000: {
              items: 4
          }
      }
  })
  $('.testimonial-slider').owlCarousel({
      loop: true,
      margin: 10,
      nav: false,
      dots: true,
      autoplay: true,
      responsive: {
          0: {
              items: 1
          },
          600: {
              items: 1
          },
          1000: {
              items: 1
          }
      }
  })
});
/* idle: each step is its own short task. Called directly (home.js before it
   builds the sections, or any page without the redesign): the rest run at once */
function runNear(i) { var f = nearSteps[i] && nearSteps[i][1]; if (f) { nearSteps[i][1] = null; f(); } }
window.jjjSliders = function (skipNear) {
  while (sliderSteps.length) sliderSteps.shift()();
  if (skipNear) return;
  for (var i = 0; i < nearSteps.length; i++) runNear(i);
};
if (document.querySelector('.hp-sec') && window.requestIdleCallback) {
  /* the room sliders wait until their room is within about a screen of view:
     setting them up was the longest task while a phone opens the page */
  if (window.IntersectionObserver) {
    var nearIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        nearIO.unobserve(e.target);
        var i = nearSteps.map(function (n) { return n[0]; }).indexOf(e.target);
        if (i > -1) setTimeout(function () { runNear(i); }, 0);
      });
    }, { rootMargin: '100% 0px' });
    nearSteps.forEach(function (n) { nearIO.observe(n[0]); });
  } else {
    nearSteps.forEach(function (n, i) { sliderSteps.push(function () { runNear(i); }); });
  }
  window.addEventListener('load', function () {
    (function idleStep() {
      if (!sliderSteps.length) return;
      requestIdleCallback(function () { if (sliderSteps.length) sliderSteps.shift()(); idleStep(); }, { timeout: 4000 });
    })();
  });
} else {
  window.jjjSliders();
}




// fancy-box js
// Fancybox.bind("[data-fancybox]", {

// });

// // jQuery code
// $(document).ready(function () {
//     // Toggle menu when clicking on trigger (you can replace with your own toggle button)
//     // $(".onclick-menu").on("click", function (e) {
//     //     e.stopPropagation(); // Stop click from bubbling to document
//     //     $("#menu").slideToggle();
//     // });

//     // Hide when clicking outside
//     $(document).on("click", function (e) {
//         if (!$(e.target).closest("#menu, .onclick-menu").length) {
//             $("#menu").slideUp();
//         }
//     });
// });

// $(document).on("click", function (e) {
//     if (!$(e.target).closest("#menu, .onclick-menu").length) {
//         $("#menu").slideUp();
//     }
// });




// rooms-tabs
let tabs = document.querySelectorAll(".tab_btn");
let allcont = document.querySelectorAll(".content_box .content")

tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => {
        tabs.forEach(tab => {
            tab.classList.remove("active")
        })
        tab.classList.add("active")
        allcont.forEach(cont => {
            cont.classList.remove("active")
        })
        allcont[idx].classList.add("active")
    })
})



// ---------- GUEST DROPDOWN ----------
// const guestInput = document.getElementById("guests");
// const guestDropdown = document.getElementById("guestDropdown");
// guestInput.addEventListener("focus", () => guestDropdown.style.display = "block");
// document.addEventListener("click", e => {
//   if (!guestDropdown.contains(e.target) && e.target !== guestInput)
//     guestDropdown.style.display = "none";
// });

// document.querySelectorAll(".counter").forEach(counter => {
//   const minus = counter.querySelector(".minus");
//   const plus = counter.querySelector(".plus");
//   const count = counter.querySelector(".count");

//   plus.addEventListener("click", () => count.textContent = parseInt(count.textContent) + 1);
//   minus.addEventListener("click", () => {
//     if (parseInt(count.textContent) > 0)
//       count.textContent = parseInt(count.textContent) - 1;
//   });
// });

// document.getElementById("doneBtn").addEventListener("click", () => {
//   const adults = document.getElementById("adults").textContent;
//   const children = document.getElementById("children").textContent;
//   const rooms = document.getElementById("rooms").textContent;
//   guestInput.value = `${adults} adults · ${children} children · ${rooms} room`;
//   guestDropdown.style.display = "none";
// });


$(document).ready(function() {
  const $guestInput = $("#guests");
  const $guestDropdown = $("#guestDropdown");

  // Show dropdown when input focused
  $guestInput.on("focus", function() {
    $guestDropdown.show();
  });

  // Hide dropdown when clicking outside
  $(document).on("click", function(e) {
    if (!$(e.target).closest($guestDropdown).length && !$(e.target).is($guestInput)) {
      $guestDropdown.hide();
    }
  });

  // Counter functionality
  $(".counter").each(function() {
    const $counter = $(this);
    const $minus = $counter.find(".minus");
    const $plus = $counter.find(".plus");
    const $count = $counter.find(".count");

    $plus.on("click", function(e) {
      e.preventDefault();
      $count.text(parseInt($count.text()) + 1);
    });

    $minus.on("click", function(e) {
      e.preventDefault();
      let current = parseInt($count.text());
      if (current > 0) {
        $count.text(current - 1);
      }
    });
  });

  // Done button
  $("#doneBtn").on("click", function(e) {
    e.preventDefault();
    const adults = $("#adults").text();
    const children = $("#children").text();
    const rooms = $("#rooms").text();
    $guestInput.val(`${adults} adults · ${children} children · ${rooms} room`);
    $guestDropdown.hide();
  });
});

// window.onload = function () {
//   document.getElementById("popup-overlay").style.display = "flex";
// };

// Close when clicking ×
// document.getElementById("close-popup").onclick = function () {
//   document.getElementById("popup-overlay").style.display = "none";
// };

// Close when clicking background
// document.getElementById("popup-overlay").onclick = function (e) {
//   if (e.target.id === "popup-overlay") {
//     document.getElementById("popup-overlay").style.display = "none";
//   }
// };


// read-more js
document.addEventListener("DOMContentLoaded", function () {
    const readMoreBtns = document.querySelectorAll(".read_more");

    readMoreBtns.forEach(btn => {
        btn.addEventListener("click", function () {
            const hiddenText = this.previousElementSibling;

            if (!hiddenText || !hiddenText.classList.contains("hidden_txt")) return;

            if (hiddenText.style.display === "block") {
                hiddenText.style.display = "none";
                this.textContent = "Read more";
            } else {
                hiddenText.style.display = "block";
                this.textContent = "Read less";
            }
        });
    });
});