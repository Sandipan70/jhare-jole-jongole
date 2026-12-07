  <?php include('layouts/header.php');?>
  <div class="social_on_banner">
      <a href="https://www.facebook.com/jharkhaliresort/" title="facebook" target="_blank">
          <i class="fa-brands fa-facebook-f"></i>
      </a>
      <a href="https://www.instagram.com/jhorejolejongole/" title="instagram" target="_blank">
          <i class="fa-brands fa-instagram"></i>
      </a>
      <a href="https://www.youtube.com/@Jhorejolejongole_Sundarbans" title="youtube" target="_blank">
          <i class="fa-brands fa-youtube"></i>
      </a>

  </div>

  <section class="banner-sec inner-banner">
      <div class="banner-slider">
          <div class="item" style="background: url(images/gal13.jpg);">
              <div class="container">
                  <div class="row">
                      <div class="col-12">
                          <div class="banner-content">
                              <h1>Contact </h1>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </div>
  </section>

  <section class="inner-room contact-sec">
      <div class="container">
          <div class="row">
              <?php
if(isset($_GET['status'])){
    if($_GET['status'] == 'success'){
        echo "<div class='alert alert-success'>Thank you! Your message has been sent successfully.</div>";
    } else if($_GET['status'] == 'fail'){
        echo "<div class='alert alert-danger'>Sorry! Mail sending failed. Please try again.</div>";
    }
}
?>

              <div class="col-12">
                  <div class="inner-heading">
                      <h2>Contact the Jhore Jole Jongole - Eco Heritage Resort </h2>
                      <span>Thank you for contacting Jhore Jole Jongole Resort for your memorable experience in
                          Sundarban.</span>
                  </div>

              </div>

              <div class="col-lg-6">
                  <div class="enq_form">
                      <script src="https://www.google.com/recaptcha/api.js" async defer></script>
                      <form method="POST" action="contact_action.php">
                          <div class="contact_form">
                              <!-- <label for="" class="form-label">Name <span class="imp_text">*</span></label> -->
                              <input type="text" name="name" id="" class="form-control" placeholder="Name*">
                          </div>

                          <div class="contact_form">
                              <input type="text" name="mobile" class="form-control" placeholder="Phone*"
                                  pattern="[0-9]{10}" maxlength="10" minlength="10" required
                                  title="Please enter exactly 10 digits" required>
                          </div>
                          <div class="contact_form">
                              <input type="email" name="email" id="" class="form-control" placeholder="E-Mail*"
                                  required>
                          </div>
                          <div class="contact_form">
                              <select class="form-select" aria-label="Default select example">
                                  <option selected>Country*</option>

                                  <option value="Afghanistan">Afghanistan</option>
                                  <option value="Albania">Albania</option>
                                  <option value="Algeria">Algeria</option>
                                  <option value="Andorra">Andorra</option>
                                  <option value="Angola">Angola</option>
                                  <option value="Antigua and Barbuda">Antigua and Barbuda</option>
                                  <option value="Argentina">Argentina</option>
                                  <option value="Armenia">Armenia</option>
                                  <option value="Australia">Australia</option>
                                  <option value="Austria">Austria</option>
                                  <option value="Azerbaijan">Azerbaijan</option>
                                  <option value="Bahamas">Bahamas</option>
                                  <option value="Bahrain">Bahrain</option>
                                  <option value="Bangladesh">Bangladesh</option>
                                  <option value="Barbados">Barbados</option>
                                  <option value="Belarus">Belarus</option>
                                  <option value="Belgium">Belgium</option>
                                  <option value="Belize">Belize</option>
                                  <option value="Benin">Benin</option>
                                  <option value="Bhutan">Bhutan</option>
                                  <option value="Bolivia">Bolivia</option>
                                  <option value="Bosnia and Herzegovina">Bosnia and Herzegovina</option>
                                  <option value="Botswana">Botswana</option>
                                  <option value="Brazil">Brazil</option>
                                  <option value="Brunei">Brunei</option>
                                  <option value="Bulgaria">Bulgaria</option>
                                  <option value="Burkina Faso">Burkina Faso</option>
                                  <option value="Burundi">Burundi</option>
                                  <option value="Cambodia">Cambodia</option>
                                  <option value="Cameroon">Cameroon</option>
                                  <option value="Canada">Canada</option>
                                  <option value="Cape Verde">Cape Verde</option>
                                  <option value="Central African Republic">Central African Republic</option>
                                  <option value="Chad">Chad</option>
                                  <option value="Chile">Chile</option>
                                  <option value="China">China</option>
                                  <option value="Colombia">Colombia</option>
                                  <option value="Comoros">Comoros</option>
                                  <option value="Congo">Congo</option>
                                  <option value="Costa Rica">Costa Rica</option>
                                  <option value="Croatia">Croatia</option>
                                  <option value="Cuba">Cuba</option>
                                  <option value="Cyprus">Cyprus</option>
                                  <option value="Czech Republic">Czech Republic</option>
                                  <option value="Denmark">Denmark</option>
                                  <option value="Djibouti">Djibouti</option>
                                  <option value="Dominica">Dominica</option>
                                  <option value="Dominican Republic">Dominican Republic</option>
                                  <option value="Ecuador">Ecuador</option>
                                  <option value="Egypt">Egypt</option>
                                  <option value="El Salvador">El Salvador</option>
                                  <option value="Equatorial Guinea">Equatorial Guinea</option>
                                  <option value="Eritrea">Eritrea</option>
                                  <option value="Estonia">Estonia</option>
                                  <option value="Eswatini">Eswatini</option>
                                  <option value="Ethiopia">Ethiopia</option>
                                  <option value="Fiji">Fiji</option>
                                  <option value="Finland">Finland</option>
                                  <option value="France">France</option>
                                  <option value="Gabon">Gabon</option>
                                  <option value="Gambia">Gambia</option>
                                  <option value="Georgia">Georgia</option>
                                  <option value="Germany">Germany</option>
                                  <option value="Ghana">Ghana</option>
                                  <option value="Greece">Greece</option>
                                  <option value="Grenada">Grenada</option>
                                  <option value="Guatemala">Guatemala</option>
                                  <option value="Guinea">Guinea</option>
                                  <option value="Guyana">Guyana</option>
                                  <option value="Haiti">Haiti</option>
                                  <option value="Honduras">Honduras</option>
                                  <option value="Hungary">Hungary</option>
                                  <option value="Iceland">Iceland</option>
                                  <option value="India">India</option>
                                  <option value="Indonesia">Indonesia</option>
                                  <option value="Iran">Iran</option>
                                  <option value="Iraq">Iraq</option>
                                  <option value="Ireland">Ireland</option>
                                  <option value="Israel">Israel</option>
                                  <option value="Italy">Italy</option>
                                  <option value="Jamaica">Jamaica</option>
                                  <option value="Japan">Japan</option>
                                  <option value="Jordan">Jordan</option>
                                  <option value="Kazakhstan">Kazakhstan</option>
                                  <option value="Kenya">Kenya</option>
                                  <option value="Kuwait">Kuwait</option>
                                  <option value="Kyrgyzstan">Kyrgyzstan</option>
                                  <option value="Laos">Laos</option>
                                  <option value="Latvia">Latvia</option>
                                  <option value="Lebanon">Lebanon</option>
                                  <option value="Lesotho">Lesotho</option>
                                  <option value="Liberia">Liberia</option>
                                  <option value="Libya">Libya</option>
                                  <option value="Liechtenstein">Liechtenstein</option>
                                  <option value="Lithuania">Lithuania</option>
                                  <option value="Luxembourg">Luxembourg</option>
                                  <option value="Madagascar">Madagascar</option>
                                  <option value="Malawi">Malawi</option>
                                  <option value="Malaysia">Malaysia</option>
                                  <option value="Maldives">Maldives</option>
                                  <option value="Mali">Mali</option>
                                  <option value="Malta">Malta</option>
                                  <option value="Mauritania">Mauritania</option>
                                  <option value="Mauritius">Mauritius</option>
                                  <option value="Mexico">Mexico</option>
                                  <option value="Moldova">Moldova</option>
                                  <option value="Monaco">Monaco</option>
                                  <option value="Mongolia">Mongolia</option>
                                  <option value="Montenegro">Montenegro</option>
                                  <option value="Morocco">Morocco</option>
                                  <option value="Mozambique">Mozambique</option>
                                  <option value="Myanmar">Myanmar</option>
                                  <option value="Namibia">Namibia</option>
                                  <option value="Nepal">Nepal</option>
                                  <option value="Netherlands">Netherlands</option>
                                  <option value="New Zealand">New Zealand</option>
                                  <option value="Nicaragua">Nicaragua</option>
                                  <option value="Niger">Niger</option>
                                  <option value="Nigeria">Nigeria</option>
                                  <option value="North Korea">North Korea</option>
                                  <option value="North Macedonia">North Macedonia</option>
                                  <option value="Norway">Norway</option>
                                  <option value="Oman">Oman</option>
                                  <option value="Pakistan">Pakistan</option>
                                  <option value="Panama">Panama</option>
                                  <option value="Papua New Guinea">Papua New Guinea</option>
                                  <option value="Paraguay">Paraguay</option>
                                  <option value="Peru">Peru</option>
                                  <option value="Philippines">Philippines</option>
                                  <option value="Poland">Poland</option>
                                  <option value="Portugal">Portugal</option>
                                  <option value="Qatar">Qatar</option>
                                  <option value="Romania">Romania</option>
                                  <option value="Russia">Russia</option>
                                  <option value="Rwanda">Rwanda</option>
                                  <option value="Saudi Arabia">Saudi Arabia</option>
                                  <option value="Senegal">Senegal</option>
                                  <option value="Serbia">Serbia</option>
                                  <option value="Singapore">Singapore</option>
                                  <option value="Slovakia">Slovakia</option>
                                  <option value="Slovenia">Slovenia</option>
                                  <option value="South Africa">South Africa</option>
                                  <option value="South Korea">South Korea</option>
                                  <option value="Spain">Spain</option>
                                  <option value="Sri Lanka">Sri Lanka</option>
                                  <option value="Sudan">Sudan</option>
                                  <option value="Suriname">Suriname</option>
                                  <option value="Sweden">Sweden</option>
                                  <option value="Switzerland">Switzerland</option>
                                  <option value="Syria">Syria</option>
                                  <option value="Taiwan">Taiwan</option>
                                  <option value="Tajikistan">Tajikistan</option>
                                  <option value="Tanzania">Tanzania</option>
                                  <option value="Thailand">Thailand</option>
                                  <option value="Togo">Togo</option>
                                  <option value="Trinidad and Tobago">Trinidad and Tobago</option>
                                  <option value="Tunisia">Tunisia</option>
                                  <option value="Turkey">Turkey</option>
                                  <option value="Uganda">Uganda</option>
                                  <option value="Ukraine">Ukraine</option>
                                  <option value="United Arab Emirates">United Arab Emirates</option>
                                  <option value="United Kingdom">United Kingdom</option>
                                  <option value="United States">United States</option>
                                  <option value="Uruguay">Uruguay</option>
                                  <option value="Uzbekistan">Uzbekistan</option>
                                  <option value="Venezuela">Venezuela</option>
                                  <option value="Vietnam">Vietnam</option>
                                  <option value="Yemen">Yemen</option>
                                  <option value="Zambia">Zambia</option>
                                  <option value="Zimbabwe">Zimbabwe</option>

                              </select>

                          </div>


                          <div class="contact_form">
                              <textarea name="subject" id="" placeholder="Other Information"></textarea>
                          </div>
                          <div class="contact_form form-date">
                            <label for="" class="form-label">Travel Date <span class="imp_text">*</span></label>
                            <div class="date-info">
                                <div class="date_dtls">
                                    <label for="" class="form-label">To</label>
                                   <input type="date" name="date" id="" class="form-control" placeholder="DD/MM/YYYY">
                                </div>
                                <div class="date_dtls">
                                    <label for="" class="form-label">From</label>
                                   <input type="date" name="date" id="" class="form-control" placeholder="DD/MM/YYYY">
                                </div>

                            </div>
                          </div>
                           <div class="contact_form">
                              <textarea name="subject" id="" placeholder="Your Comment"></textarea>
                          </div>



                          <div class="g-recaptcha captcha" data-sitekey="6Ld4CSgsAAAAAGWaep8R30oOUSZ7LvbST2TaR7BE"></div>

                          <div class="contact-bttn">
                              <input type="submit" name="submit" id="" class="btn book_btn black-btn">
                          </div>

                      </form>

                  </div>
              </div>

              <div class="col-md-6">

                  <div class="contact-info-dtlls">
                      <div class="contact-about">
                          <i class="fa-solid fa-phone-volume" aria-hidden="true"></i>
                          <h3>Phone Number: </h3>
                          <a href="tel:+91 6294798832">+91 6294798832</a>
                      </div>

                      <div class="contact-about">
                          <i class="fa fa-map-marker" aria-hidden="true"></i>
                          <h3>Location:</h3>
                          <p>South 24 Parganas, Lot No 126, West Bengal - 743312</p>
                      </div>

                      <div class="contact-about">
                          <i class="fa fa-envelope" aria-hidden="true"></i>
                          <h3>Email:</h3>
                          <a href="mailto:technoecoresort@gmail.com">technoecoresort@gmail.com</a>
                      </div>
                  </div>

              </div>

              <!-- <div class="col-12">
                            <div class="jjj-frame">
                                <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3698.8008742658853!2d88.68029621426327!3d22.018939458614895!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a022f6f8d59f73d%3A0xc78abb159651d11!2sJharkhali%20jetty%20ghat!5e0!3m2!1sen!2sin!4v1638258995704!5m2!1sen!2sin" style="border:0;" allowfullscreen="" loading="lazy"></iframe>
                            </div>
                        </div> -->

          </div>
      </div>
  </section>

  <div class="jjj-frame">

  <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3082.3123479942524!2d88.6881875!3d22.019937499999997!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a022f33e25184bf%3A0x96b14dd45a307659!2sJhore%20Jole%20Jongole%20-%20Eco%20Heritage%20Resort%2C%20Jharkhali%2C%20Sunderban!5e1!3m2!1sen!2sin!4v1770372675931!5m2!1sen!2sin" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
      <!-- <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3698.8008742658853!2d88.68029621426327!3d22.018939458614895!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a022f6f8d59f73d%3A0xc78abb159651d11!2sJharkhali%20jetty%20ghat!5e0!3m2!1sen!2sin!4v1638258995704!5m2!1sen!2sin"
          style="border:0;" allowfullscreen="" loading="lazy"></iframe> -->
      <!-- <iframe src="https://www.google.com/maps/embed?pb=!1m12!1m8!1m3!1d147078.95917115663!2d88.5556263!3d21.8196193!3m2!1i1024!2i768!4f13.1!2m1!1sjhore%20jole%20jongole%2C%20dobanki%20camp%2C%20netidhopani%20camp%20%26%20Bonnie%20camp!5e1!3m2!1sen!2sin!4v1763365369967!5m2!1sen!2sin" width="" height="" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe> -->
  </div>

  </div>

  <script src="https://www.google.com/recaptcha/api.js?onload=onloadCallback&render=explicit" async defer>
  </script>
 
  <?php include('layouts/footer.php');?>