(function(){
  "use strict";
  const WHATSAPP_NUMBER = "919913386660";
  const COMPANY_EMAIL = "info@sitaramengineering.in";

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ---------- LOADER ---------- */
  window.addEventListener('load', () => {
    const loader = document.getElementById('loader');
    setTimeout(() => loader.classList.add('hide'), 400);
  });

  /* ---------- NAVBAR ---------- */
  const navbar = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const mainNav = document.getElementById('mainNav');
  const navLinks = document.querySelectorAll('.nav-link');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
    toggleScrollTop();
    highlightActiveSection();
  });

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    mainNav.classList.toggle('open');
  });
  navLinks.forEach(l => l.addEventListener('click', () => {
    hamburger.classList.remove('open');
    mainNav.classList.remove('open');
  }));

  function highlightActiveSection(){
    const sections = ['home','about','products','services','gallery','projects','contact'];
    let current = sections[0];
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && window.scrollY >= el.offsetTop - 140) current = id;
    });
    navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
  }

  /* ---------- SCROLL TOP ---------- */
  const scrollTopBtn = document.getElementById('scrollTop');
  function toggleScrollTop(){ scrollTopBtn.classList.toggle('show', window.scrollY > 500); }
  scrollTopBtn.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));

  /* ---------- ANIMATED COUNTERS ---------- */
  const counters = document.querySelectorAll('.counter');
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting){
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, {threshold:.5});
  counters.forEach(c => counterObserver.observe(c));

  function animateCounter(el){
    const target = +el.dataset.count;
    const duration = 1400;
    const start = performance.now();
    function tick(now){
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = Math.floor(progress * target);
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    }
    requestAnimationFrame(tick);
  }

  /* ---------- SCROLL REVEAL ---------- */
  const revealTargets = document.querySelectorAll('.section-head, .service-card, .product-card, .project-card, .about-media, .about-copy');
  revealTargets.forEach(el => el.classList.add('reveal'));
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('in'); });
  }, {threshold:.12});
  revealTargets.forEach(el => revealObserver.observe(el));

  /* ---------- PRODUCT GRID RENDER ---------- */
  const productGrid = document.getElementById('productGrid');
  const noResults = document.getElementById('noResults');

  function renderProducts(list){
    productGrid.innerHTML = '';
    if (!list.length){ noResults.hidden = false; return; }
    noResults.hidden = true;
    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'product-card reveal in';
      card.dataset.id = p.id;
      card.innerHTML = `
        <span class="rivet tl"></span><span class="rivet tr"></span>
        <div class="pc-img-wrap">
          <span class="pc-cat">${p.catLabel}</span>
          <img src="${p.img}" alt="${p.name}" loading="lazy">
        </div>
        <div class="pc-body">
          <h3>${p.name}</h3>
          <p>${p.short}</p>
          <div class="pc-actions">
            <button class="pc-view" data-id="${p.id}">View Details</button>
            <button class="pc-inquire" data-id="${p.id}">Inquiry</button>
          </div>
        </div>`;
      productGrid.appendChild(card);
    });
  }
  renderProducts(PRODUCTS);

  productGrid.addEventListener('click', e => {
    const viewBtn = e.target.closest('.pc-view');
    const inquireBtn = e.target.closest('.pc-inquire');
    const card = e.target.closest('.product-card');
    if (viewBtn || (card && !inquireBtn)) openModal(viewBtn ? viewBtn.dataset.id : card.dataset.id);
    if (inquireBtn) openWhatsappInquiry(inquireBtn.dataset.id);
  });

  /* ---------- SEARCH + FILTER (Products) ---------- */
  const searchInput = document.getElementById('productSearch');
  const filterBtns = document.querySelectorAll('#filterBox .filter-btn');
  let activeFilter = 'all';

  function applyProductFilters(){
    const q = searchInput.value.trim().toLowerCase();
    const filtered = PRODUCTS.filter(p => {
      const matchesFilter = activeFilter === 'all' || p.category === activeFilter;
      const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.catLabel.toLowerCase().includes(q) || p.machineType.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
    renderProducts(filtered);
  }
  searchInput.addEventListener('input', applyProductFilters);
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeFilter = btn.dataset.filter;
    applyProductFilters();
  }));

  /* ---------- GALLERY (masonry) ---------- */
  const masonryGrid = document.getElementById('masonryGrid');
  function renderGallery(list){
    masonryGrid.innerHTML = '';
    list.forEach(p => {
      const item = document.createElement('div');
      item.className = 'masonry-item';
      item.dataset.id = p.id;
      item.innerHTML = `<img src="${p.img}" alt="${p.name}" loading="lazy"><div class="mi-overlay"><span>${p.name}</span></div>`;
      item.addEventListener('click', () => openModal(p.id));
      masonryGrid.appendChild(item);
    });
  }
  renderGallery(PRODUCTS);

  document.querySelectorAll('.gfilter-btn').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('.gfilter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.gfilter;
    renderGallery(f === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.category === f));
  }));

  /* ---------- LEARN MORE (services -> scroll to matching products) ---------- */
  const svcMap = {
    'svc-hydraulic':'hydraulic-press','svc-lathe':'lathe-bushings','svc-fab':'pulverizer-machine',
    'svc-tanks':'storage-silo','svc-food':'filter-press-plant','svc-custom':'flange-component',
    'svc-repair':'rotor-basket','svc-install':'gearbox-housing'
  };
  document.querySelectorAll('.learn-more').forEach(btn => btn.addEventListener('click', () => {
    const productId = svcMap[btn.dataset.target];
    document.getElementById('products').scrollIntoView({behavior:'smooth'});
    setTimeout(() => productId && openModal(productId), 500);
  }));

  /* ---------- MODAL / LIGHTBOX ---------- */
  const modal = document.getElementById('productModal');
  const modalImg = document.getElementById('modalImg');
  const modalCat = document.getElementById('modalCat');
  const modalTitle = document.getElementById('modalTitle');
  const modalDesc = document.getElementById('modalDesc');
  const modalSpecs = document.getElementById('modalSpecs');
  const modalApps = document.getElementById('modalApps');
  const modalFeatures = document.getElementById('modalFeatures');
  const modalInquire = document.getElementById('modalInquire');
  const modalWhatsapp = document.getElementById('modalWhatsapp');
  const modalEmail = document.getElementById('modalEmail');
  const imgCounter = document.getElementById('imgCounter');
  const thumbStrip = document.getElementById('thumbStrip');
  let currentIndex = 0;
  let zoomLevel = 1;

  function openModal(id){
    currentIndex = PRODUCTS.findIndex(p => p.id === id);
    if (currentIndex === -1) currentIndex = 0;
    renderModal();
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
    buildThumbs();
  }
  function closeModal(){
    modal.classList.remove('open');
    document.body.style.overflow = '';
  }
  function renderModal(){
    const p = PRODUCTS[currentIndex];
    zoomLevel = 1;
    modalImg.style.transform = 'scale(1)';
    modalImg.src = p.img;
    modalImg.alt = p.name;
    modalCat.textContent = p.catLabel;
    modalTitle.textContent = p.name;
    modalDesc.textContent = p.desc;
    modalSpecs.innerHTML = Object.entries(p.specs).map(([k,v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')
      + `<tr><td>Material</td><td>${p.material}</td></tr><tr><td>Machine Type</td><td>${p.machineType}</td></tr>`;
    modalApps.textContent = p.applications;
    modalFeatures.textContent = p.features;
    imgCounter.textContent = `${currentIndex + 1} / ${PRODUCTS.length}`;
    modalWhatsapp.href = buildWhatsappLink(p);
    modalEmail.href = buildEmailLink(p);
    updateActiveThumb();
  }
  function buildThumbs(){
    thumbStrip.innerHTML = '';
    PRODUCTS.forEach((p, i) => {
      const img = document.createElement('img');
      img.src = p.img;
      img.alt = p.name;
      img.className = i === currentIndex ? 'active' : '';
      img.addEventListener('click', () => { currentIndex = i; renderModal(); });
      thumbStrip.appendChild(img);
    });
  }
  function updateActiveThumb(){
    [...thumbStrip.children].forEach((img, i) => img.classList.toggle('active', i === currentIndex));
  }

  document.getElementById('modalClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', e => {
    if (!modal.classList.contains('open')) return;
    if (e.key === 'Escape') closeModal();
    if (e.key === 'ArrowRight') nextImage();
    if (e.key === 'ArrowLeft') prevImage();
  });
  function nextImage(){ currentIndex = (currentIndex + 1) % PRODUCTS.length; renderModal(); }
  function prevImage(){ currentIndex = (currentIndex - 1 + PRODUCTS.length) % PRODUCTS.length; renderModal(); }
  document.getElementById('modalNext').addEventListener('click', nextImage);
  document.getElementById('modalPrev').addEventListener('click', prevImage);

  document.getElementById('zoomIn').addEventListener('click', () => {
    zoomLevel = Math.min(zoomLevel + 0.25, 2.5);
    modalImg.style.transform = `scale(${zoomLevel})`;
  });
  document.getElementById('zoomOut').addEventListener('click', () => {
    zoomLevel = Math.max(zoomLevel - 0.25, 1);
    modalImg.style.transform = `scale(${zoomLevel})`;
  });
  document.getElementById('fullscreenBtn').addEventListener('click', () => {
    const mediaBox = document.querySelector('.modal-media');
    if (!document.fullscreenElement) mediaBox.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  modalInquire.addEventListener('click', () => openWhatsappInquiry(PRODUCTS[currentIndex].id));

  /* ---------- WHATSAPP / CALL / EMAIL HELPERS ---------- */
  function buildWhatsappLink(p){
    const msg = `Hello,\n\nI am interested in your product.\n\nProduct: ${p.name}\nCategory: ${p.catLabel}\n\nPlease share more details and pricing.`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }
  function buildEmailLink(p){
    const subject = `Industrial Product Inquiry — ${p.name}`;
    const body = `Hello,\n\nI am interested in your product: ${p.name} (${p.catLabel}).\nPlease share more details and pricing.\n\nThank you.`;
    return `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
  function openWhatsappInquiry(id){
    const p = PRODUCTS.find(pr => pr.id === id);
    if (p) window.open(buildWhatsappLink(p), '_blank');
  }

  /* ---------- FAQ ACCORDION ---------- */
  document.querySelectorAll('.faq-item').forEach(item => {
    item.querySelector('.faq-q').addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
      if (!wasOpen) item.classList.add('open');
    });
  });

  /* ---------- INQUIRY FORM ---------- */
  const form = document.getElementById('inquiryForm');
  const formError = document.getElementById('formError');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const required = ['fname','fmobile','fcity'];
    let valid = true;
    required.forEach(id => {
      const field = document.getElementById(id);
      const wrapper = field.closest('.field');
      if (!field.value.trim()){ valid = false; wrapper.classList.add('invalid'); }
      else wrapper.classList.remove('invalid');
    });
    if (!valid){ formError.hidden = false; return; }
    formError.hidden = true;

    const data = {
      name: document.getElementById('fname').value,
      company: document.getElementById('fcompany').value,
      mobile: document.getElementById('fmobile').value,
      whatsapp: document.getElementById('fwhatsapp').value,
      email: document.getElementById('femail').value,
      city: document.getElementById('fcity').value,
      product: document.getElementById('fproduct').value,
      qty: document.getElementById('fqty').value,
      requirement: document.getElementById('frequirement').value,
      message: document.getElementById('fmessage').value
    };
    const msg = `Hello,\n\nI am interested in your product.\n\nName: ${data.name}\nCompany: ${data.company}\nPhone: ${data.mobile}\nCity: ${data.city}\nProduct: ${data.product}\nQuantity: ${data.qty}\nRequirement: ${data.requirement}\n${data.message}\n\nPlease contact me.`;
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank');
    form.reset();
  });

})();
