/* ═══════════════════════════════════════════════════════════
   SOLAR SYSTEM EXPLORER — script.js
   Foundation 6 init + Custom Interactions
   ═══════════════════════════════════════════════════════════ */

$(document).foundation();

$(function () {

  /* ═══════════════════════════════════════
     1. SMOOTH SCROLLING
     Intercept all anchor links and animate
     ═══════════════════════════════════════ */
  $(document).on('click', 'a.smooth-scroll, .footer-links a[href^="#"], .top-bar a[href^="#"], nav a[href^="#"]', function (e) {
    const href = $(this).attr('href');
    if (!href || href === '#') return;

    const $target = $(href);
    if (!$target.length) return;

    e.preventDefault();

    const navHeight = $('.sticky-nav').outerHeight() || 64;
    const targetOffset = $target.offset().top - navHeight - 10;

    $('html, body').animate({ scrollTop: targetOffset }, 700, 'swing');

    // Close mobile nav if open
    if ($('#main-nav').is(':visible') && $(window).width() < 640) {
      Foundation.toggle($('#main-nav')[0]);
    }
  });


  /* ═══════════════════════════════════════
     2. ACTIVE NAV LINK ON SCROLL
     Highlights the current section's link
     ═══════════════════════════════════════ */
  const $sections = $('section[id], footer[id]');
  const $navLinks  = $('.sticky-nav .menu a[href^="#"]');
  const navH       = 80;

  function setActiveNav () {
    const scrollPos = $(window).scrollTop() + navH + 60;
    let current = '';

    $sections.each(function () {
      if ($(this).offset().top <= scrollPos) {
        current = '#' + $(this).attr('id');
      }
    });

    $navLinks.removeClass('active');
    if (current) {
      $navLinks.filter('[href="' + current + '"]').addClass('active');
    }
  }

  $(window).on('scroll.activeNav', setActiveNav);
  setActiveNav();


  /* ═══════════════════════════════════════
     3. REVEAL-ON-SCROLL ANIMATION
     Sections fade + slide up as they enter
     the viewport using IntersectionObserver
     ═══════════════════════════════════════ */
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          $(entry.target).addClass('is-visible');
          observer.unobserve(entry.target); // fire once
        }
      });
    }, {
      threshold: 0.08,
      rootMargin: '0px 0px -40px 0px'
    });

    $('.reveal-on-scroll').each(function () {
      observer.observe(this);
    });
  } else {
    // Fallback: show everything immediately
    $('.reveal-on-scroll').addClass('is-visible');
  }


  /* ═══════════════════════════════════════
     4. ORBIT SLIDE → MODAL LINK
     Clicking anywhere on a slide (not just
     the CTA button) opens its planet modal
     ═══════════════════════════════════════ */
  $(document).on('click', '.orbit-slide .orbit-image', function () {
    const $slide   = $(this).closest('.orbit-slide');
    const modalId  = $slide.data('planet-modal');
    if (modalId) {
      const $modal = $('#' + modalId);
      if ($modal.length) {
        const modal = new Foundation.Reveal($modal);
        modal.open();
      }
    }
  });

  // Pointer cursor on orbit images
  $('.orbit-image').css('cursor', 'pointer');


  /* ═══════════════════════════════════════
     5. PARALLAX-LITE ON ORBIT SLIDER
     Subtle depth effect on scroll
     ═══════════════════════════════════════ */
  let ticking = false;

  $(window).on('scroll.parallax', function () {
    if (!ticking) {
      requestAnimationFrame(function () {
        const scrollY = $(window).scrollTop();
        const heroH   = $('#hero').outerHeight();

        if (scrollY < heroH) {
          const offset = scrollY * 0.35;
          $('.orbit-image').css('transform', 'translateY(' + offset + 'px) scale(1.05)');
        }

        ticking = false;
      });
      ticking = true;
    }
  });


  /* ═══════════════════════════════════════
     6. STICKY NAV SHADOW ON SCROLL
     ═══════════════════════════════════════ */
  $(window).on('scroll.navShadow', function () {
    const scrolled = $(this).scrollTop() > 20;
    $('.sticky-nav').toggleClass('scrolled', scrolled);
  });

  // Add dynamic CSS for scrolled state
  $('<style>')
    .text('.sticky-nav.scrolled { box-shadow: 0 4px 30px rgba(0,0,0,0.6); }')
    .appendTo('head');


  /* ═══════════════════════════════════════
     7. PLANET CARD TILT EFFECT
     Subtle 3D tilt on stat cards (desktop)
     ═══════════════════════════════════════ */
  if ($(window).width() > 768) {
    $(document).on('mousemove', '.stat-card, .outer-planet-card', function (e) {
      const $el   = $(this);
      const rect  = this.getBoundingClientRect();
      const cx    = rect.left + rect.width  / 2;
      const cy    = rect.top  + rect.height / 2;
      const dx    = (e.clientX - cx) / (rect.width  / 2);
      const dy    = (e.clientY - cy) / (rect.height / 2);
      const rotX  = (-dy * 6).toFixed(2);
      const rotY  = ( dx * 6).toFixed(2);

      $el.css({
        transform: 'perspective(600px) rotateX(' + rotX + 'deg) rotateY(' + rotY + 'deg) translateZ(4px)',
        'box-shadow': '0 12px 40px rgba(77,171,247,0.18)'
      });
    });

    $(document).on('mouseleave', '.stat-card, .outer-planet-card', function () {
      $(this).css({ transform: '', 'box-shadow': '' });
    });
  }


  /* ═══════════════════════════════════════
     8. ACCORDION — KEYBOARD ACCESSIBILITY
     Ensure keyboard users can navigate
     ═══════════════════════════════════════ */
  $('.space-accordion .accordion-title').attr('tabindex', '0');

  $(document).on('keydown', '.space-accordion .accordion-title', function (e) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      $(this).trigger('click');
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      $(this).closest('.accordion-item').next('.accordion-item').find('.accordion-title').focus();
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      $(this).closest('.accordion-item').prev('.accordion-item').find('.accordion-title').focus();
    }
  });


  /* ═══════════════════════════════════════
     9. BACK-TO-TOP BUTTON VISIBILITY
     ═══════════════════════════════════════ */
  $(window).on('scroll.backTop', function () {
    const show = $(this).scrollTop() > 600;
    $('.back-top-btn').toggleClass('visible', show);
  });


  /* ═══════════════════════════════════════
     10. MODAL: BODY SCROLL LOCK
     Foundation's Reveal doesn't always lock
     scroll on iOS — this ensures it does.
     ═══════════════════════════════════════ */
  $(document).on('open.zf.reveal', '.planet-modal', function () {
    $('body').css('overflow', 'hidden');
  });

  $(document).on('closed.zf.reveal', '.planet-modal', function () {
    $('body').css('overflow', '');
  });


  /* ═══════════════════════════════════════
     11. ORBIT PAUSE ON HOVER
     ═══════════════════════════════════════ */
  $('#hero .orbit').on('mouseenter', function () {
    $(this).foundation('changeSlide', false); // Foundation's orbit doesn't expose pause easily
    // Fallback: set auto-play to false via data
    const orbitInst = Foundation.Motion || null;
    const $orbit = $(this);
    $orbit.attr('data-auto-play', 'false');
  });

  // Re-enable on mouse leave — recreate timer
  $('#hero .orbit').on('mouseleave', function () {
    $(this).attr('data-auto-play', 'true');
  });


  /* ═══════════════════════════════════════
     12. STAR CANVAS BACKGROUND
     Optional: animated starfield behind
     transparent sections (intro, facts)
     ═══════════════════════════════════════ */
  function createStarCanvas ($section, starCount) {
    if ($(window).width() < 768) return; // skip on mobile for performance

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:0;opacity:0.4';
    $section[0].style.position = 'relative';
    $section[0].insertBefore(canvas, $section[0].firstChild);

    const ctx = canvas.getContext('2d');
    canvas.width  = $section.outerWidth();
    canvas.height = $section.outerHeight();

    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.2 + 0.2,
      a: Math.random(),
      da: (Math.random() - 0.5) * 0.005
    }));

    (function draw () {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach(function (s) {
        s.a = Math.max(0.1, Math.min(1, s.a + s.da));
        if (s.a <= 0.1 || s.a >= 1) s.da *= -1;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,' + s.a + ')';
        ctx.fill();
      });
      requestAnimationFrame(draw);
    })();
  }

  createStarCanvas($('.section-intro'), 120);
  createStarCanvas($('.section-facts'), 80);
  createStarCanvas($('.section-outer'), 60);


  /* ═══════════════════════════════════════
     13. CONSOLE GREETING
     ═══════════════════════════════════════ */
  console.log(
    '%c🌌 Solar System Explorer\n%cBuilt with Zurb Foundation 6 · jQuery 3.7',
    'color:#4dabf7;font-family:monospace;font-size:1.1rem;font-weight:bold',
    'color:#8899bb;font-family:monospace;font-size:0.85rem'
  );

}); // end $(function)
