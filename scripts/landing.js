const { gsap, ScrollTrigger, ScrollSmoother } = window;

let smoother;
let context;
let projectMedia;
let anchorController;
let refreshOnLoad;
let disposed = false;

const sectionRoutes = new Map([
  ['/hero', 'intro'],
  ['/about', 'about'],
  ['/expertise', 'expertise'],
  ['/work', 'work'],
  ['/tools', 'tools'],
  ['/contact', 'contact']
]);
const normalizeRoute = (pathname) => pathname.replace(/\/+$/, '') || '/';
const siteNav = document.querySelector('.site-nav');
const navMenuToggle = document.querySelector('.nav-menu-toggle');

function closeNavMenu() {
  siteNav?.classList.remove('menu-open');
  navMenuToggle?.setAttribute('aria-expanded', 'false');
  if (navMenuToggle) {
    navMenuToggle.textContent = 'MENU';
    navMenuToggle.setAttribute('aria-label', 'Open navigation menu');
  }
}

navMenuToggle?.addEventListener('click', () => {
  const open = !siteNav.classList.contains('menu-open');
  siteNav.classList.toggle('menu-open', open);
  navMenuToggle.setAttribute('aria-expanded', String(open));
  navMenuToggle.textContent = open ? 'CLOSE' : 'MENU';
  navMenuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
});

document.addEventListener('click', (event) => {
  if (siteNav && !siteNav.contains(event.target)) closeNavMenu();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeNavMenu();
});

function navigateToSection(pathname, { updateHistory = true, animate = true } = {}) {
  const route = normalizeRoute(pathname);
  const sectionId = sectionRoutes.get(route);
  const target = sectionId && document.getElementById(sectionId);
  if (!target) return false;

  if (updateHistory && location.pathname !== route) history.pushState(null, '', route);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (smoother) smoother.scrollTo(target, animate && !reduceMotion, 'top top');
  else target.scrollIntoView({ behavior: animate && !reduceMotion ? 'smooth' : 'instant', block: 'start' });
  return true;
}

document.addEventListener('click', (event) => {
  const link = event.target instanceof Element ? event.target.closest('a[data-route]') : null;
  if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const url = new URL(link.href, location.href);
  if (url.origin !== location.origin || !sectionRoutes.has(normalizeRoute(url.pathname))) return;
  event.preventDefault();
  closeNavMenu();
  navigateToSection(url.pathname);
});

window.addEventListener('popstate', () => navigateToSection(location.pathname, { updateHistory: false, animate: true }));

function openCurrentSectionRoute() {
  requestAnimationFrame(() => navigateToSection(location.pathname, { updateHistory: false, animate: false }));
}

const expertiseCards = [...document.querySelectorAll('.expertise .skill-card')];
expertiseCards.forEach((card) => {
  const activate = () => expertiseCards.forEach((item) => item.classList.toggle('is-active', item === card));
  card.addEventListener('pointerenter', activate);
  card.addEventListener('focusin', activate);
});

const wheelLists = {
  tools: ['React & Next.js', 'React Native / Expo', 'Tailwind CSS', 'Vite', 'GSAP', 'Node.js & Express', 'PostgreSQL', 'Supabase', 'Docker', 'Git & GitHub', 'Vercel', 'AWS', 'Figma'],
  languages: ['TypeScript', 'JavaScript', 'HTML / CSS', 'SQL', 'Java']
};
const wheelProjects = {
  tools: {
    'React & Next.js': 'Aral Space · PawWiz · Machete’s Barbershop',
    'React Native / Expo': 'Aral Space',
    'Tailwind CSS': 'Aral Space · PawWiz',
    Vite: 'Portfolio · PawWiz',
    GSAP: 'Portfolio',
    'Node.js & Express': 'PawWiz · Aral Space',
    PostgreSQL: 'PawWiz · Machete’s Barbershop · Aral Space',
    Supabase: 'Machete’s Barbershop · Aral Space',
    Docker: 'Machete’s Barbershop',
    'Git & GitHub': 'All Projects',
    Vercel: 'Machete’s Barbershop · Web Apps',
    AWS: 'Academic Cloud Labs',
    Figma: 'Machete’s Barbershop · UI Prototypes'
  },
  languages: {
    TypeScript: 'Aral Space · PawWiz',
    JavaScript: 'Portfolio · Web Configs',
    'HTML / CSS': 'Portfolio · Web Interfaces',
    SQL: 'Aral Space · PawWiz · Machete’s Barbershop',
    Java: 'DaintySuds'
  }
};
const wheelSection = document.querySelector('.tools-wheel-section');
const wheelItems = wheelSection?.querySelector('[data-wheel-items]');
const wheelProjectsReadout = wheelSection?.querySelector('[data-wheel-projects]');
const wheelCount = wheelSection?.querySelector('[data-wheel-count]');
const wheelProgress = wheelSection?.querySelector('[data-wheel-progress]');
const wheelLive = wheelSection?.querySelector('[data-wheel-live]');
const wheelToggle = wheelSection?.querySelector('.tools-wheel-toggle');
const wheelModeButtons = [...(wheelSection?.querySelectorAll('[data-wheel-mode]') ?? [])];
let wheelMode = 'tools';
let wheelIndex = 0;
let wheelPosition = 0;
let wheelTrigger;
let wheelIntro;
let wheelIntroObserver;
let expertiseIntroObserver;
let wheelAnnouncedMode = '';
let wheelAnnouncedIndex = -1;
let wheelSwitchTimer;

function renderToolsWheel(position = wheelPosition) {
  if (!wheelItems) return;
  const list = wheelLists[wheelMode];
  const spacing = Math.min(360, Math.max(118, window.innerWidth * 0.22));
  const angleStep = 0.35;
  const radius = spacing / Math.sin(angleStep);
  let items = [...wheelItems.children];
  if (items.length !== list.length) {
    wheelItems.replaceChildren();
    items = list.map(() => {
      const item = document.createElement('span');
      item.className = 'tools-wheel-item';
      wheelItems.append(item);
      return item;
    });
  }

  items.forEach((item, index) => {
    let offset = index - position;
    if (offset > list.length / 2) offset -= list.length;
    else if (offset < -list.length / 2) offset += list.length;
    const angle = offset * angleStep;
    const active = index === wheelIndex;
    item.className = `tools-wheel-item${active ? ' is-center' : ''}`;
    if (item.textContent !== list[index]) item.textContent = list[index];
    item.style.setProperty('--x', `${Math.sin(angle) * radius}px`);
    item.style.setProperty('--curve', `${(1 - Math.cos(angle)) * radius}px`);
    item.style.setProperty('--tilt', `${-angle * 0.7}rad`);
    item.style.setProperty('--scale', String(1 - Math.abs(offset) * 0.11));
    item.style.setProperty('--opacity', String(Math.max(0, 0.72 - Math.abs(offset) * 0.2)));
    item.setAttribute('aria-hidden', String(Math.abs(offset) > 2.2 || !active));
    item.classList.toggle('is-near', Math.abs(offset) <= 2.2);
  });
  if (wheelCount) wheelCount.textContent = `${String(wheelIndex + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
  if (wheelProgress) wheelProgress.style.width = `${list.length > 1 ? position / (list.length - 1) * 100 : 100}%`;
  if (wheelProjectsReadout) wheelProjectsReadout.textContent = wheelProjects[wheelMode][list[wheelIndex]] ?? 'Portfolio Projects';
  if (wheelLive && (wheelAnnouncedMode !== wheelMode || wheelAnnouncedIndex !== wheelIndex)) {
    wheelLive.textContent = `${wheelMode === 'tools' ? 'Tool' : 'Language'} ${wheelIndex + 1} of ${list.length}: ${list[wheelIndex]}. Used in: ${wheelProjects[wheelMode][list[wheelIndex]] ?? 'Portfolio Projects'}.`;
    wheelAnnouncedMode = wheelMode;
    wheelAnnouncedIndex = wheelIndex;
  }
}

wheelModeButtons.forEach((button) => button.addEventListener('click', () => {
  const nextMode = button.dataset.wheelMode;
  if (!wheelLists[nextMode] || nextMode === wheelMode) return;
  wheelMode = nextMode;
  wheelToggle?.classList.toggle('is-language-mode', wheelMode === 'languages');
  wheelModeButtons.forEach((modeButton) => modeButton.setAttribute('aria-pressed', String(modeButton === button)));
  wheelPosition = wheelTrigger ? wheelTrigger.progress * (wheelLists[wheelMode].length - 1) : 0;
  wheelIndex = Math.round(wheelPosition);
  renderToolsWheel(wheelPosition);
  if (wheelItems && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.clearTimeout(wheelSwitchTimer);
    wheelItems.classList.remove('is-switching');
    void wheelItems.offsetWidth;
    wheelItems.classList.add('is-switching');
    wheelSwitchTimer = window.setTimeout(() => wheelItems.classList.remove('is-switching'), 300);
  }
}));
window.addEventListener('resize', renderToolsWheel);
renderToolsWheel();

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

    const expertiseGrid = document.querySelector('.expertise .skill-grid');
    if (expertiseGrid && expertiseCards.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let expertiseIntro;
      expertiseIntroObserver = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.intersectionRatio >= 0.18)) return;
        expertiseIntro?.kill();
        gsap.set(expertiseCards, { clearProps: 'transform,opacity,visibility' });
        expertiseIntro = gsap.timeline();
        expertiseIntro.fromTo(
          expertiseCards,
          { autoAlpha: 0, scale: 0.82, y: 34, transformOrigin: 'center center' },
          { autoAlpha: 1, scale: 1, y: 0, duration: 0.62, stagger: 0.1, ease: 'back.out(1.5)', clearProps: 'transform,opacity,visibility' }
        );
      }, { threshold: 0.18 });
      expertiseIntroObserver.observe(expertiseGrid);
    }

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

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      wheelIntro = gsap.timeline({ paused: true });
      wheelIntro.fromTo(
        [wheelToggle, wheelItems, wheelProjectsReadout, wheelSection?.querySelector('.tools-wheel-footer')].filter(Boolean),
        { autoAlpha: 0, scale: 0.72, y: 28, transformOrigin: 'center center' },
        { autoAlpha: 1, scale: 1, y: 0, duration: 0.72, stagger: 0.09, ease: 'back.out(1.7)' }
      );
    }

    wheelTrigger = ScrollTrigger.create({
      id: 'tools-wheel-spin',
      trigger: wheelSection,
      start: 'top top',
      end: () => `+=${(Math.max(...Object.values(wheelLists).map((list) => list.length)) - 1) * 220}`,
      pin: true,
      scrub: 0.25,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      snap: {
        snapTo: (progress) => {
          const steps = wheelLists[wheelMode].length - 1;
          return steps ? Math.round(progress * steps) / steps : 0;
        },
        duration: 0.22,
        ease: 'power1.inOut'
      },
      onUpdate(self) {
        wheelPosition = self.progress * (wheelLists[wheelMode].length - 1);
        wheelIndex = Math.round(wheelPosition);
        renderToolsWheel(wheelPosition);
      }
    });

    if (wheelIntro && wheelSection && 'IntersectionObserver' in window) {
      wheelIntroObserver = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.intersectionRatio >= 0.15)) wheelIntro.restart();
      }, { threshold: 0.15 });
      wheelIntroObserver.observe(wheelSection.querySelector('.tools-wheel') ?? wheelSection);
    }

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
  wheelIntroObserver?.disconnect();
  wheelIntroObserver = undefined;
  expertiseIntroObserver?.disconnect();
  expertiseIntroObserver = undefined;
  wheelIntro = undefined;
  smoother?.kill();
  smoother = undefined;
  context?.revert();
  context = undefined;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLandingScroll, { once: true });
  document.addEventListener('DOMContentLoaded', openCurrentSectionRoute, { once: true });
} else {
  initLandingScroll();
  openCurrentSectionRoute();
}

window.addEventListener('pagehide', (event) => {
  // A page kept in the back-forward cache resumes with its existing GSAP state.
  if (!event.persisted) cleanupLandingScroll();
});

window.addEventListener('pageshow', (event) => {
  if (!event.persisted || !window.ScrollTrigger) return;
  requestAnimationFrame(() => window.ScrollTrigger.refresh());
});
