const WHATSAPP_NUMBER = '919487976770';

const state = {
  fabrics: [],
  stitching: [],
  gallery: [],
  activeFabricCategory: 'all',
  activeGalleryCategory: 'all',
  searchQuery: '',
  estimatedTotal: 0,
};

function buildWhatsAppLink(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Request failed (${res.status}) for ${url}`);
  }
  return res.json();
}

function renderFabrics() {
  const grid = document.getElementById('fabricsGrid');
  const q = state.searchQuery.trim().toLowerCase();
  const filtered = state.fabrics.filter((item) => {
    const matchCat =
      state.activeFabricCategory === 'all' ||
      item.category.toLowerCase() === state.activeFabricCategory.toLowerCase();
    const matchQ =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.material.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.category_label.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  if (!filtered.length) {
    grid.innerHTML = `<div class="loading-state">No fabrics matched your filter. Try clearing the search or choosing another category.</div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const waMsg = `Hello B.M Textiles! I am interested in "${item.name}" (${item.material}) and ${item.stitching_suggested}. Please share availability.`;
      const cutLabel = item.category === 'combos' ? 'Presentation Box Set' : `Cut: ${item.standard_cut_meters}m+`;
      return `
        <article class="fabric-card">
          <div class="fabric-img-wrap">
            <img src="${item.image}" alt="${item.name}" loading="lazy" />
            <span class="fabric-badge">${item.badge}</span>
            <span class="fabric-cat-pill">${item.category_label}</span>
          </div>
          <div class="fabric-body">
            <h3 class="fabric-title">${item.name}</h3>
            <div class="fabric-material">${item.material} • ${item.width}</div>
            <p class="fabric-desc">${item.description}</p>
            <div class="color-chips">
              ${item.colors.map((c) => `<span class="color-chip">${c}</span>`).join('')}
            </div>
            <div class="fabric-footer">
              <div class="fabric-price">
                <strong>Showroom Stock</strong>
                <span>${cutLabel}</span>
              </div>
              <div class="fabric-actions">
                <button type="button" class="btn-mini btn-mini-book" data-select-fabric="${item.name}" data-suggested-service="${item.stitching_suggested}">
                  Select
                </button>
                <a class="btn-mini btn-mini-wa" href="${buildWhatsAppLink(waMsg)}" target="_blank" rel="noopener noreferrer" title="Enquire on WhatsApp 9487976770">
                  <svg class="icon-wa"><use href="#icon-whatsapp" /></svg>
                  Ask
                </a>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-select-fabric]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fabricName = btn.getAttribute('data-select-fabric');
      const suggested = btn.getAttribute('data-suggested-service');
      document.getElementById('fabricChoice').value = fabricName;
      const serviceSelect = document.getElementById('serviceType');
      for (const opt of serviceSelect.options) {
        if (suggested && opt.value.toLowerCase().includes(suggested.split(' ')[0].toLowerCase())) {
          serviceSelect.value = opt.value;
          break;
        }
      }
      document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderStitching() {
  const grid = document.getElementById('stitchingGrid');
  if (!state.stitching.length) {
    grid.innerHTML = `<div class="loading-state">No tailoring services found.</div>`;
    return;
  }

  grid.innerHTML = state.stitching
    .map((svc) => {
      const waMsg = `Hello B.M Textiles! I want to book "${svc.title}" (${svc.turnaround}). Please share measurement slot details.`;
      return `
        <article class="stitch-card">
          <div class="stitch-top">
            <div class="stitch-thumb">
              <img src="${svc.image}" alt="${svc.title}" loading="lazy" />
            </div>
            <div>
              <span class="stitch-tag">${svc.tag}</span>
              <h3 class="stitch-title">${svc.title}</h3>
              <div class="stitch-meta">Turnaround: ${svc.turnaround} • Cloth: ${svc.fabric_needed}</div>
            </div>
          </div>
          <div class="stitch-body">
            <p>${svc.description}</p>
            <ul class="stitch-options">
              ${svc.options.map((o) => `<li>${o}</li>`).join('')}
            </ul>
            <div class="stitch-footer">
              <div class="stitch-price">
                <span>In-House Tailoring</span>
                <strong>${svc.turnaround}</strong>
              </div>
              <div class="fabric-actions">
                <button type="button" class="btn-mini btn-mini-book" data-book-service="${svc.title}">
                  Book Work
                </button>
                <a class="btn-mini btn-mini-wa" href="${buildWhatsAppLink(waMsg)}" target="_blank" rel="noopener noreferrer">
                  <svg class="icon-wa"><use href="#icon-whatsapp" /></svg>
                  WhatsApp
                </a>
              </div>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-book-service]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const title = btn.getAttribute('data-book-service');
      const select = document.getElementById('serviceType');
      const lower = title.toLowerCase();
      if (lower.includes('complete pair')) select.value = 'Shirt + Pant Complete Set';
      else if (lower.includes('shirt')) select.value = 'Custom Shirt Stitching';
      else if (lower.includes('pant')) select.value = 'Custom Pant Stitching';
      else if (lower.includes('blazer')) select.value = 'Blazer & Suit Stitching';
      else if (lower.includes('kurta')) select.value = 'Kurta & Ethnic Stitching';
      else select.value = 'Express Alterations';

      document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function renderGallery() {
  const grid = document.getElementById('galleryGrid');
  const filtered = state.gallery.filter(
    (g) => state.activeGalleryCategory === 'all' || g.category === state.activeGalleryCategory
  );

  grid.innerHTML = filtered
    .map(
      (g) => `
      <div class="gallery-card" data-img="${g.image}" data-title="${g.title}" data-caption="${g.caption}">
        <img src="${g.image}" alt="${g.title}" loading="lazy" />
        <div class="gallery-overlay">
          <span>${g.category}</span>
          <h4>${g.title}</h4>
          <p>${g.caption}</p>
        </div>
      </div>
    `
    )
    .join('');

  grid.querySelectorAll('.gallery-card').forEach((card) => {
    card.addEventListener('click', () => {
      document.getElementById('lightboxImg').src = card.getAttribute('data-img');
      document.getElementById('lightboxTitle').textContent = card.getAttribute('data-title');
      document.getElementById('lightboxDesc').textContent = card.getAttribute('data-caption');
      document.getElementById('lightbox').classList.remove('hidden');
    });
  });
}

function updateEstimator() {
  const includeShirt = document.getElementById('estIncludeShirt').checked;
  const includePant = document.getElementById('estIncludePant').checked;
  const includeBlazer = document.getElementById('estIncludeBlazer').checked;

  document.getElementById('estShirtFields').style.opacity = includeShirt ? '1' : '0.45';
  document.getElementById('estPantFields').style.opacity = includePant ? '1' : '0.45';

  const rows = [];
  const waParts = [];

  if (includeShirt) {
    const shirtFabric = document.getElementById('estShirtTier').value;
    const shirtStyle = document.getElementById('estShirtStyle').value;
    rows.push({ label: 'Shirt Fabric', value: shirtFabric });
    rows.push({ label: 'Shirt Stitching', value: shirtStyle });
    waParts.push(`Shirt: ${shirtFabric} — ${shirtStyle}`);
  }

  if (includePant) {
    const pantFabric = document.getElementById('estPantTier').value;
    const pantStyle = document.getElementById('estPantStyle').value;
    rows.push({ label: 'Pant Fabric', value: pantFabric });
    rows.push({ label: 'Pant Stitching', value: pantStyle });
    waParts.push(`Pant: ${pantFabric} — ${pantStyle}`);
  }

  if (includeBlazer) {
    rows.push({ label: 'Blazer / Coat', value: 'Custom Tailoring Included' });
    waParts.push('Blazer / Coat Stitching');
  }

  if (!rows.length) {
    rows.push({ label: 'Selection', value: 'Choose Shirt, Pant or Blazer' });
  }

  state.estimatedTotal = 0;

  document.getElementById('summaryRows').innerHTML = rows
    .map(
      (r) => `
      <div class="summary-row">
        <span>${r.label}</span>
        <strong>${r.value}</strong>
      </div>
    `
    )
    .join('');

  document.getElementById('summaryTotal').textContent =
    includeShirt && includePant ? 'Shirt + Pant Set' : rows.length ? 'Custom Fit' : 'Select Items';

  const waMessage = `Hello B.M Textiles! I prepared a custom outfit & stitching selection on your website:\n- ${waParts.join('\n- ')}\nPlease share fabric options and measurement timings.`;
  document.getElementById('estimateWaBtn').href = buildWhatsAppLink(waMessage);
}

function applyEstimateToBooking() {
  const includeShirt = document.getElementById('estIncludeShirt').checked;
  const includePant = document.getElementById('estIncludePant').checked;
  const includeBlazer = document.getElementById('estIncludeBlazer').checked;

  const serviceSelect = document.getElementById('serviceType');
  if (includeBlazer) serviceSelect.value = 'Blazer & Suit Stitching';
  else if (includeShirt && includePant) serviceSelect.value = 'Shirt + Pant Complete Set';
  else if (includeShirt) serviceSelect.value = 'Custom Shirt Stitching';
  else if (includePant) serviceSelect.value = 'Custom Pant Stitching';

  const parts = [];
  const styleParts = [];
  if (includeShirt) {
    const shirtOpt = document.getElementById('estShirtTier').selectedOptions[0].text;
    parts.push(`Shirt: ${shirtOpt}`);
    styleParts.push(document.getElementById('estShirtStyle').value);
  }
  if (includePant) {
    const pantOpt = document.getElementById('estPantTier').selectedOptions[0].text;
    parts.push(`Pant: ${pantOpt}`);
    styleParts.push(document.getElementById('estPantStyle').value);
  }

  document.getElementById('fabricChoice').value = parts.join(' | ');
  document.getElementById('styleDetails').value = styleParts.join(' | ');
  document.getElementById('estimatedTotalInput').value = String(state.estimatedTotal);
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}

function setupEventListeners() {
  // Mobile smart map trigger: open Apple Maps on iOS, Google Maps elsewhere
  const smartMap = document.getElementById('smartMapTrigger');
  if (smartMap) {
    const isAppleDevice = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isAppleDevice) {
      smartMap.href =
        'https://maps.apple.com/?q=B.M+Textiles,+No.+69,+Chinna+Subrayapillai+Street,+Puducherry+605001';
    }
  }

  // Mobile menu
  const mobileToggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');
  mobileToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // Fabric tabs & search
  document.querySelectorAll('#fabricTabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#fabricTabs .tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeFabricCategory = btn.getAttribute('data-category');
      renderFabrics();
    });
  });

  document.getElementById('fabricSearch').addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderFabrics();
  });

  // Gallery tabs
  document.querySelectorAll('#galleryTabs .tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#galleryTabs .tab-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      state.activeGalleryCategory = btn.getAttribute('data-gallery');
      renderGallery();
    });
  });

  // Estimator inputs
  ['estIncludeShirt', 'estShirtTier', 'estShirtStyle', 'estIncludePant', 'estPantTier', 'estPantStyle', 'estIncludeBlazer'].forEach(
    (id) => {
      document.getElementById(id).addEventListener('change', updateEstimator);
    }
  );
  document.getElementById('applyEstimateBtn').addEventListener('click', applyEstimateToBooking);

  // Lightbox close
  const lightbox = document.getElementById('lightbox');
  document.getElementById('lightboxClose').addEventListener('click', () => lightbox.classList.add('hidden'));
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) lightbox.classList.add('hidden');
  });

  // Booking form submission -> FastAPI /api/inquiries
  const form = document.getElementById('bookingForm');
  const statusEl = document.getElementById('formStatus');
  const confBox = document.getElementById('bookingConfirmation');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusEl.textContent = '';

    const payload = {
      customer_name: document.getElementById('customerName').value.trim(),
      customer_phone: document.getElementById('customerPhone').value.trim(),
      service_type: document.getElementById('serviceType').value,
      fit_preference: document.getElementById('fitPreference').value,
      fabric_choice: document.getElementById('fabricChoice').value.trim(),
      preferred_date: document.getElementById('preferredDate').value,
      style_details: document.getElementById('styleDetails').value.trim(),
      notes: document.getElementById('notes').value.trim(),
      estimated_total: Number(document.getElementById('estimatedTotalInput').value || 0),
    };

    if (payload.customer_name.length < 2) {
      statusEl.textContent = 'Please enter your full name.';
      return;
    }
    if (payload.customer_phone.replace(/\D/g, '').length < 10) {
      statusEl.textContent = 'Please enter a valid 10-digit phone or WhatsApp number.';
      return;
    }

    const submitBtn = document.getElementById('submitBookingBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving Enquiry...';

    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Could not save enquiry');
      }

      document.getElementById('confRef').textContent = data.booking_ref;
      document.getElementById('confMsg').textContent = data.message;
      document.getElementById('confWaBtn').href = data.whatsapp_url;
      form.classList.add('hidden');
      confBox.classList.remove('hidden');
    } catch (err) {
      statusEl.textContent = `Error: ${err.message}`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Stitching Enquiry';
    }
  });

  document.getElementById('newEnquiryBtn').addEventListener('click', () => {
    form.reset();
    document.getElementById('estimatedTotalInput').value = '0';
    confBox.classList.add('hidden');
    form.classList.remove('hidden');
  });
}

function launchNewYearCelebration() {
  const toast = document.getElementById('nyGreetingToast');
  const closeBtn = document.getElementById('nyToastClose');
  const canvas = document.getElementById('nyFireworksCanvas');

  const dismissToast = () => {
    if (toast) toast.classList.add('ny-hide');
    if (canvas) canvas.classList.add('fade-out');
  };

  if (closeBtn) {
    closeBtn.addEventListener('click', dismissToast);
  }

  const autoDismissTimer = window.setTimeout(dismissToast, 6000);

  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const colors = ['#dfbe6f', '#ff5e5b', '#25d366', '#ffd166', '#4cc9f0', '#ffffff', '#ff9f1c'];
  const particles = [];
  const rockets = [];

  function spawnCrackerBurst(x, y) {
    const baseColor = colors[Math.floor(Math.random() * colors.length)];
    const accentColor = colors[Math.floor(Math.random() * colors.length)];
    const count = 42;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
      const speed = 1.8 + Math.random() * 4.2;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.014,
        size: 1.8 + Math.random() * 2.2,
        color: i % 2 === 0 ? baseColor : accentColor,
      });
    }
  }

  function launchRocket() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    rockets.push({
      x: w * (0.15 + Math.random() * 0.7),
      y: h * 0.92,
      vx: (Math.random() - 0.5) * 2.2,
      vy: -(7.5 + Math.random() * 3.5),
      targetY: h * (0.15 + Math.random() * 0.32),
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }

  // Immediate opening cracker bursts + staggered launches
  spawnCrackerBurst(window.innerWidth * 0.28, window.innerHeight * 0.26);
  spawnCrackerBurst(window.innerWidth * 0.72, window.innerHeight * 0.24);
  const launchIntervals = [250, 650, 1150, 1750, 2400, 3100, 3800];
  launchIntervals.forEach((delay) => window.setTimeout(launchRocket, delay));

  const startTime = performance.now();
  let animId = 0;

  function frame(now) {
    const elapsed = now - startTime;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.12;

      ctx.beginPath();
      ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = r.color;
      ctx.fill();

      if (r.y <= r.targetY || r.vy >= -0.5) {
        spawnCrackerBurst(r.x, r.y);
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.06;
      p.vx *= 0.985;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = p.alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    if (elapsed < 6500 || particles.length > 0 || rockets.length > 0) {
      animId = window.requestAnimationFrame(frame);
    } else {
      window.removeEventListener('resize', resize);
      window.clearTimeout(autoDismissTimer);
      canvas.remove();
    }
  }

  animId = window.requestAnimationFrame(frame);

  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      window.clearTimeout(autoDismissTimer);
      window.setTimeout(() => {
        window.cancelAnimationFrame(animId);
        window.removeEventListener('resize', resize);
        canvas.remove();
      }, 600);
    });
  }
}

async function initApp() {
  document.getElementById('yearNow').textContent = String(new Date().getFullYear());
  setupEventListeners();
  updateEstimator();
  launchNewYearCelebration();

  try {
    const [fabricsData, stitchingData, galleryData] = await Promise.all([
      fetchJSON('/api/fabrics'),
      fetchJSON('/api/stitching-services'),
      fetchJSON('/api/gallery'),
    ]);

    state.fabrics = fabricsData.items || [];
    state.stitching = stitchingData.items || [];
    state.gallery = galleryData.items || [];

    renderFabrics();
    renderStitching();
    renderGallery();
  } catch (err) {
    console.error(err);
    document.getElementById('fabricsGrid').innerHTML =
      `<div class="loading-state">Unable to load fabrics from FastAPI backend. Please ensure FastAPI is running on port 8010.</div>`;
    document.getElementById('stitchingGrid').innerHTML =
      `<div class="loading-state">Unable to load stitching services from FastAPI backend.</div>`;
  }
}

document.addEventListener('DOMContentLoaded', initApp);
