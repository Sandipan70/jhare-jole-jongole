<?php include('layouts/header.php');?>

</div>

<!-- holds the banner while you scroll on computers (css/hero.css: the banner is sticky inside
     it). Not a ScrollTrigger pin: that moved the banner out of the page and back on every
     refresh, restarting its animations. The pin-spacer class tells js/home.js it is held. -->
<div class="pin-spacer jb-pin">
<section class="jjj-hero jb" id="jjj-hero" aria-label="Jhore Jole Jongole, Eco Heritage Resort, Jharkhali, Sundarbans">
    <!-- Golden-hour river scene, drawn in layers (decorative only). The resort
         on the far bank is the focal point. Styles: css/hero.css, motion: js/hero.js -->
    <div class="jb-scene" aria-hidden="true">
        <div class="jb-layer jb-far" data-px="5">
            <div class="jb-sky"></div>
            <!-- the low sun between the forest and the resort: its glow and soft
                 rays breathe, it rises into place on load and sinks as you scroll -->
            <div class="jb-sunlight"><span class="jb-glow"></span><img class="jb-rays" src="images/hero/rays.svg" alt="" width="1000" height="500" decoding="async"></div>
            <span class="jb-sun"></span>
            <!-- a few birds crossing the evening sky (css/hero.css) -->
            <div class="jb-birds"><div class="jb-flock"><i></i><i></i><i></i><i></i><i></i></div><div class="jb-flock jb-flock--b"><i></i><i></i><i></i></div></div>
            <div class="jb-water"></div>
            <!-- the sun's light on the river: a warm band and a glittering path -->
            <div class="jb-sunlight jb-sunlight--water"><span class="jb-sunpath"></span><span class="jb-glitter"><img src="images/hero/glitter-a.svg" alt="" width="490" height="270" decoding="async"><img src="images/hero/glitter-b.svg" alt="" width="490" height="270" decoding="async"></span></div>
            <img class="jb-forest" src="images/hero/treeline-mid.svg" alt="" width="1920" height="330" decoding="async">
            <span class="jb-mist"></span>
            <!-- the far tiger walks slowly along the forest edge (its stride is inside tiger-walk.svg;
                 the walk across is css/hero.css). Reduced motion: the still picture -->
            <picture class="jb-tiger-wrap"><source media="(prefers-reduced-motion: reduce)" srcset="images/hero/tiger.svg"><img class="jb-tiger" src="images/hero/tiger-walk.svg" alt="" width="400" height="200" loading="lazy" decoding="async"></picture>
            <!-- night only: fireflies over the far forest (css/hero.css) -->
            <div class="jb-ff jb-ff--far"><i style="left:47.7%;top:calc(var(--hz) + -5.7%);--d:-3.9s;--t:4.7s;--b:1.9s"></i><i style="left:39.7%;top:calc(var(--hz) + -1.7%);--d:-4.6s;--t:6.9s;--b:3.6s"></i><i style="left:39.4%;top:calc(var(--hz) + -5.7%);--d:-3.4s;--t:4.8s;--b:2.8s"></i></div>
        </div>
        <div class="jb-layer jb-resort" data-px="9">
            <img class="jb-resort__refl" src="images/hero/resort.svg?v=4" alt="" width="1000" height="400" decoding="async">
            <!-- night only: the resort's lights mirrored in the river (css/hero.css, html.jj-night) -->
            <img class="jb-resort__lrefl" src="images/hero/resort-lights.svg?v=1" alt="" width="1000" height="400" loading="lazy" decoding="async">
            <div class="jb-shimmer"><i></i><i></i></div>
            <img class="jb-resort__img" src="images/hero/resort.svg?v=4" alt="Jhore Jole Jongole resort on the riverbank at golden hour" width="1000" height="400" fetchpriority="high" decoding="async">
            <!-- night only: the resort's windows and lamps lit, with a soft bloom round them -->
            <img class="jb-resort__lights jb-resort__bloom" src="images/hero/resort-lights.svg?v=1" alt="" width="1000" height="400" loading="lazy" decoding="async">
            <img class="jb-resort__lights" src="images/hero/resort-lights.svg?v=1" alt="" width="1000" height="400" loading="lazy" decoding="async">
            <!-- night only: fireflies in the island's trees -->
            <div class="jb-ff jb-ff--island"><i style="left:80.2%;top:calc(var(--hz) + -6.9%);--d:-5.6s;--t:5.3s;--b:2.6s"></i><i style="left:59.1%;top:calc(var(--hz) + -12.4%);--d:-2.9s;--t:4.5s;--b:2s"></i><i style="left:85.9%;top:calc(var(--hz) + -3.2%);--d:-3.5s;--t:6.9s;--b:2.6s"></i></div>
            <!-- the resort flag with the logo, waving on the main roof -->
            <div class="jb-flag"><span class="jb-flag__pole"></span><div class="jb-flag__cloth"><i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i><i style="--i:3"></i><i style="--i:4"></i><i style="--i:5"></i><i style="--i:6"></i><i style="--i:7"></i><i style="--i:8"></i><i style="--i:9"></i><i style="--i:10"></i><i style="--i:11"></i></div></div>
        </div>
        <!-- fish: shadows gliding under the surface, and now and then one leaps (js/hero.js) -->
        <div class="jb-layer jb-fish" data-px="12"></div>
        <div class="jb-layer jb-river" data-px="14">
            <!-- the boatman rows in from the far right carrying a Book Now sign (css/hero.css);
                 it stops while the pointer is on it, so the sign is easy to click -->
            <div class="jb-boat">
                <a class="jb-boat__book" href="https://reservations.hotel-spider.com/03m67c56482208c5" target="_blank" rel="noopener" data-bk="hero-boat"><span class="jb-boat__cloth"><span>Book Now</span><svg viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h20M16 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></a>
                <img src="images/hero/boat-dinghy.svg" alt="" width="420" height="170" loading="lazy" decoding="async">
                <!-- night only: a small lantern on the boat, and its glint on the water -->
                <span class="jb-boat__lamp" aria-hidden="true"></span>
                <!-- the water the boat cuts: ripples at the bow, a foam wake trailing behind -->
                <span class="jb-boat__bow" aria-hidden="true"><i></i><i></i></span>
                <svg class="jb-boat__wake" viewBox="0 0 240 24" preserveAspectRatio="none" aria-hidden="true"><path d="M0 11C50 10 130 6 240 1"/><path d="M0 13C50 14 130 18 240 23"/><path d="M2 11.6C70 11 150 9.5 230 8"/><path d="M2 12.4C70 13 150 14.5 230 16"/><path d="M0 12H160"/></svg>
                <img class="jb-boat__refl" src="images/hero/boat-dinghy.svg" alt="" width="420" height="170" loading="lazy" decoding="async">
            </div>
        </div>
        <div class="jb-layer jb-bank" data-px="22">
            <img src="images/hero/bank-left.svg?v=2" alt="" width="1200" height="560" loading="lazy" decoding="async">
            <!-- night only: fireflies in the near trees -->
            <div class="jb-ff jb-ff--near"><i style="left:20.2%;top:71.6%;--d:-4.9s;--t:5.7s;--b:3.3s"></i><i style="left:16.4%;top:83%;--d:-2.6s;--t:3.1s;--b:4s"></i><i style="left:7.5%;top:68.2%;--d:-2.2s;--t:4.7s;--b:3.5s"></i><i style="left:21.9%;top:69.3%;--d:-1.4s;--t:5.7s;--b:2.4s"></i></div>
        </div>
        <span class="jb-veil"></span>
        <!-- darkens a little as the banner zooms away on scroll -->
        <span class="jb-shade"></span>
    </div>

    <div class="jb-copy">
        <div class="jb-copy__in">
            <p class="jb-tag jb-anim" style="--i:0">ছোট ছুটিতে সুন্দরীদের দেশে</p>
            <h1 class="jb-title jb-anim" style="--i:1">Jhore Jole Jongole</h1>
            <p class="jb-sub jb-anim" style="--i:2">No river can stop you from reaching us <span>– Drive all the way.</span></p>
            <div class="jb-cta jb-anim" style="--i:3">
                <a href="https://reservations.hotel-spider.com/03m67c56482208c5" class="jb-btn jb-btn--gold" data-bk="hero"
                   target="_blank" rel="noopener">Book Your Stay</a>
                <a href="rooms.php" class="jb-btn jb-btn--line">Explore Rooms</a>
            </div>
        </div>
    </div>
</section>
</div>

<section class="about-sec hp-sec hp-about" id="about" style="min-height: 600px;">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="heading  text_center">
                    <span class="head_spn">ABOUT Us</span>
                    <h2>
                        WELCOME TO ECO HERITAGE RESORT
                        <span class="light-grn-clr"> JHARKHALI, SUNDARBANS</span>
                    </h2>
                </div>
                <div class="owl-carousel owl-theme about-slider">
                    <div class="item">
                        

                        <p>Welcome to <b>Jhore Jole Jongole – Eco Heritage Resort,</b> a serene getaway in the
                            Sundarbans, a UNESCO World Heritage Site known for its lush mangroves and rich wildlife,
                            where you may even glimpse the Royal Bengal Tiger. Our eco-friendly resort offers
                            comfortable, nature blended accommodations, guided boat tours, birdwatching, and warm
                            hospitality that brings local culture and wildlife to life. Enjoy authentic West Bengal
                            cuisine made from fresh local ingredients, relax with activities like swimming and cycling,
                            or host memorable events in our 2,000 square feet pillar less banquet hall. Whether you are
                            traveling with family, as a couple, or solo, Jhore Jole Jongole is the perfect place to
                            unwind and reconnect with nature.</p>
                        
                    </div>
                </div>
                <!-- Book Now under the About text (styles: css/booking.css .bk-inline) -->
                <div class="bk-inline bk-inline--about" data-bk-reveal>
                    <a class="bk-btn bk-btn--lg" href="https://reservations.hotel-spider.com/03m67c56482208c5"
                       target="_blank" rel="noopener" data-bk="about"><span>Book Now</span><svg class="bk-arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5"/></svg></a>
                </div>
                <div class="col-12">
                     <!-- <img class="lazy holi_banner" data-src="images/holi_banner.png" alt=""> -->
                    <!-- The arch: a short tour of the resort grounds behind green heritage
                         shutters that open when About comes into view, with two small prints
                         beside it (a room, and Jalsaghar's arched door at night).
                         Motion: js/home.js (aboutTour); styles: css/home.css. -->
                    <div class="bus-section">
                        <div class="bus-card">
                            <img class="lazy" data-src="images/home/rest-10-1200.webp" data-cap="Lakeside Evenings"
                                 alt="Palm-lined island garden in the resort lake at dusk">
                            <img class="hp-tour__slide" data-tour="images/home/hero/walkway-960.webp" data-cap="Lily Pond Walk"
                                 alt="White walkway over the lily pond to the resort cottages" decoding="async">
                            <img class="hp-tour__slide" data-tour="images/home/hero/pool-960.webp" data-cap="Swimming Pool"
                                 alt="The resort's swimming pool with palm trees and cottages" decoding="async">
                            <img class="hp-tour__slide" data-tour="images/home/hero/resort-960.webp" data-cap="The Resort"
                                 alt="Resort cottages with palm trees around the pond at golden hour" decoding="async">
                            <img class="hp-tour__slide" data-tour="images/home/hero/sunset-960.webp" data-cap="Sunset by the Pond"
                                 alt="Sun setting over the resort pond, with palm trees and cottages" decoding="async">
                            <div class="hp-tour__cap" aria-live="polite"><b>01</b><span>Lakeside Evenings</span></div>
                            <span class="hp-tour__time" aria-hidden="true"><i></i></span>
                        </div>
                        <!-- green heritage shutters over the arch; they swing open (outwards)
                             the first time About comes into view -->
                        <div class="hp-shutters" aria-hidden="true"><span class="hp-shutter hp-shutter--l"></span><span class="hp-shutter hp-shutter--r"></span></div>
                        <figure class="hp-snap hp-snap--hall"><span class="hp-snap__in"><img src="images/home/about/hall-560.webp"
                            alt="Jalsaghar's arched door lit up at night" width="560" height="372" loading="lazy" decoding="async"></span></figure>
                        <figure class="hp-snap hp-snap--room"><span class="hp-snap__in"><img src="images/home/about/room-560.webp"
                            alt="A guest room at Jhore Jole Jongole" width="560" height="420" loading="lazy" decoding="async"></span></figure>
                    </div>
                    <div class="hp-tour__thumbs" role="tablist" aria-label="Resort photos">
                        <button type="button" class="is-on" role="tab" aria-selected="true" aria-label="Lakeside Evenings"><img src="images/home/hero/lake-320.webp" alt="" loading="lazy" decoding="async"></button>
                        <button type="button" role="tab" aria-selected="false" aria-label="Lily Pond Walk" tabindex="-1"><img src="images/home/hero/walkway-320.webp" alt="" loading="lazy" decoding="async"></button>
                        <button type="button" role="tab" aria-selected="false" aria-label="Swimming Pool" tabindex="-1"><img src="images/home/hero/pool-320.webp" alt="" loading="lazy" decoding="async"></button>
                        <button type="button" role="tab" aria-selected="false" aria-label="The Resort" tabindex="-1"><img src="images/home/hero/resort-320.webp" alt="" loading="lazy" decoding="async"></button>
                        <button type="button" role="tab" aria-selected="false" aria-label="Sunset by the Pond" tabindex="-1"><img src="images/home/hero/sunset-320.webp" alt="" loading="lazy" decoding="async"></button>
                    </div>
                </div>
</section>

<section class="banquet-section lazy hp-sec hp-banquet" style="background-image: url(images/banner-bn-img.jpg);">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="align-items-baseline flex-column inner-heading room-hed">
                    <h2 class="mb-1">Jalsaghar <span class="more-light-grn">(Banquet)</span> <img class="line-img"
                            src="images/white_line.png" alt=""></h2>
                    <h5 class="bnqet-para">Pillar less Banquet</h5>
                </div>
            </div>

            <div class="col-lg-12">
                <ul class="rooms-lists width-6 img-padding">
                    <!-- <ul class="rooms-lists for-border"> -->

                    <li>
                        <a data-fancybox="gallery" href="images/bn-1.jpg" alt="">
                            <img data-src="small-images/sml-fig-01.jpg" class="lazy" alt="">
                        </a>
                    </li>

                    <li>
                        <a data-fancybox="gallery" href="images/bn-2.jpg" alt="">
                            <img data-src="small-images/sml-fig-02.jpg" class="lazy" alt="">
                        </a>
                    </li>

                   

                    <li>
                        <a data-fancybox="gallery" href="images/bn-6.jpg" alt="">
                            <img data-src="small-images/sml-fig-03.jpg" class="lazy" alt="">
                        </a>
                    </li>

                    <li>
                        <a data-fancybox="gallery" href="images/bnq-6.jpg" alt="">
                            <img data-src="small-images/sml-fig-04.jpg" class="lazy" alt="">
                        </a>
                    </li>

                    <li>
                        <a data-fancybox="gallery" href="images/bnq-7.jpg" alt="">
                            <img data-src="small-images/sml-fig-05.jpg" class="lazy" alt="">
                        </a>
                    </li>

                    <li>
                        <a data-fancybox="gallery" href="images/bnq-8.jpg" alt="">
                            <img data-src="small-images/sml-fig-06.jpg" class="lazy" alt="">
                        </a>
                    </li>

                  

                    <li>
                        <a data-fancybox="gallery" href="images/bnq-11.jpg" alt="">
                            <img data-src="small-images/sml-fig-07.jpg" class="lazy" alt="">
                        </a>
                    </li>

                    <li>
                        <a data-fancybox="gallery" href="images/bn-5.jpg" alt="">
                            <img data-src="small-images/sml-fig-08.jpg" class="lazy" alt="">
                        </a>
                    </li>
                    <li>
                        <a data-fancybox="gallery" href="images/bnq-12.jpg" alt="">
                            <img data-src="small-images/sml-fig-09.jpg" class="lazy" alt="">
                        </a>
                    </li>
                    <li>
                        <a data-fancybox="gallery" href="images/bnq-13.JPG" alt="">
                            <img data-src="small-images/sml-fig-10.jpg" class="lazy" alt="">
                        </a>
                    </li>

                </ul>
            </div>

            
        </div>
    </div>
</section>


<section class="room-sec cmn-sec hp-sec hp-rooms">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="room-hed">
                    <div class="heading">
                        <span class="head_spn">Room Type</span>
                        <h2>Ghore Baire <span class="light-grn-clr">(Accommodation)</span> <img class="line-img"
                                data-src="images/green_line.png" alt=""></h2>
                    </div>
                    <a href="rooms.php" class="btn book_btn view_btn">
                        View
                        All
                    </a>
                </div>
            </div>
            <div class="col-lg-6">
                <div class="room_dtls">

                    <div class="syning-slick">
                        <div class="slider-for">
                            <div class="room_img">
                                <img data-src="images/room/rm-1.jpg" class="lazy" alt>
                            </div>

                            <div class="room_img">
                                <img data-src="images/rr-1.jpg" class="lazy" alt>
                            </div>

                            <div class="room_img">
                                <img data-src="images/rr-3.jpg" class="lazy" alt>
                            </div>

                        </div>

                        <div class="slider-nav">
                            <div class="room_img">
                                <img data-src="images/room/rm-1.jpg" class="lazy" alt>
                            </div>

                            <div class="room_img">
                                <img data-src="images/rr-1.jpg" class="lazy" alt>
                            </div>

                            <div class="room_img">
                                <img data-src="images/rr-3.jpg" class="lazy" alt>
                            </div>
                        </div>
                    </div>

                    <!-- <div class="room_img">
                                <img data-src="images/room/rm-1.jpg" class="lazy" alt>
                            </div> -->
                    <div class="room_txt">
                        <h3>Executive Rooms</h3>
                        <a href="https://reservations.hotel-spider.com/03m67c56482208c5" class="book_btn"
                            target="_blank">Book Now</a>
                    </div>
                </div>
            </div>
            <div class="col-lg-6">
                <div class="room_dtls">

                    <div class="syning-slick">
                        <div class="slider-for">
                            <div class="room_img">
                                <img data-src="images/room/rm-2.jpg" class="lazy" alt>
                            </div>

                            <div class="room_img">
                                <img data-src="images/rr-4.jpeg" class="lazy" alt>
                            </div>

                            <div class="room_img">
                                <img data-src="images/rr-5.jpg" class="lazy" alt>
                            </div>

                        </div>

                        <div class="slider-nav">
                            <div class="room_img">
                                <img data-src="images/room/rm-2.jpg" class="lazy" alt>
                            </div>

                            <div class="room_img">
                                <img data-src="images/rr-4.jpeg" class="lazy" alt>
                            </div>

                            <div class="room_img">
                                <img data-src="images/rr-5.jpg" class="lazy" alt>
                            </div>
                        </div>
                    </div>

                    <!-- <div class="room_img">
                                <img data-src="images/room/rm-2.jpg" class="lazy" alt>
                            </div> -->
                    <div class="room_txt">
                        <h3>Premium Rooms</h3>
                        <a href="https://reservations.hotel-spider.com/03m67c56482208c5" class="book_btn"
                            target="_blank">Book Now</a>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>


<section class="cmn-sec sm-screen-pt hp-sec hp-mosaic hp-cuisine">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="room-hed mb-0">
                    <div class="heading">
                        <span class="head_spn">Food Type</span>
                        <h2>Aranyer Ahar <span class="light-grn-clr">(Cuisine of Forrest)</span> <img class="line-img"
                                data-src="images/green_line.png" alt=""></h2>
                    </div>
                    <a href="cuisine-of-forrest.php" class="btn book_btn view_btn mb-2 mb-sm-0">
                        View
                        All
                    </a>
                </div>
            </div>
          

            <div class="col-lg-4">
                <div class="acti-fig">
                    <figure>
                        <a data-fancybox="gallery" href="images/food-2.jpg" alt="">
                            <img data-src="images/food-sm-2.jpg" alt="" class="w-100 lazy">
                        </a>
                        <figcaption>ILISH</figcaption>
                    </figure>
                </div>
            </div>

            <div class="col-lg-4">
                <div class="row">
                    <div class="col-lg-6">
                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/paturi-2.jpg" alt="">
                                    <img data-src="small-images/aranyer_ahar_02.jpg" alt="" class="w-100 lazy">
                                </a>
                                <figcaption>ILISH</figcaption>
                            </figure>
                        </div>

                    </div>
                    <div class="col-lg-6">
                        <div class="acti-fig last-same ">
                            <figure>
                                <a data-fancybox="gallery" href="images/chingri-2.jpg" alt="">
                                    <img data-src="images/chingri-sm-2.jpg" alt="" class="w-100 lazy">
                                </a>
                                <figcaption>CHINGRI</figcaption>
                            </figure>
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="acti-fig last-same m-top">
                            <figure>
                                <a data-fancybox="gallery" href="images/crab-2.jpg" alt="">
                                    <img data-src="images/crab-sm-2.jpg" alt="" class="w-100 lazy">
                                </a>
                                <figcaption>CRAB</figcaption>
                            </figure>
                        </div>
                    </div>

                    <div class="col-lg-6">
                    
                    </div>



                </div>
            </div>

            <div class="col-lg-4">
                <div class="acti-fig">
                    <figure>
                        <a data-fancybox="gallery" href="images/tanduri.png" alt="">
                            <img data-src="images/tanduri-sm.png" alt="" class="w-100 lazy">
                        </a>
                        <figcaption>BBQ & TANDOOR</figcaption>
                    </figure>
                </div>
            </div>




        </div>

        <!-- Book Now under the banana-leaf feast (styles: css/booking.css .bk-inline) -->
        <div class="bk-inline" data-bk-reveal>
            <a class="bk-btn bk-btn--lg" href="https://reservations.hotel-spider.com/03m67c56482208c5"
               target="_blank" rel="noopener" data-bk="cuisine"><span>Book Now</span><svg class="bk-arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5"/></svg></a>
        </div>
    </div>
</section>

<section class="safari-sec cmn-sec lazy hp-sec hp-safari" data-src="images/I_want_tiger.gif">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="room-hed">
                    <div class="heading whit-txt">
                        <h2>Aranyer Din Ratri <span class="more-light-grn">(Jungle Safari)</span> <img
                                class="line-img lazy" data-src="images/white_line.png" alt=""></h2>
                    </div>
                </div>
            </div>

            <div class="col-lg-4">
                <div class="root-details">
                    <h3>Full Day Trip</h3>
                    <h4>ROUTE - 1</h4>
                    <ul class="check-in">
                        <li>Sojnekhali </li>
                        <li>Sudhyanakhali</li>
                        <li>Netidhopani </li>
                    </ul>

                    <h4>ROUTE - 2</h4>
                    <ul class="check-in">
                        <li>Bonnie Camp</li>
                    </ul>

                    <h4>ROUTE - 3</h4>
                    <ul class="check-in">
                        <li>Customizable Route
                            <!-- <ul class="sub-menu-lists">
                                        <li>The route can be adjusted based on preferences, such as Kalas Camp, Kalas Beach, etc., subject to the availability of permissions.</li>
                                    </ul> -->
                        </li>

                    </ul>

                </div>
            </div>

            <div class="col-lg-4">
               
            </div>

            <div class="col-lg-4">

                <div class="root-details">
                    <h3>Half Day Trip</h3>

                    <ul class="check-in">
                        <li>Dobanki Canopy Walks & Watch Tower</li>
                        <li>Panch Mukhi (5 River Junction)
                            <!-- <ul class="sub-menu-lists">
                                        <li>The route can be adjusted based on preferences, such as Kalas Camp, Kalas Beach, etc., subject to the availability of permissions.</li>
                                    </ul> -->
                        </li>

                    </ul>

                </div>

                <div class="root-details">
                    <h3>Hourly Trip</h3>

                    <ul class="check-in">
                        <li>3 to 4-hour trip on the boat without getting down at any other island or tourist spot.</li>
                    </ul>

                </div>
            </div>

        </div>
    </div>
    
    </div>
</section>




<section class="cmn-sec hp-sec hp-mosaic hp-activities">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="room-hed mb-0">
                    <div class="heading">
                        <h2>Activities <img class="line-img lazy" data-src="images/green_line.png" alt=""></h2>
                    </div>
                    <a href="activity.php" class="btn book_btn view_btn mb-2 mb-sm-0">
                        View
                        All
                    </a>
                </div>
            </div>
            

            <div class="col-lg-4">
                <div class="acti-fig">
                    <figure>
                        <a data-fancybox="gallery" href="images/act-10.jpg" alt="">
                            <img data-src="small-images/small-act-10.jpg" alt="" class="w-100 lazy">
                        </a>
                        <figcaption>Cycling</figcaption>
                    </figure>
                </div>
            </div>

            <div class="col-lg-4">
                <div class="row">
                    <div class="col-lg-6">
                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/badminton.jpg" alt="">
                                    <img data-src="images/badminton.jpg" alt="" class="w-100 lazy">
                                </a>
                                <figcaption>Badminton</figcaption>
                            </figure>
                        </div>

                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/gallery/main-pool.jpg" alt="">
                                    <img data-src="small-images/small-main-pool.jpg" alt="" class="w-100 lazy">
                                </a>
                                <figcaption>Pool</figcaption>
                            </figure>
                        </div>

                    </div>

                    <div class="col-lg-6">
                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/act-6.jpg" alt="">
                                    <img data-src="small-images/small-act-6.jpg" alt="" class="w-100 lazy">
                                </a>
                                <figcaption>Carrom</figcaption>
                            </figure>
                        </div>

                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/bnq-sm-12.jpg" alt="">
                                    <img data-src="images/bnq-sm-12.jpg" alt="" class="w-100 lazy">
                                </a>
                                <figcaption>Conference Hall </figcaption>
                            </figure>
                        </div>
                    </div>



                </div>
            </div>

            <div class="col-lg-4">
                <div class="acti-fig last-same">
                    <figure>
                        <a data-fancybox="gallery" href="images/angling.jpg" alt="">
                            <img data-src="small-images/small-angling.jpg" alt="" class="w-100 lazy">
                        </a>
                        <figcaption>Fishing/Angling</figcaption>
                    </figure>
                </div>

                <div class="acti-fig last-same">
                    <figure>
                        <a data-fancybox="gallery" href="images/act-2.jpg" alt="">
                            <img data-src="images/new-acti-2.png" alt="" class="w-100 lazy">
                        </a>
                        <figcaption>Paddle Boating</figcaption>
                    </figure>
                </div>

            </div>

        </div>
    </div>
</section>

<section class="ahar-sec cmn-sec hp-sec hp-ahar">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="ahar-container">
                    <div class="ahar-im">
                        <img data-src="images/ahar/ahar-1.png" class="lazy" alt>
                        <h3>Sundorboner Aahar</h3>
                    </div>
                    <div class="ahar-im">
                        <a href="misti-madhu.php"><img data-src="images/ahar/ahar-2.png" class="lazy" alt></a>
                        <h3>Honey</h3>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
<section class="cmn-sec hp-sec hp-mosaic hp-edu">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="room-hed mb-0">
                    <div class="heading">
                        <h2>Edutourism <img class="line-img lazy" data-src="images/green_line.png" alt=""></h2>
                    </div>
                    <a href="gallery.php" class="btn book_btn view_btn mb-2 mb-sm-0">
                        View
                        All
                    </a>
                </div>
            </div>
            
            <div class="col-lg-4">
                <div class="acti-fig">
                    <figure>
                        <a data-fancybox="gallery" href="images/edutourism_01.jpg" alt="">
                            <img alt="" class="w-100 lazy" data-src="images/edutourism_01_sm.jpg" style="">
                        </a>
                        <!-- <figcaption>Cycling</figcaption> -->
                    </figure>
                </div>
            </div>
            <div class="col-lg-4">
                <div class="row">
                    <div class="col-lg-6">
                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/edu-new-3.jpg" alt="">
                                    <img alt="" class="w-100 lazy" data-src="small-images/small-edu-new-3.jpg" style="">
                                </a>
                                <!-- <figcaption>Badminton</figcaption> -->
                            </figure>
                        </div>

                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/edu-new-1.jpeg" alt="">
                                    <img alt="" class="w-100 lazy" data-src="small-images/small-edu-new-1-sm.jpeg" style="">
                                </a>
                                <!-- <figcaption>Pool</figcaption> -->
                            </figure>
                        </div>

                    </div>

                    <div class="col-lg-6">
                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/edu-new-2.jpeg" alt="">
                                    <img alt="" class="w-100 lazy" data-src="small-images/small-edu-new-2-sm.jpeg" style="">
                                </a>
                                <!-- <figcaption>Carrom</figcaption> -->
                            </figure>
                        </div>

                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/edutourism_05.png" alt="">
                                    <img alt="" class="w-100 lazy" data-src="images/edutourism_05_sm.png" style="">
                                </a>
                                <!-- <figcaption>Pool</figcaption> -->
                            </figure>
                        </div>
                    </div>



                </div>
            </div>
            <div class="col-lg-4">
                <div class="acti-fig last-same">
                    <figure>
                        <a data-fancybox="gallery" href="images/edutourism_06.png" alt="">
                            <img alt="" class="w-100 lazy" data-src="small-images/small-edutourism_06.png" style="">
                        </a>
                        <!-- <figcaption>Fishing/Angling</figcaption> -->
                    </figure>
                </div>

                <div class="acti-fig last-same">
                    <figure>
                        <a data-fancybox="gallery" href="images/edu-1.jpeg" alt="">
                            <img alt="" class="w-100 lazy" data-src="small-images/small-edu-1-sm.jpeg" style="">
                        </a>
                        <!-- <figcaption>Paddle Boating</figcaption> -->
                    </figure>
                </div>

            </div>

        </div>
    </div>
</section>

<section class="cmn-sec pt-0 hp-sec hp-mosaic hp-gallery">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="room-hed mb-0">
                    <div class="heading">
                        <h2>View <em class="heading-em">Gallery</em> <img class="line-img lazy"
                                data-src="images/green_line.png" alt=""></h2>
                    </div>
                    <a href="gallery.php" class="btn book_btn view_btn mb-2 mb-sm-0">
                        View
                        All
                    </a>
                </div>
            </div>
            
            <div class="col-lg-4">
                <div class="acti-fig">
                    <figure>
                        <a data-fancybox="gallery" href="images/gallery/gal37.webp" alt="">
                            <img alt="" class="w-100 lazy" data-src="/small-images/small-gal37.jpg" style="">
                        </a>
                        <!-- <figcaption>Cycling</figcaption> -->
                    </figure>
                </div>
            </div>
            <div class="col-lg-4">
                <div class="row">
                    <div class="col-lg-6">
                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/baul_02.jpg" alt="">
                                    <img alt="" class="w-100 lazy" data-src="small-images/small-baul_02.jpg" style="">
                                </a>
                                <!-- <figcaption>Badminton</figcaption> -->
                            </figure>
                        </div>

                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/baul_04.png" alt="">
                                    <img alt="" class="w-100 lazy" data-src="images/baul_04_sm.png" style="">
                                </a>
                                <!-- <figcaption>Pool</figcaption> -->
                            </figure>
                        </div>

                    </div>

                    <div class="col-lg-6">
                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/baul_03.jpg" alt="">
                                    <img alt="" class="w-100 lazy" data-src="small-images/small-baul_03_sm.jpg" style="">
                                </a>
                                <!-- <figcaption>Carrom</figcaption> -->
                            </figure>
                        </div>

                        <div class="acti-fig last-same">
                            <figure>
                                <a data-fancybox="gallery" href="images/gal14.jpg" alt="">
                                    <img alt="" class="w-100 lazy" data-src="small-images/small-gal14.jpg" style="">
                                </a>
                                <!-- <figcaption>Pool</figcaption> -->
                            </figure>
                        </div>
                    </div>



                </div>
            </div>
            <div class="col-lg-4">
                <div class="acti-fig">
                    <figure>
                        <a data-fancybox="gallery" href="images/banq-18.jpeg" alt="">
                            <img alt="" class="w-100 lazy" data-src="images/home/banq-18-1600.webp" style="">
                        </a>
                        <!-- <figcaption>Cycling</figcaption> -->
                    </figure>
                </div>
            </div>


            <div class="col-12">
                <div class="guest-info service-info">

                    <div class="inner-heading">
                        <h2>Our <em class="heading-em">Videos</em> <img class="line-img lazy"
                                data-src="images/green_line.png" alt=" "></h2>
                    </div>

                    <ul class="rooms-lists">

                        <!-- <li>
                                <a data-fancybox="gallery1" href="https://www.youtube.com/watch?v=4wBBu4gKU_0" alt="">
                                    <img data-src="images/yt-1.jpg" class="lazy" alt="">
                                    <i class="fi fi-brands-youtube"></i>
                                </a>
                            </li> -->

                        <li>
                            <a target="_blank" href="https://www.youtube.com/shorts/K-mHzgKnuL8" alt="">
                                <img data-src="images/yt-2.jpg" class="lazy" alt="">
                                <i class="fi fi-brands-youtube"></i>
                            </a>
                        </li>

                        <li>
                            <a target="_blank" href="https://www.youtube.com/shorts/Rm3Qr5q4UMs" alt="">
                                <img data-src="images/yt-3.jpg" class="lazy" alt="">
                                <i class="fi fi-brands-youtube"></i>
                            </a>
                        </li>

                        <!-- <li>
                                <a data-fancybox="gallery1" href="https://www.youtube.com/watch?v=WXUsahJxvyg" alt="">
                                    <img data-src="images/yt-4.jpg" class="lazy" alt="">
                                    <i class="fi fi-brands-youtube"></i>
                                </a>
                            </li> -->

                        <li>
                            <a target="_blank"
                                href="https://www.youtube.com/playlist?list=PLxYraYPQaGSNWK8Nb8puHtWQKrYMLOU_H" alt="">
                                <img data-src="images/yt-5.jpg" class="lazy" alt="">
                                <i class="fi fi-brands-youtube"></i>
                            </a>
                        </li>


                        <li>
                            <a target="_blank" href="https://www.youtube.com/shorts/CCUhYj93QeQ" alt="">
                                <img data-src="images/yt-6.jpg" class="lazy" alt="">
                                <i class="fi fi-brands-youtube"></i>
                            </a>
                        </li>

                        <li>
                            <a target="_blank" href="https://www.youtube.com/shorts/OzQkGin269k" alt="">
                                <img data-src="images/last-yt.jpg" class="lazy" alt="">
                                <i class="fi fi-brands-youtube"></i>
                            </a>
                        </li>
                        <li>
                            <a target="_blank"
                                href="https://www.youtube.com/watch?v=NyQWBO67nFQ&list=PLxYraYPQaGSMjPTlXcqWRUyfmerEckVtn"
                                alt="">
                                <img data-src="images/js-1.jpg" class="lazy" alt="">
                                <i class="fi fi-brands-youtube"></i>
                            </a>


                        </li>

                    </ul>

                </div>
            </div>

        </div>
    </div>
</section>


<section class="testimonial-sec cmn-sec hp-sec hp-reviews">
    <div class="container">
        <div class="row">
            <div class="col-12">
                <div class="heading ">
                    <span class="head_spn">Testimonials</span>
                    <h2>
                        Aranyer Probad <span class="light-grn-clr">(Guest Stories)</span>
                        <img class="line-img lazy" data-src="images/green_line.png" alt="">
                    </h2>
                </div>
            </div>
            <div class="col-12">
                
                <div class="google-frame">
                    <div class='sk-ww-google-reviews' data-embed-id='25629152'></div>
                    <!-- <script src='https://widgets.sociablekit.com/google-reviews/widget.js' defer></script> -->
                </div>
            </div>

        </div>
    </div>
</section>

<!-- <div id="onload-popup" class="popup-overlay">
    <div class="popup-box for-video">
        <span class="close-btn">&times;</span>
         <img src="images/popupp-img.jpeg" alt="Popup Image" class="popup-img"> 
        <iframe width="" height="" src="https://www.youtube.com/embed/OQ7iclQ9xT0?autoplay=1&mute=1&loop=1&playlist=OQ7iclQ9xT0" title="Where colours meet water and celebrations come alive. #natureretreat #couplegetaway #love" frameborder="0"  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"  referrerpolicy="strict-origin-when-cross-origin" allowfullscreen>
        </iframe>
    </div>
</div> -->

</div>


<?php include('layouts/footer.php');?>
