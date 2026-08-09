document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const closeBtn = document.getElementById('lightboxClose');
  const prevBtn = document.getElementById('lightboxPrev');
  const nextBtn = document.getElementById('lightboxNext');

  let currentVisibleItems = [...galleryItems];
  let currentIndex = 0;
  let touchStartX = 0;
  let touchEndX = 0;

  // --- Dynamic Filtering Logic ---
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      currentVisibleItems = galleryItems.filter(item => {
        const category = item.getAttribute('data-category');
        const matches = filterValue === 'all' || category === filterValue;

        if (matches) {
          item.classList.remove('hidden');
        } else {
          item.classList.add('hidden');
        }
        return matches;
      });
    });
  });

  // --- Lightbox Functions ---
  function updateLightboxContent() {
    const item = currentVisibleItems[currentIndex];
    const img = item.querySelector('img');
    const caption = item.querySelector('.overlay span').textContent;

    // Smooth transition between image switches
    lightboxImg.style.opacity = '0';
    lightboxImg.style.transform = 'scale(0.98)';

    setTimeout(() => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = caption;
      lightboxImg.style.opacity = '1';
      lightboxImg.style.transform = 'scale(1)';
    }, 150);
  }

  function openLightbox(index) {
    currentIndex = index;
    updateLightboxContent();
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function showNextImage() {
    currentIndex = (currentIndex + 1) % currentVisibleItems.length;
    updateLightboxContent();
  }

  function showPrevImage() {
    currentIndex = (currentIndex - 1 + currentVisibleItems.length) % currentVisibleItems.length;
    updateLightboxContent();
  }

  // --- Event Listeners ---
  galleryItems.forEach(item => {
    item.addEventListener('click', () => {
      const indexInVisible = currentVisibleItems.indexOf(item);
      if (indexInVisible !== -1) openLightbox(indexInVisible);
    });
  });

  closeBtn.addEventListener('click', closeLightbox);
  nextBtn.addEventListener('click', showNextImage);
  prevBtn.addEventListener('click', showPrevImage);

  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  // Keyboard Controls
  document.addEventListener('keydown', (e) => {
    if (!lightbox.classList.contains('active')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') showNextImage();
    if (e.key === 'ArrowLeft') showPrevImage();
  });

  // Touch Swipe Gesture Support for Mobile
  lightbox.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });

  lightbox.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    handleSwipe();
  }, { passive: true });

  function handleSwipe() {
    const swipeThreshold = 50;
    if (touchEndX < touchStartX - swipeThreshold) {
      showNextImage();
    } else if (touchEndX > touchStartX + swipeThreshold) {
      showPrevImage();
    }
  }
});