'use strict';

/**
 * UTILITY
 * Add an event listener to multiple elements at once.
 */
const addEventOnElements = (elements, eventType, callback) => {
  elements.forEach(el => el.addEventListener(eventType, callback));
};


/**
 * PRELOADER
 * Removes the preloader overlay once the page has fully loaded.
 */
const preloader = document.querySelector('[data-preaload]');

window.addEventListener('load', () => {
  preloader?.classList.add('loaded');
  document.body.classList.add('loaded');
});


/**
 * NAVBAR
 * Toggles the mobile nav drawer and the backdrop overlay.
 */
const navbar    = document.querySelector('[data-navbar]');
const overlay   = document.querySelector('[data-overlay]');
const navTogglers = document.querySelectorAll('[data-nav-toggler]');

const toggleNavbar = () => {
  navbar.classList.toggle('active');
  overlay.classList.toggle('active');
  document.body.classList.toggle('nav-active');
};

addEventOnElements(navTogglers, 'click', toggleNavbar);

// Close nav when a nav link is clicked (smooth-scroll navigation).
const navLinks = document.querySelectorAll('[data-nav-link]');
addEventOnElements(navLinks, 'click', () => {
  if (navbar.classList.contains('active')) toggleNavbar();
});


/**
 * HEADER & BACK-TO-TOP BUTTON
 * - Adds `.active` (solid background) once the user scrolls past 50 px.
 * - Adds `.hide` when scrolling down; removes it when scrolling up.
 */
const header     = document.querySelector('[data-header]');
const backTopBtn = document.querySelector('[data-back-top-btn]');

let lastScrollPos = 0;

window.addEventListener('scroll', () => {
  const currentScrollPos = window.scrollY;

  if (currentScrollPos >= 50) {
    header.classList.add('active');
    backTopBtn?.classList.add('active');

    // Hide header on scroll-down, reveal on scroll-up.
    if (currentScrollPos > lastScrollPos) {
      header.classList.add('hide');
    } else {
      header.classList.remove('hide');
    }
  } else {
    header.classList.remove('active', 'hide');
    backTopBtn?.classList.remove('active');
  }

  lastScrollPos = currentScrollPos <= 0 ? 0 : currentScrollPos;
}, { passive: true });


/**
 * HERO SLIDER
 * Manual prev/next controls + auto-advance every 7 s.
 * Auto-advance pauses while the user hovers over the arrow buttons.
 */
const heroSliderItems  = document.querySelectorAll('[data-hero-slider-item]');
const heroSliderPrevBtn = document.querySelector('[data-prev-btn]');
const heroSliderNextBtn = document.querySelector('[data-next-btn]');

if (heroSliderItems.length && heroSliderPrevBtn && heroSliderNextBtn) {
  let currentSlidePos = 0;

  const goToSlide = (index) => {
    heroSliderItems[currentSlidePos].classList.remove('active');
    currentSlidePos = (index + heroSliderItems.length) % heroSliderItems.length;
    heroSliderItems[currentSlidePos].classList.add('active');
  };

  const slideNext = () => goToSlide(currentSlidePos + 1);
  const slidePrev = () => goToSlide(currentSlidePos - 1);

  heroSliderNextBtn.addEventListener('click', slideNext);
  heroSliderPrevBtn.addEventListener('click', slidePrev);

  // Auto-advance
  let autoSlideInterval;

  const startAutoSlide = () => {
    clearInterval(autoSlideInterval);
    autoSlideInterval = setInterval(slideNext, 7000);
  };

  const stopAutoSlide = () => clearInterval(autoSlideInterval);

  // Pause on hover, resume on leave.
  addEventOnElements([heroSliderPrevBtn, heroSliderNextBtn], 'mouseenter', stopAutoSlide);
  addEventOnElements([heroSliderPrevBtn, heroSliderNextBtn], 'mouseleave', startAutoSlide);

  // Touch/swipe support for mobile.
  const sliderEl = document.querySelector('[data-hero-slider]');
  if (sliderEl) {
    let touchStartX = 0;

    sliderEl.addEventListener('touchstart', e => {
      touchStartX = e.changedTouches[0].clientX;
      stopAutoSlide();
    }, { passive: true });

    sliderEl.addEventListener('touchend', e => {
      const delta = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(delta) > 50) {
        delta < 0 ? slideNext() : slidePrev();
      }
      startAutoSlide();
    }, { passive: true });
  }

  window.addEventListener('load', startAutoSlide);
}


/**
 * RESERVATION FORM — EMAILJS
 * 200 free emails/month. No backend needed.
 *
 * SETUP (5 min):
 *  1. Sign up at https://emailjs.com
 *  2. Add a Service (Gmail / Outlook etc.) → copy Service ID
 *  3. Create an Email Template → copy Template ID
 *     Suggested template variables to use in your template:
 *       {{from_name}}  {{phone}}  {{guests}}
 *       {{date}}       {{time}}   {{message}}
 *  4. Account → API Keys → copy Public Key
 *  5. Replace the three placeholders below.
 */
const EMAILJS_PUBLIC_KEY  = 'PMQdzajiNdXJhjf4Q';   
const EMAILJS_SERVICE_ID  = 'service_l0pwgt7';   
const EMAILJS_TEMPLATE_ID = 'template_ln653dg';  

// Load EmailJS SDK
const emailJsScript = document.createElement('script');
emailJsScript.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
emailJsScript.onload = () => {
  emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY });
};
document.head.appendChild(emailJsScript);

const resForm   = document.querySelector('.res-form');
const submitBtn = resForm?.querySelector('[type="submit"]');

// Inject a feedback message element right after the submit button.
const formMsg = document.createElement('p');
formMsg.className = 'form-msg';
submitBtn?.insertAdjacentElement('afterend', formMsg);

const setFormMsg = (text, isError = false) => {
  formMsg.textContent     = text;
  formMsg.style.color     = isError ? '#e05c5c' : 'var(--gold)';
  formMsg.style.marginTop = '12px';
  formMsg.style.fontSize  = 'var(--fs-sm)';
  formMsg.style.textAlign = 'center';
};

resForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name  = resForm.name.value.trim();
  const phone = resForm.phone.value.trim();

  if (!name || !phone) {
    setFormMsg('Please fill in your name and phone number.', true);
    return;
  }

  submitBtn.disabled    = true;
  submitBtn.textContent = 'Sending…';
  setFormMsg('');

  // Map form fields to EmailJS template variables.
  const templateParams = {
    from_name : name,
    phone     : phone,
    guests    : resForm.guests.value   || 'Not specified',
    date      : resForm.date.value     || 'Not specified',
    time      : resForm.time.value     || 'Not specified',
    message   : resForm.message.value.trim() || '—',
  };

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, templateParams);
    setFormMsg('✓ Reservation request sent! We\'ll confirm shortly.');
    resForm.reset();
  } catch (error) {
    console.error('EmailJS error:', error);
    setFormMsg('Something went wrong. Please call us or try again.', true);
  } finally {
    submitBtn.disabled    = false;
    submitBtn.textContent = 'Book A Table';
  }
});


/**
 * WHATSAPP FLOAT BUTTON
 * Builds a pre-filled WhatsApp message and opens it in a new tab.
 * The button is injected into the DOM so no HTML change is needed.
 */
const WA_NUMBER = '919760759903'; // country code + number, no +

const waBtn = document.createElement('a');
waBtn.className   = 'wa-float-btn';
waBtn.href        = `https://wa.me/${WA_NUMBER}?text=Hi%2C%20I%27d%20like%20to%20make%20a%20reservation%20at%20Sajan%27s%20Grilli.`;
waBtn.target      = '_blank';
waBtn.rel         = 'noopener noreferrer';
waBtn.setAttribute('aria-label', 'Chat with us on WhatsApp');
waBtn.innerHTML = `<img src="./assets/images/whatsapp.svg" width="28" height="28" alt="WhatsApp">`;
document.body.appendChild(waBtn);

// Inject the float button styles dynamically.
const waStyle = document.createElement('style');
waStyle.textContent = `
  .wa-float-btn {
    position: fixed;
    bottom: 88px;
    right: 24px;
    z-index: 8;
    width: 52px;
    height: 52px;
    background: #25D366;
    border-radius: 50%;
    display: grid;
    place-items: center;
    box-shadow: 0 4px 16px rgba(37, 211, 102, 0.4);
    transition: transform 200ms ease, box-shadow 200ms ease;
  }

  .wa-float-btn:hover,
  .wa-float-btn:focus-visible {
    transform: translateY(-4px) scale(1.08);
    box-shadow: 0 8px 24px rgba(37, 211, 102, 0.5);
  }

  .wa-float-btn img {
    width: 28px;
    height: 28px;
    display: block;
  }

  /* Nudge back-to-top button up so it doesn't overlap */
  .back-top {
    bottom: 152px !important;
  }
`;
document.head.appendChild(waStyle);


/**
 * PARALLAX EFFECT
 * Shifts about-section images subtly as the cursor moves,
 * using each element's data-parallax-speed multiplier.
 * Skipped entirely when the user prefers reduced motion.
 */
const parallaxItems = document.querySelectorAll('[data-parallax-item]');

if (parallaxItems.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {

  window.addEventListener('mousemove', (event) => {
    // Normalise to a –5 … +5 range, then invert so elements
    // move opposite to the cursor (depth effect).
    const baseX = -((event.clientX / window.innerWidth)  * 10 - 5);
    const baseY = -((event.clientY / window.innerHeight) * 10 - 5);

    parallaxItems.forEach(item => {
      const speed = Number(item.dataset.parallaxSpeed) || 1;
      item.style.transform =
        `translate3d(${baseX * speed}px, ${baseY * speed}px, 0)`;
    });
  }, { passive: true });
}

//subscribe form
const EMAILJS_SUB_TEMPLATE_ID = 'template_x367vj4';

async function subscribeViaEmail() {
  const name    = document.getElementById('sub-name').value.trim();
  const email   = document.getElementById('sub-email').value.trim();
  const message = document.getElementById('sub-message').value.trim();

  if (!name || !email || !email.includes('@')) {
    alert('Please enter your name and a valid email address.');
    return;
  }

  const btn = document.querySelector('.newsletter-btn');
  btn.disabled = true;
  btn.querySelector('span').textContent = 'Sending…';

  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_SUB_TEMPLATE_ID, {
      subscriber_name:    name,
      subscriber_email:   email,
      subscriber_message: message || '—',
    });

    btn.querySelector('span').textContent = '✓ Subscribed!';
    document.getElementById('sub-name').value    = '';
    document.getElementById('sub-email').value   = '';
    document.getElementById('sub-message').value = '';

    setTimeout(() => {
      btn.disabled = false;
      btn.querySelector('span').textContent = 'Subscribe & Get 25% Off';
    }, 4000);

  } catch (err) {
    console.error('Subscribe error:', err);
    btn.querySelector('span').textContent = 'Failed — try again';
    btn.disabled = false;
  }
}