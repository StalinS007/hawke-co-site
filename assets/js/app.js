/* Hawke & Co Physiotherapy — interactions
   Body map · pain-point switcher · booking journey · scroll behaviour */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CDN = 'https://cdn.prod.website-files.com/659cc678341df56273f6949e/';
  const ARROW = '<svg class="i" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4"/></svg>';

  /* ---------------------------------------------------------------- data */
  const NOOKAL = 'https://book.nookal.com/bookings/book/9dE4287f-0Fb8-E4F8-E36F-e089E343b9D7/location/YFBSS';
  // All wording below is taken from hawkeandcophysio.com (about page, FAQ, service pages and physio pages).
  const TEAM = {
    anthony: {
      name: 'Anthony Hawke', first: 'Anthony', role: 'Sports Physiotherapist, Founder',
      img: CDN + '67932525c63c857cf38ec99b_Hawke%20&%20Co%20Physio%20053-p-500.jpg',
      base: 'Sports physiotherapist with a Master in Sports Physiotherapy.', link: NOOKAL
    },
    james: {
      name: 'James Murphy', first: 'James', role: 'Physiotherapist',
      img: CDN + '6a6fb07ac809e1923abe3723_James%20extended-p-500.jpg',
      base: 'Special interest in endurance sports and overload injuries.', link: NOOKAL + '/practitioner/17'
    },
    michelle: {
      name: 'Michelle Lieu', first: 'Michelle', role: 'Physiotherapist',
      img: CDN + '6a6ef5c8faf835ece0a13f81_Michelle%201%20(1)-p-500.jpeg',
      base: 'Focus on headache, migraine and upper limb care.', link: NOOKAL + '/practitioner/15'
    }
  };

  const MICHELLE_STYLE = 'Clear education, gentle hands on care, and graded strength and mobility to build long term confidence.';
  const ANTHONY_STYLE = 'Thorough assessment, clear education, manual therapy when useful, and strength based rehab.';
  const REGIONS = [
    { id: 'head', label: 'Headache & migraine', phrase: 'headache & migraine', x: 120, y: 90, physio: 'michelle',
      line: 'Headache and migraine care.',
      common: ['Headache', 'Migraine', 'Watson Headache Approach'],
      approach: MICHELLE_STYLE,
      why: 'Certified in the Watson Headache Approach, one of few in Adelaide.' },
    { id: 'shoulder', label: 'Shoulder', phrase: 'your shoulder', x: 71, y: 126, physio: 'michelle',
      line: 'Shoulder instability and rotator cuff related pain.',
      common: ['Shoulder instability', 'Rotator cuff related pain'],
      approach: MICHELLE_STYLE,
      why: 'Helps with shoulder instability, rotator cuff related pain and carpal tunnel syndrome.' },
    { id: 'arm', label: 'Wrist & upper limb', phrase: 'your upper limb', x: 44, y: 216, physio: 'michelle',
      line: 'Upper limb care.',
      common: ['Carpal tunnel syndrome', 'Upper limb conditions'],
      approach: MICHELLE_STYLE,
      why: 'A focus on headache, migraine and upper limb care.' },
    { id: 'back', label: 'Lower back', phrase: 'your lower back', x: 120, y: 228, physio: 'anthony',
      line: 'Special interest in treating back pain & injuries.',
      common: ['Lower back pain', 'Back pain & injuries'],
      approach: ANTHONY_STYLE,
      why: 'His special interests are lower back pain and hamstring and thigh injuries in sport.' },
    { id: 'thigh', label: 'Hamstring & thigh', phrase: 'your hamstring', x: 144, y: 324, physio: 'anthony',
      line: 'Hamstring and thigh injuries in sport.',
      common: ['Hamstring injuries in sport', 'Thigh injuries in sport'],
      approach: ANTHONY_STYLE,
      why: 'His special interests are lower back pain and hamstring and thigh injuries in sport.' },
    { id: 'leg', label: 'Overload injuries', phrase: 'an overload injury', x: 95, y: 382, physio: 'james',
      line: 'Rehab that works with your training, not against it.',
      common: ['Overload injuries', 'Recurring flare-ups', 'Endurance sports'],
      approach: 'James works backwards through strength, mechanics, and training load to build plans specific to each patient’s sport and goals.',
      why: 'Has a special interest in endurance sports and overload injuries.' },
    { id: 'postop', label: 'Post-surgical rehab', phrase: 'post-surgical rehab', cta: 'Book post-surgical rehab', alt: true, physio: null,
      line: 'Get back to what matters most.',
      commonLabel: 'How we guide your recovery',
      common: ['Goal-centred planning', 'Targeted movement and strength restoration', 'Pain and swelling management', 'Education for recovery at home'],
      approach: 'We provide a clear, personalised plan tailored to your surgery, lifestyle, and goals. From day one, we sit down with you to understand what success looks like for you.' },
    { id: 'persistent', label: 'Chronic pain management', phrase: 'chronic pain', cta: 'Book for chronic pain', alt: true, physio: null,
      line: 'Our approach to chronic pain.',
      commonLabel: 'How we approach it',
      common: ['Comprehensive assessments', 'Clear education', 'Personalised care plans', 'A multi-disciplinary approach'],
      approach: 'We take the time to understand the full picture: physical, emotional, and lifestyle factors that might be contributing to your pain.' }
  ];
  const UNSURE = { id: 'unsure', label: 'Not sure / something else', physio: null };
  const regionById = id => REGIONS.find(r => r.id === id) || (id === 'unsure' ? UNSURE : null);

  const TIMELINE = 'Each timeline is individual to each person and for each injury. During the initial consultation we will always discuss our expectations around key milestones for your recovery.';
  const DURATIONS = [
    { id: 'acute', label: 'It just happened', react: TIMELINE },
    { id: 'weeks', label: 'A few weeks to a few months', react: TIMELINE },
    { id: 'chronic', label: 'More than three months',
      react: 'Chronic pain is complex, but that doesn’t mean recovery has to feel overwhelming. We take the time to understand the full picture.' },
    { id: 'recurring', label: 'Recurring flare-ups', react: TIMELINE },
    { id: 'postop', label: 'I’ve had surgery',
      react: 'We provide a clear, personalised plan tailored to your surgery, lifestyle, and goals.' }
  ];

  const GOALS = [
    { id: 'sport', label: 'Getting back to sport', physio: null },
    { id: 'work', label: 'Returning to work', physio: null },
    { id: 'life', label: 'Moving comfortably again', physio: null },
    { id: 'lifting', label: 'Gym & strength training', physio: 'anthony', why: 'Has worked with world record powerlifters, combat athletes, aerialists and active adults.' },
    { id: 'running', label: 'Endurance sports', physio: 'james', why: 'Has a special interest in endurance sports and overload injuries.' },
    { id: 'unsure', label: 'Not sure yet', physio: null }
  ];

  const PAINS = [
    { title: 'Your progress, explained.',
      body: 'Recovery can feel uncertain when you don’t know what to expect. We’ll guide you step by step, explaining what’s happening now and what’s next.',
      pill: 'Education' },
    { title: 'Clarity over jargon.',
      body: 'We break everything down in terms anyone can understand, so you always feel confident and informed about what’s going on.',
      pill: 'Clarity' },
    { title: 'Tools for long-term success.',
      body: 'From tailored home exercises to practical, day-to-day strategies, we give you everything you need to stay on track between sessions.',
      pill: 'Active therapy' }
  ];

  const state = { region: null, duration: null, goal: null, physio: null, physioPinned: false };

  /* ------------------------------------------------------------ nav etc. */
  const nav = $('#nav');
  const dock = $('#dock');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    dock.classList.toggle('is-up', y > window.innerHeight * 0.6);
    updateRail();
  };

  const burger = $('#burger');
  const drawer = $('#drawer');
  const setDrawer = open => {
    drawer.hidden = !open;
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setDrawer(drawer.hidden));
  drawer.addEventListener('click', e => { if (e.target.closest('a')) setDrawer(false); });

  $('#year').textContent = new Date().getFullYear();

  // current section highlight in nav
  const navLinks = $$('.nav__links a');
  const sectionSpy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  navLinks.forEach(a => { const t = $(a.getAttribute('href')); if (t) sectionSpy.observe(t); });

  /* -------------------------------------------------------------- reveal */
  $$('.pillars, .team__grid, .articles, .steps').forEach(group => {
    $$('.reveal', group).forEach((el, i) => el.style.setProperty('--d', `${i * 90}ms`));
  });
  const revealer = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      en.target.classList.add('is-in');
      revealer.unobserve(en.target);
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => revealer.observe(el));

  /* ------------------------------------------------------------ count-up */
  const counter = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      counter.unobserve(en.target);
      const el = en.target;
      const target = Number(el.dataset.count);
      if (reduceMotion) { el.textContent = target.toLocaleString('en-AU'); return; }
      const t0 = performance.now();
      const dur = 1400;
      const tick = t => {
        const p = Math.min(1, (t - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('en-AU');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => counter.observe(el));

  /* ------------------------------------------------------- hero parallax */
  const visual = $('.hero__visual');
  if (visual && !reduceMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const layers = $$('[data-parallax]', visual);
    let raf = 0;
    $('.hero').addEventListener('pointermove', e => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const dx = e.clientX - window.innerWidth / 2;
        const dy = e.clientY - window.innerHeight / 2;
        layers.forEach(l => {
          const k = Number(l.dataset.parallax);
          l.style.transform = `translate3d(${(dx * k).toFixed(1)}px, ${(dy * k).toFixed(1)}px, 0)`;
        });
      });
    });
  }

  /* ---------------------------------------------- personalised CTA label */
  const setCtaLabels = () => {
    const r = regionById(state.region);
    const label = r && r.id !== 'unsure' ? (r.cta || `Book for ${r.phrase}`) : null;
    // each button keeps its own default wording until an area is picked
    $$('[data-cta-label]').forEach(el => {
      if (!el.dataset.ctaDefault) el.dataset.ctaDefault = el.textContent;
      el.textContent = label || el.dataset.ctaDefault;
    });
  };

  /* ------------------------------------------------------------ body map */
  const regionList = $('#regionList');
  const hotspots = $('#hotspots');
  const figure = $('#figure');
  const panel = $('#wherePanel');
  const SVGNS = 'http://www.w3.org/2000/svg';

  REGIONS.forEach((r, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'region' + (r.alt ? ' region--alt' : '');
    b.dataset.region = r.id;
    b.setAttribute('aria-pressed', 'false');
    b.textContent = r.label;
    regionList.appendChild(b);

    if (r.x == null) return;
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', 'hs');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', r.label);
    g.dataset.region = r.id;
    g.style.setProperty('--hd', `${(i * 0.33).toFixed(2)}s`);
    g.innerHTML =
      `<circle class="hs__hit" cx="${r.x}" cy="${r.y}" r="22"/>` +
      `<circle class="hs__ring" cx="${r.x}" cy="${r.y}" r="11"/>` +
      `<circle class="hs__dot" cx="${r.x}" cy="${r.y}" r="5.5"/>`;
    hotspots.appendChild(g);
  });

  const renderPanel = r => {
    const p = r.physio ? TEAM[r.physio] : null;
    const physioBlock = p
      ? `<div class="panel__physio"><img src="${p.img}" alt="" loading="lazy"><div><b>${p.name}</b><span>${r.why}</span></div></div>`
      : `<div class="panel__physio"><div><b>Hawke &amp; Co Physiotherapy</b><span>Core services designed around your needs in a collaborative environment.</span></div></div>`;
    panel.innerHTML = `
      <div class="panel">
        <p class="panel__k">${r.label}</p>
        <h3>${r.line}</h3>
        <p class="panel__h">${r.commonLabel || 'We help with'}</p>
        <ul class="panel__common">${r.common.map(c => `<li>${c}</li>`).join('')}</ul>
        <p class="panel__h">Our approach</p>
        <p class="panel__text">${r.approach}</p>
        ${physioBlock}
        <button class="btn btn--primary" data-book>${r.cta || `Book for ${r.phrase}`} ${ARROW}</button>
      </div>`;
  };

  const selectRegion = (id, { render = true, reveal = false } = {}) => {
    const r = regionById(id);
    if (!r) return;
    state.region = id;
    $$('.region', regionList).forEach(b => {
      const on = b.dataset.region === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    $$('.hs', hotspots).forEach(g => g.classList.toggle('is-active', g.dataset.region === id));
    figure.classList.add('has-choice');
    if (render && r.id !== 'unsure') renderPanel(r);
    if (reveal && matchMedia('(max-width: 1120px)').matches) {
      panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    }
    setCtaLabels();
    syncWizardFromState();
  };

  regionList.addEventListener('click', e => {
    const b = e.target.closest('.region');
    if (b) selectRegion(b.dataset.region, { reveal: true });
  });
  hotspots.addEventListener('click', e => {
    const g = e.target.closest('.hs');
    if (g) selectRegion(g.dataset.region, { reveal: true });
  });
  hotspots.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const g = e.target.closest('.hs');
    if (g) { e.preventDefault(); selectRegion(g.dataset.region, { reveal: true }); }
  });
  hotspots.addEventListener('pointerover', e => {
    const g = e.target.closest('.hs');
    $$('.region', regionList).forEach(b => b.classList.toggle('is-hover', !!g && b.dataset.region === g.dataset.region));
  });

  /* ------------------------------------------------- pain-point switcher */
  const pains = $$('.pain');
  const answer = $('#familiarAnswer');
  const fTitle = $('#familiarTitle');
  const fBody = $('#familiarBody');
  const fPill = $('#familiarPill');
  const fBar = $('#familiarBar');
  let painIdx = 0;
  let painAuto = !reduceMotion;
  let painTimer = 0;
  let painVisible = false;
  const PAIN_MS = 7000;

  const runBar = () => {
    fBar.classList.remove('is-running');
    if (!painAuto || !painVisible) return;
    void fBar.offsetWidth;
    fBar.style.setProperty('--dur', PAIN_MS + 'ms');
    fBar.classList.add('is-running');
    clearTimeout(painTimer);
    painTimer = setTimeout(() => showPain((painIdx + 1) % PAINS.length), PAIN_MS);
  };

  const showPain = (i, user = false) => {
    if (user) { painAuto = false; clearTimeout(painTimer); fBar.classList.remove('is-running'); fBar.style.width = '0'; }
    if (i === painIdx && user) return;
    painIdx = i;
    pains.forEach((b, n) => {
      b.classList.toggle('is-active', n === i);
      b.setAttribute('aria-selected', String(n === i));
    });
    answer.classList.add('is-swapping');
    setTimeout(() => {
      const d = PAINS[i];
      fTitle.textContent = d.title;
      fBody.textContent = d.body;
      fPill.textContent = d.pill;
      answer.classList.remove('is-swapping');
    }, reduceMotion ? 0 : 260);
    if (!user) runBar();
  };
  pains.forEach((b, i) => {
    b.addEventListener('click', () => showPain(i, true));
    b.addEventListener('pointerenter', () => { if (matchMedia('(hover: hover)').matches) showPain(i, true); });
    b.addEventListener('focus', () => showPain(i, true));
  });
  new IntersectionObserver(([en]) => {
    painVisible = en.isIntersecting;
    if (painVisible) runBar(); else { clearTimeout(painTimer); fBar.classList.remove('is-running'); }
  }, { threshold: 0.35 }).observe(answer);

  /* --------------------------------------------- first-visit progress rail */
  const steps = $('#steps');
  const stepsFill = $('#stepsFill');
  const stepEls = $$('.step', steps);
  function updateRail() {
    if (!steps) return;
    const rect = steps.getBoundingClientRect();
    const trigger = window.innerHeight * 0.62;
    const p = Math.max(0, Math.min(1, (trigger - rect.top - 28) / (rect.height - 56)));
    stepsFill.style.height = (p * 100).toFixed(1) + '%';
    stepEls.forEach(s => {
      const n = $('.step__n', s).getBoundingClientRect();
      s.classList.toggle('is-lit', n.top + n.height / 2 < trigger);
    });
  }

  /* ------------------------------------------------------ booking journey */
  const dialog = $('#book');
  const stepSections = $$('.bstep', dialog);
  const progress = $$('#bookProgress i');
  const btnNext = $('#bookNext');
  const btnBack = $('#bookBack');
  const btnSkip = $('#bookSkip');
  const optRegion = $('#optRegion');
  const optDuration = $('#optDuration');
  const optGoal = $('#optGoal');
  const matchList = $('#matchList');
  const reactDuration = $('#reactDuration');
  let step = 1;
  let lastFocus = null;
  let advanceTimer = 0;

  const makeOpt = (o, group) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opt';
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', 'false');
    b.dataset.group = group;
    b.dataset.value = o.id;
    b.innerHTML = `<b>${o.label}</b>${o.sub ? `<span>${o.sub}</span>` : ''}`;
    return b;
  };
  [...REGIONS, UNSURE].forEach(r => optRegion.appendChild(makeOpt(r, 'region')));
  DURATIONS.forEach(d => optDuration.appendChild(makeOpt(d, 'duration')));
  GOALS.forEach(g => optGoal.appendChild(makeOpt(g, 'goal')));
  [optRegion, optDuration, optGoal, matchList].forEach(el => el.setAttribute('role', 'radiogroup'));

  const markGroup = (container, value) => {
    $$('[role="radio"]', container).forEach(b => b.setAttribute('aria-checked', String(b.dataset.value === value)));
  };

  const bestMatch = () => {
    const score = { anthony: 0, james: 0, michelle: 0 };
    const reasons = { anthony: [], james: [], michelle: [] };
    const r = regionById(state.region);
    if (r && r.physio) { score[r.physio] += 3; reasons[r.physio].push(r.why); }
    const g = GOALS.find(x => x.id === state.goal);
    if (g && g.physio) { score[g.physio] += 2; reasons[g.physio].push(g.why); }
    const ranked = Object.keys(score).sort((a, b) => score[b] - score[a]);
    return { best: score[ranked[0]] > 0 ? ranked[0] : null, ranked, reasons };
  };

  const renderMatch = () => {
    const { best, ranked, reasons } = bestMatch();
    if (!state.physio) state.physio = best || 'any';
    const cards = ranked.map(id => {
      const p = TEAM[id];
      const isBest = id === best;
      const why = reasons[id].length ? reasons[id].join(' ') : p.base;
      return `<button type="button" role="radio" class="mcard${isBest ? ' is-best' : ''}" aria-checked="${state.physio === id}" data-value="${id}">
        <img src="${p.img}" alt="">
        <span><b>${p.name}${isBest ? '<i class="mcard__badge">Suggested for you</i>' : ''}</b>
        <span class="mcard__role">${p.role}</span><span class="mcard__why">${why}</span></span></button>`;
    });
    cards.push(`<button type="button" role="radio" class="mcard" aria-checked="${state.physio === 'any'}" data-value="any">
      <span class="mcard__any" aria-hidden="true"><span class="stripes stripes--sm"><i></i><i></i><i></i><i></i></span></span>
      <span><b>No preference</b><span class="mcard__role">All physios</span>
      <span class="mcard__why">See all physios and times in online booking.</span></span></button>`);
    matchList.innerHTML = cards.join('');
    $('#matchSub').textContent = best
      ? 'Based on what you’ve told us. Choose whoever suits.'
      : 'Choose whoever suits.';
  };

  const briefValue = key => {
    if (key === 'region') { const r = regionById(state.region); return r ? r.label : null; }
    if (key === 'duration') { const d = DURATIONS.find(x => x.id === state.duration); return d ? d.label : null; }
    if (key === 'goal') { const g = GOALS.find(x => x.id === state.goal); return g ? g.label : null; }
    if (key === 'physio') { return state.physio ? (state.physio === 'any' ? 'No preference' : TEAM[state.physio].name) : null; }
    return null;
  };
  const renderBrief = () => {
    $$('#brief > div').forEach(row => {
      const v = briefValue(row.dataset.brief);
      const dd = $('dd', row);
      const next = v || '—';
      if (dd.textContent !== next) {
        dd.textContent = next;
        row.classList.remove('is-set');
        if (v) { void row.offsetWidth; row.classList.add('is-set'); }
      }
    });
  };

  const stepAnswered = n => [null, state.region, state.duration, state.goal, state.physio][n];

  const renderFinal = () => {
    const p = state.physio && state.physio !== 'any' ? TEAM[state.physio] : null;
    $('#handoffPhysio').textContent = p ? `Choose ${p.name}` : 'Choose your physio';
    $('#handoffPhysioSub').textContent = p ? p.role : 'Anthony, James or Michelle';
    $('#openNookal').href = p ? p.link : NOOKAL;
    $('#openNookalLabel').textContent = p ? `Book with ${p.first}` : 'Open online booking';

    const lines = ['Hi Hawke & Co,', '', 'I’d like to book an initial consultation.', ''];
    [['Concern', 'region'], ['How long', 'duration'], ['Goal', 'goal'], ['Preferred physio', 'physio']].forEach(([k, key]) => {
      const v = briefValue(key);
      if (v) lines.push(`${k}: ${v}`);
    });
    lines.push('', 'Best days / times for me:', '', 'Name:', 'Phone:');
    $('#mailSummary').href = 'mailto:ah@hawkeandcophysio.com?subject=' +
      encodeURIComponent('Appointment request') + '&body=' + encodeURIComponent(lines.join('\n'));
  };

  const goTo = (n, { back = false, focus = true } = {}) => {
    clearTimeout(advanceTimer);
    step = n;
    if (n === 4) renderMatch();
    if (n === 5) renderFinal();
    stepSections.forEach(s => {
      const on = Number(s.dataset.step) === n;
      s.hidden = !on;
      if (on) { s.classList.toggle('is-back', back); }
    });
    progress.forEach((seg, i) => seg.classList.toggle('is-done', n === 5 || i + 1 < n || (i + 1 === n && !!stepAnswered(n))));
    btnBack.hidden = n === 1;
    btnNext.hidden = n === 5;
    btnSkip.hidden = n >= 4;
    btnNext.disabled = !stepAnswered(n);
    btnNext.firstChild.textContent = n === 4 ? 'Continue to booking ' : 'Continue ';
    $('.book__main', dialog).scrollTop = 0;
    renderBrief();
    if (focus) { const q = $('.bstep__q', stepSections[n - 1]); if (q) q.focus({ preventScroll: true }); }
  };

  function syncWizardFromState() {
    markGroup(optRegion, state.region);
    markGroup(optDuration, state.duration);
    markGroup(optGoal, state.goal);
    renderBrief();
  }

  const choose = (group, value, { auto = true } = {}) => {
    state[group] = value;
    if (group === 'region') {
      if (!state.physioPinned) state.physio = null;
      selectRegion(value, { render: value !== 'unsure' });
    }
    if (group === 'goal' && !state.physioPinned) state.physio = null;
    if (group === 'duration') {
      const d = DURATIONS.find(x => x.id === value);
      reactDuration.classList.remove('is-on');
      setTimeout(() => { reactDuration.textContent = d.react; reactDuration.classList.add('is-on'); }, 120);
    }
    syncWizardFromState();
    progress[step - 1].classList.add('is-done');
    btnNext.disabled = false;
    if (auto && (group === 'region' || group === 'goal')) {
      advanceTimer = setTimeout(() => goTo(step + 1), reduceMotion ? 0 : 380);
    }
  };

  dialog.addEventListener('click', e => {
    const opt = e.target.closest('.opt');
    if (opt) { choose(opt.dataset.group, opt.dataset.value); return; }
    const card = e.target.closest('.mcard');
    if (card) {
      state.physio = card.dataset.value;
      state.physioPinned = true;
      markGroup(matchList, state.physio);
      progress[3].classList.add('is-done');
      btnNext.disabled = false;
      renderBrief();
      return;
    }
    if (e.target === dialog) closeBooking();
  });

  // arrow-key movement inside option groups
  dialog.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowRight', 'ArrowUp', 'ArrowLeft'].includes(e.key)) return;
    const cur = e.target.closest('[role="radio"]');
    if (!cur) return;
    const items = $$('[role="radio"]', cur.parentElement);
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1;
    e.preventDefault();
    items[(items.indexOf(cur) + dir + items.length) % items.length].focus();
  });

  btnNext.addEventListener('click', () => { if (step < 5 && stepAnswered(step)) goTo(step + 1); });
  btnBack.addEventListener('click', () => { if (step > 1) goTo(step - 1, { back: true }); });
  btnSkip.addEventListener('click', () => { if (!state.physio) state.physio = 'any'; goTo(5); });
  $('#bookClose').addEventListener('click', () => closeBooking());
  $('#openNookal').addEventListener('click', () => {
    setTimeout(() => {
      $('#openNookalLabel').textContent = 'Reopen online booking';
      $('#handoffFine').textContent = 'Online booking is open in a new tab.';
    }, 400);
  });

  const openBooking = trigger => {
    lastFocus = trigger || document.activeElement;
    const pinned = trigger && trigger.dataset.bookPhysio;
    if (pinned) { state.physio = pinned; state.physioPinned = true; }
    let start = 1;
    if (state.region) start = 2;
    if (state.region && state.duration) start = 3;
    if (state.region && state.duration && state.goal) start = 4;
    syncWizardFromState();
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
    document.documentElement.classList.add('is-locked');
    setDrawer(false);
    goTo(start);
  };
  function closeBooking() {
    if (dialog.open) dialog.close();
  }
  dialog.addEventListener('close', () => {
    document.documentElement.classList.remove('is-locked');
    clearTimeout(advanceTimer);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  });

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-book]');
    if (!t) return;
    e.preventDefault();
    openBooking(t);
  });

  /* ----------------------------------------------------- hero background video */
  // Some phones block autoplay (for example in Low Power Mode), so it also starts on the first tap or scroll.
  const video = $('#heroVideo');
  const pauseBtn = $('#heroPause');
  if (video && pauseBtn) {
    let userPaused = reduceMotion;
    const syncPause = () => {
      pauseBtn.textContent = video.paused ? 'Play video' : 'Pause video';
      pauseBtn.setAttribute('aria-pressed', String(video.paused));
    };
    const tryPlay = () => { if (!userPaused && video.paused) video.play().catch(() => {}); };
    video.muted = true;
    video.addEventListener('play', syncPause);
    video.addEventListener('pause', syncPause);
    pauseBtn.addEventListener('click', () => {
      userPaused = !video.paused;
      if (userPaused) video.pause(); else video.play().catch(() => {});
    });
    if (reduceMotion) { video.removeAttribute('autoplay'); video.pause(); } else {
      tryPlay();
      ['pointerdown', 'touchstart', 'keydown', 'scroll'].forEach(ev => window.addEventListener(ev, tryPlay, { passive: true }));
      document.addEventListener('visibilitychange', () => { if (!document.hidden) tryPlay(); });
    }
    syncPause();
  }

  // Always open at the top: browsers otherwise reopen a page where it was last scrolled to.
  const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  if (!location.hash) { toTop(); window.addEventListener('pageshow', toTop); }

  /* ---------------------------------------------------------------- init */
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateRail);
  onScroll();
  renderBrief();
})();
