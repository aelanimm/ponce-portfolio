const { gsap, ScrollTrigger, ScrollSmoother } = window;

let smoother;
let context;
let projectMedia;
let anchorController;
let refreshOnLoad;
let disposed = false;

const stackSection = document.querySelector('.stack');
if (stackSection) {
  const pills = [...stackSection.querySelectorAll('.stack-pill')];
  const touchLayout = window.matchMedia('(max-width: 639px)');
  const setTooltipOffset = (pill) => {
    const tip = pill.querySelector('.stack-tooltip');
    if (!tip) return;
    pill.style.setProperty('--tip-shift', '0px');
    const rect = tip.getBoundingClientRect();
    const shift = rect.left < 16 ? 16 - rect.left : rect.right > innerWidth - 16 ? innerWidth - 16 - rect.right : 0;
    pill.style.setProperty('--tip-shift', `${shift}px`);
  };
  const closePills = (except) => pills.forEach((pill) => {
    if (pill === except) return;
    pill.classList.remove('is-active');
    pill.setAttribute('aria-expanded', 'false');
    pill.style.removeProperty('--tip-shift');
  });
  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      if (!touchLayout.matches) return;
      const open = !pill.classList.contains('is-active');
      closePills(pill);
      pill.classList.toggle('is-active', open);
      pill.setAttribute('aria-expanded', String(open));
      if (open) setTooltipOffset(pill);
      else pill.style.removeProperty('--tip-shift');
    });
    pill.addEventListener('focus', () => setTooltipOffset(pill));
    pill.addEventListener('mouseenter', () => setTooltipOffset(pill));
  });
  document.addEventListener('click', (event) => {
    if (touchLayout.matches && !event.target.closest('.stack-pill')) closePills();
  });
  window.addEventListener('resize', () => {
    const active = pills.find((pill) => pill.classList.contains('is-active'));
    if (active) setTooltipOffset(active);
  });
}

function initLandingScroll() {
  if (context || disposed) return;
  if (!gsap || !ScrollTrigger || !ScrollSmoother) return;

  context = gsap.context(() => {
    gsap.registerPlugin(ScrollTrigger, ScrollSmoother);

    // ScrollSmoother must exist before the page creates any ScrollTriggers.
    smoother = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: 1,
      effects: true,
      smoothTouch: 0.1
    });

    // Tighten the fixed navigation as the hero gives way to the next section.
    ScrollTrigger.create({
      trigger: '.hero',
      start: () => window.matchMedia('(max-width: 800px)').matches ? 'top top-=96' : 'bottom top',
      end: 'max',
      toggleClass: { targets: '.site-nav', className: 'is-compact' }
    });

    projectMedia = gsap.matchMedia();
    projectMedia.add('(min-width: 801px) and (prefers-reduced-motion: no-preference)', () => {
      const section = document.querySelector('.c--hs-a');
      const viewport = document.querySelector('.c--hs-a__viewport');
      const track = document.querySelector('.c--hs-a__wrapper');
      if (!section || !viewport || !track) return;

      section.classList.add('is-horizontal');
      const slides = gsap.utils.toArray('.c--hs-a__wrapper__item', track);
      const counter = section.querySelector('[data-project-counter]');
      const progressBar = section.querySelector('.project-progress');
      const progressFill = section.querySelector('[data-project-progress]');
      const travel = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

      gsap.to(track, {
        x: () => -travel(),
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          end: () => `+=${travel()}`,
          onUpdate(self) {
            const current = Math.min(slides.length, Math.floor(self.progress * slides.length) + 1);
            if (counter) counter.textContent = `${String(current).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
            if (progressFill) progressFill.style.width = `${self.progress * 100}%`;
            if (progressBar) progressBar.setAttribute('aria-valuenow', String(Math.round(self.progress * 100)));
          }
        }
      });

      return () => {
        section.classList.remove('is-horizontal');
        if (counter) counter.textContent = `01 / ${String(slides.length).padStart(2, '0')}`;
        if (progressFill) progressFill.style.width = '0%';
        if (progressBar) progressBar.setAttribute('aria-valuenow', '0');
      };
    });

    anchorController = new AbortController();
    document.addEventListener('click', (event) => {
      const anchor = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
      if (!anchor || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = document.getElementById(decodeURIComponent(anchor.hash.slice(1)));
      if (!target) return;

      event.preventDefault();
      history.pushState(null, '', anchor.hash);
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (smoother) smoother.scrollTo(target, !reduceMotion, 'top top');
      else target.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
    }, { signal: anchorController.signal });

    refreshOnLoad = () => ScrollTrigger.refresh();
    if (document.readyState === 'complete') requestAnimationFrame(refreshOnLoad);
    else window.addEventListener('load', refreshOnLoad, { once: true });

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const heroIntro = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroIntro.from('.hero-topline', { y: -14, autoAlpha: 0, duration: 0.45 });
      heroIntro.fromTo('.hero-title > span', {
        y: 46,
        autoAlpha: 0,
        filter: 'blur(7px)',
        textShadow: '5px 2px 0 #FF3B7A, -5px -2px 0 #5C75F8'
      }, {
        y: 0,
        autoAlpha: 1,
        filter: 'blur(0px)',
        textShadow: '0px 0px 0 #FF3B7A, 0px 0px 0 #5C75F8',
        duration: 0.75,
        stagger: 0.13
      }, '-=0.08');
      heroIntro.from('.hero-copy, .hero-bottom .button', {
        y: 16,
        autoAlpha: 0,
        duration: 0.45,
        stagger: 0.08
      }, '-=0.15');
    }

    gsap.utils.toArray('[data-reveal]').forEach((element) => {
      gsap.from(element, {
        y: 28,
        autoAlpha: 0,
        duration: 0.65,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: element,
          start: 'top 88%',
          once: true
        }
      });
    });

    gsap.utils.toArray('.section-heading:not(.light-heading)').forEach((heading) => {
      gsap.from(heading, {
        y: 18,
        autoAlpha: 0,
        duration: 0.55,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: heading,
          start: 'top 88%',
          once: true
        }
      });
    });
  }, document);
}

function cleanupLandingScroll() {
  if (disposed) return;
  disposed = true;
  anchorController?.abort();
  anchorController = undefined;
  window.removeEventListener('load', refreshOnLoad);
  refreshOnLoad = undefined;
  projectMedia?.revert();
  projectMedia = undefined;
  smoother?.kill();
  smoother = undefined;
  context?.revert();
  context = undefined;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLandingScroll, { once: true });
} else {
  initLandingScroll();
}

window.addEventListener('pagehide', (event) => {
  // A page kept in the back-forward cache resumes with its existing GSAP state.
  if (!event.persisted) cleanupLandingScroll();
});

window.addEventListener('pageshow', (event) => {
  if (!event.persisted || !window.ScrollTrigger) return;
  requestAnimationFrame(() => window.ScrollTrigger.refresh());
});
