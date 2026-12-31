(() => {
  const list = document.querySelector('.svc-list');
  const buttons = Array.from(list.children);
  const panels = buttons.map(b => document.getElementById(b.getAttribute('aria-controls')));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const names = [];
  let current = -1;
  let wipe;
  let intent;

  function select(index, remember = true) {
    clearTimeout(intent);
    if (index === current) return;
    wipe?.cancel();
    const initial = current < 0;
    current = index;
    buttons.forEach((button, i) => {
      const active = i === index;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      panels[i].inert = !active;
    });
    if (!initial && !reduced.matches) {
      wipe = panels[index].animate(
        [{clipPath:'inset(0 0 100% 0)'}, {clipPath:'inset(0 0 0% 0)'}],
        {duration:800, easing:'cubic-bezier(.33,1,.68,1)'}
      );
    }
    if (remember) history.replaceState({...history.state, service: index}, '');
  }

  buttons.forEach((button, i) => {
    const label = button.textContent;
    const name = document.createElement('span');
    name.className = 'svc-name';
    name.setAttribute('aria-hidden','true');
    for (const [j, char] of Array.from(label).entries()) {
      const letter = document.createElement('span');
      letter.textContent = char;
      letter.dataset.char = char;
      letter.className = 'svc-letter';
      letter.style.setProperty('--lag', (j * 25) + 'ms');
      name.append(letter);
    }
    button.setAttribute('role','tab');
    button.setAttribute('aria-label',label);
    button.replaceChildren(name);
    names.push(name);
    panels[i].setAttribute('role','tabpanel');
    panels[i].setAttribute('aria-labelledby',button.id);

    // Let a diagonal pointer cross neighbouring rows on its way to a detail link.
    button.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || current === i) return;
      clearTimeout(intent);
      if (e.movementX > 0 && Math.abs(e.movementY) < e.movementX) {
        intent = setTimeout(() => select(i), 110);
      } else select(i);
    });
    button.addEventListener('pointerleave', () => clearTimeout(intent));
    button.addEventListener('focus', () => select(i));
    button.addEventListener('click', () => select(i));
    button.addEventListener('keydown', e => {
      const next = {ArrowDown:i+1, ArrowUp:i-1, Home:0, End:buttons.length-1}[e.key];
      if (next === undefined) return;
      e.preventDefault();
      buttons[(next + buttons.length) % buttons.length].focus();
    });
  });
  list.setAttribute('role','tablist');
  list.setAttribute('aria-orientation','vertical');
  list.setAttribute('aria-labelledby','svc-heading');
  select(buttons[history.state?.service] ? history.state.service : 0, false);

  // Scroll phase covers the list entering the viewport through the last row leaving.
  // The targets move inside stationary buttons so the wave can't change the hovered row.
  const rows = names.map(el => ({el, x:0, v:0, target:0}));
  let visible = false, dirty = true, frame = 0, last = 0, snap = true;
  let amplitude = 0, center = 0;
  function update(time) {
    frame = 0;
    if (dirty) {
      const box = list.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight-box.top)/(innerHeight+box.height)));
      rows.forEach((row,i) => {
        row.target = reduced.matches ? 0 : center + amplitude * Math.cos(i*35*Math.PI/180 + 6*p - Math.PI);
      });
      dirty = false;
    }
    const dt = Math.min(.05, (time-last)/1000);
    last = time;
    let settling = false;
    for (const row of rows) {
      if (snap || reduced.matches) {
        row.x = row.target;
        row.v = 0;
      } else {
        // Stiffness 300, damping 22. Substeps keep the spring stable on slower frames.
        for (let t = dt; t > 0; t -= 1/120) {
          const step = Math.min(t,1/120);
          row.v += (300*(row.target-row.x) - 22*row.v)*step;
          row.x += row.v*step;
        }
        if (Math.abs(row.v) < .1 && Math.abs(row.target-row.x) < .02) {
          row.x = row.target;
          row.v = 0;
        } else settling = true;
      }
      row.el.style.transform = 'translateX(' + row.x.toFixed(2) + 'px)';
    }
    snap = false;
    if (settling && visible) frame = requestAnimationFrame(update);
  }
  function queue() {
    dirty = true;
    if (visible && !frame) frame = requestAnimationFrame(update);
  }
  function measure() {
    const space = list.clientWidth - Math.max(...names.map(el => el.scrollWidth));
    const gutter = list.getBoundingClientRect().left;
    const base = innerWidth*.1 - gutter;
    amplitude = Math.max(0, Math.min(64, innerWidth*(compact.matches ? .052 : .041), (space+gutter-14)/2));
    center = Math.max(amplitude-gutter+12, Math.min(base,space-amplitude));
    snap = true;
    queue();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) measure();
  }).observe(list);
  new ResizeObserver(measure).observe(list);
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',measure);
  document.fonts.ready.then(measure);
  reduced.addEventListener('change', () => {
    wipe?.cancel();
    measure();
  });

  const pillars = document.querySelector('.svc-pillars');
  if (pillars) {
    // Start together when 30% of the shortest bar is visible. Its empty
    // track enters much earlier, while the fills are still below the fold.
    pillars.classList.add('is-waiting');
    const section = pillars.closest('.svc-process');
    const first = pillars.querySelector('.svc-fill').parentElement;
    // A jump from the footer to the top can skip the section entirely.
    // Check its position so that jump also rearms the next downward pass.
    function resetAboveSection() {
      if (section.getBoundingClientRect().top >= innerHeight) {
        pillars.classList.replace('is-rising', 'is-waiting');
        window.removeEventListener('scroll', resetAboveSection);
      }
    }
    const reveal = new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio < .3 || !pillars.classList.contains('is-waiting')) return;
      pillars.classList.replace('is-waiting', 'is-rising');
      window.addEventListener('scroll', resetAboveSection, {passive:true});
    }, {threshold: .3});
    reveal.observe(first);
  }
})();
