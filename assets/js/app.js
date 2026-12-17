(() => {
  const config = window.SITE_CONFIG || {};
  const projects = Array.isArray(window.PROJECTS) ? window.PROJECTS : [];

  const brandEl = document.getElementById("site-brand");
  const footerBrandEl = document.getElementById("footer-brand");
  const subtitleEl = document.getElementById("hero-subtitle");
  const yearEl = document.getElementById("current-year");
  const statProjectsEl = document.getElementById("stat-projects");

  if (brandEl && config.brandName) brandEl.textContent = config.brandName;
  if (footerBrandEl && config.brandName) footerBrandEl.textContent = config.brandName;
  if (subtitleEl && config.heroSubtitle) subtitleEl.textContent = config.heroSubtitle;
  if (yearEl) yearEl.textContent = new Date().getFullYear();
  if (statProjectsEl) statProjectsEl.textContent = projects.length;

  ["nav-github", "hero-github", "about-github"].forEach((id) => {
    const el = document.getElementById(id);
    if (el && config.githubUrl) el.href = config.githubUrl;
  });

  let activeCategory = "All";
  let searchQuery = "";

  const filterBar = document.getElementById("filter-bar");
  const grid = document.getElementById("projects-grid");
  const emptyState = document.getElementById("empty-state");
  const searchInput = document.getElementById("search-input");
  const resetBtn = document.getElementById("reset-filters-btn");

  const categories = ["All", ...new Set(projects.map((p) => p.category))];

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderFilters() {
    filterBar.innerHTML = "";
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-chip" + (cat === activeCategory ? " active" : "");
      btn.textContent = cat;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", cat === activeCategory ? "true" : "false");
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderFilters();
        renderProjects();
      });
      filterBar.appendChild(btn);
    });
  }

  function renderProjects() {
    const q = searchQuery.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tech || []).some((t) => t.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });

    grid.innerHTML = "";
    if (filtered.length === 0) {
      emptyState.classList.remove("hidden");
      return;
    }
    emptyState.classList.add("hidden");

    filtered.forEach((project) => {
      const card = document.createElement("article");
      card.className = "project-card";
      const techHtml = (project.tech || []).map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`).join("");

      card.innerHTML = `
        <div class="card-top">
          <span class="card-category">${escapeHtml(project.category)}</span>
          <span class="card-status">● ${escapeHtml(project.status || "LIVE")}</span>
        </div>
        <h3 class="project-title">${escapeHtml(project.title)}</h3>
        <p class="project-desc">${escapeHtml(project.description)}</p>
        <div class="tech-list">${techHtml}</div>
        <div class="card-actions">
          <button type="button" class="card-btn primary" data-preview="${escapeHtml(project.id)}">Preview</button>
          <a href="${escapeHtml(project.repoUrl)}" target="_blank" rel="noopener noreferrer" class="card-btn">Code ↗</a>
        </div>
      `;
      card.querySelector("[data-preview]").addEventListener("click", () => openModal(project));
      grid.appendChild(card);
    });
  }

  searchInput.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderProjects();
  });

  resetBtn.addEventListener("click", () => {
    activeCategory = "All";
    searchQuery = "";
    searchInput.value = "";
    renderFilters();
    renderProjects();
  });

  const modal = document.getElementById("preview-modal");
  const modalClose = document.getElementById("modal-close");
  const modalUrl = document.getElementById("modal-url");
  const modalExternal = document.getElementById("modal-external");
  const iframe = document.getElementById("preview-iframe");
  const fallback = document.getElementById("iframe-fallback");
  const fallbackTitle = document.getElementById("modal-title");
  const fallbackDesc = document.getElementById("fallback-desc");
  const fallbackLive = document.getElementById("fallback-live");
  const fallbackRepo = document.getElementById("fallback-repo");

  function openModal(project) {
    modalUrl.textContent = project.liveUrl;
    modalExternal.href = project.liveUrl;
    fallbackTitle.textContent = project.title;
    fallbackDesc.textContent = project.description;
    fallbackLive.href = project.liveUrl;
    fallbackRepo.href = project.repoUrl;

    if (project.canEmbed) {
      iframe.src = project.liveUrl;
      iframe.classList.remove("hidden");
      fallback.classList.add("hidden");
    } else {
      iframe.src = "about:blank";
      iframe.classList.add("hidden");
      fallback.classList.remove("hidden");
    }
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    modal.classList.add("hidden");
    iframe.src = "about:blank";
    document.body.style.overflow = "";
  }

  modalClose.addEventListener("click", closeModal);
  modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.classList.contains("hidden")) closeModal(); });

  renderFilters();
  renderProjects();

  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  let w = 0, h = 0, offset = 0;
  const particles = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
  }

  function initParticles() {
    particles.length = 0;
    const count = Math.min(55, Math.floor((window.innerWidth * window.innerHeight) / 22000));
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.8 + 0.6,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -Math.random() * 0.35 - 0.08,
        alpha: Math.random() * 0.5 + 0.18
      });
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const horizon = h * 0.52;
    ctx.save();
    ctx.strokeStyle = "rgba(255, 23, 68, 0.14)";
    ctx.lineWidth = 1;
    for (let i = -18; i <= 18; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 36, horizon);
      ctx.lineTo(w * 0.5 + i * 165, h);
      ctx.stroke();
    }
    offset = (offset + 0.45) % 40;
    for (let i = 0; i < 16; i++) {
      const t = (i * 40 + offset) / 640;
      const y = horizon + Math.pow(t, 1.85) * (h - horizon);
      if (y > h) continue;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 50, 92, ${p.alpha})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  resize();
  initParticles();
  draw();
  window.addEventListener("resize", () => { resize(); initParticles(); });
})();
