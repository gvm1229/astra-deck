(() => {
  const slides = [...document.querySelectorAll('.slide')];
  const progress = document.querySelector('.progress span');
  const counter = document.querySelector('.counter');
  const notesPanel = document.querySelector('.notes-panel');
  const shell = document.querySelector('.deck-shell');
  let index = 0;
  let fragmentIndex = 0;

  function fragments(slide = slides[index]) {
    return [...slide.querySelectorAll('.fragment')];
  }

  function update() {
    slides.forEach((slide, i) => {
      const duration = Number(slide.dataset.duration || 900);
      slide.style.setProperty('--slide-duration', `${duration}ms`);
      slide.dataset.transition = shell?.dataset.transition || 'camera-push';
      slide.classList.toggle('active', i === index);
      slide.classList.toggle('past', i < index);
      slide.classList.toggle('future', i > index);
      slide.setAttribute('aria-hidden', i === index ? 'false' : 'true');
      slide.querySelectorAll('.fragment').forEach((fragment, j) => {
        fragment.classList.toggle('visible', i === index && j < fragmentIndex);
        fragment.dataset.preset = slide.dataset.fragments || 'stagger-up';
      });
    });
    progress.style.width = `${((index + 1) / slides.length) * 100}%`;
    counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
    notesPanel.textContent = slides[index].dataset.notes || 'No notes.';
    history.replaceState(null, '', `#${slides[index].id}`);
  }

  function next() {
    const fs = fragments();
    if (fragmentIndex < fs.length) {
      fragmentIndex += 1;
    } else if (index < slides.length - 1) {
      index += 1;
      fragmentIndex = 0;
    }
    update();
  }

  function prev() {
    if (fragmentIndex > 0) {
      fragmentIndex -= 1;
    } else if (index > 0) {
      index -= 1;
      fragmentIndex = fragments(slides[index]).length;
    }
    update();
  }

  function restart() {
    const current = slides[index];
    current.classList.remove('active');
    void current.offsetWidth;
    current.classList.add('active');
    fragmentIndex = 0;
    update();
  }

  document.addEventListener('keydown', (event) => {
    if (['ArrowRight', ' ', 'PageDown'].includes(event.key)) {
      event.preventDefault();
      next();
    }
    if (['ArrowLeft', 'PageUp'].includes(event.key)) {
      event.preventDefault();
      prev();
    }
    if (event.key === 'Home') {
      index = 0;
      fragmentIndex = 0;
      update();
    }
    if (event.key === 'End') {
      index = slides.length - 1;
      fragmentIndex = 0;
      update();
    }
    if (event.key.toLowerCase() === 'n') notesPanel.classList.toggle('open');
    if (event.key.toLowerCase() === 'r') restart();
  });

  document.querySelector('.stage').addEventListener('click', (event) => {
    if (event.target.closest('.notes-panel,.hud,button,a,input,textarea,select')) return;
    next();
  });

  window.addEventListener('hashchange', () => {
    const nextId = decodeURIComponent(location.hash.replace('#', ''));
    const nextIndex = slides.findIndex((slide) => slide.id === nextId);
    if (nextIndex >= 0 && nextIndex !== index) {
      index = nextIndex;
      fragmentIndex = 0;
      update();
    }
  });

  const fromHash = decodeURIComponent(location.hash.replace('#', ''));
  const hashIndex = slides.findIndex((slide) => slide.id === fromHash);
  if (hashIndex >= 0) index = hashIndex;
  update();
})();
