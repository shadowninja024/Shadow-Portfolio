(() => {
  const store = window.PortfolioStore;
  let state = store ? store.loadLocalState() : {
    config: (window.DEFAULT_PORTFOLIO && window.DEFAULT_PORTFOLIO.config) || {},
    stack: (window.DEFAULT_PORTFOLIO && window.DEFAULT_PORTFOLIO.stack) || [],
    projects: (window.DEFAULT_PORTFOLIO && window.DEFAULT_PORTFOLIO.projects) || []
  };

  let activeCategory = "All";
  let searchQuery = "";

  const filterBar = document.getElementById("filter-bar");
  const grid = document.getElementById("projects-grid");
  const emptyState = document.getElementById("empty-state");
  const searchInput = document.getElementById("search-input");
  const resetBtn = document.getElementById("reset-filters-btn");
  const stackGrid = document.getElementById("stack-grid");

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function applyTextsAndLinks() {
    const cfg = state.config || {};
    const count = (state.projects || []).length;

    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val !== undefined && val !== null) el.textContent = val;
    };

    const setHref = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.href = val;
    };

    setText("site-brand", cfg.brandName || "SHADOW");
    setText("site-tag", cfg.brandTag || "HUB");
    setText("hero-badge", cfg.heroBadge || "FREE & OPEN SOURCE // COMMUNITY HUB");

    const heroTitle = document.getElementById("hero-title");
    if (heroTitle) {
      const l1 = escapeHtml(cfg.heroTitleLine1 || "Building");
      const hi = escapeHtml(cfg.heroHighlight || "Futuristic");
      const l2 = escapeHtml(cfg.heroTitleLine2 || "Tools For Everyone.");
      heroTitle.innerHTML = `${l1} <span class="crimson-glow">${hi}</span> ${l2}`;
    }

    setText("hero-subtitle", cfg.heroSubtitle || "");
    setText("hero-primary-cta", cfg.primaryCtaText || "Explore Projects");

    const secCta = document.getElementById("hero-secondary-cta");
    if (secCta) {
      secCta.textContent = cfg.secondaryCtaText || "View Source on GitHub";
      if (cfg.githubUrl) secCta.href = cfg.githubUrl;
    }

    setHref("nav-github", cfg.githubUrl);

    setText("stat-1-value", cfg.stat1Value ? cfg.stat1Value : String(count));
    setText("stat-1-label", cfg.stat1Label || "Live Apps");
    setText("stat-2-value", cfg.stat2Value || "100%");
    setText("stat-2-label", cfg.stat2Label || "Free Access");
    setText("stat-3-value", cfg.stat3Value || "GitHub");
    setText("stat-3-label", cfg.stat3Label || "Open Hosted");

    setText("stack-eyebrow", cfg.stackEyebrow || "// ARCHITECTURE");
    const stackTitle = document.getElementById("stack-title");
    if (stackTitle) {
      stackTitle.innerHTML = `${escapeHtml(cfg.stackTitlePrefix || "Powered By")} <span class="crimson-text">${escapeHtml(cfg.stackTitleHighlight || "Zero-Cost")}</span> ${escapeHtml(cfg.stackTitleSuffix || "Tech")}`;
    }

    setText("about-eyebrow", cfg.aboutEyebrow || "// ABOUT");
    const aboutTitle = document.getElementById("about-title");
    if (aboutTitle) {
      aboutTitle.innerHTML = `${escapeHtml(cfg.aboutTitlePrefix || "Built for the")} <span class="crimson-text">${escapeHtml(cfg.aboutTitleHighlight || "Community")}</span>`;
    }
    setText("about-text", cfg.aboutText || "");

    const aboutCta = document.getElementById("about-cta");
    if (aboutCta) {
      aboutCta.textContent = cfg.aboutCtaText || "Follow on GitHub";
      if (cfg.githubUrl) aboutCta.href = cfg.githubUrl;
    }

    const yr = document.getElementById("current-year");
    if (yr) yr.textContent = new Date().getFullYear();
    setText("footer-text", cfg.footerText || "SHADOW. Hosted free on GitHub Pages.");
  }

  function renderStack() {
    if (!stackGrid) return;
    const items = Array.isArray(state.stack) ? state.stack : [];
    stackGrid.innerHTML = "";
    items.forEach((item) => {
      const card = document.createElement("div");
      card.className = "stack-card";
      card.innerHTML = `
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
      `;
      stackGrid.appendChild(card);
    });
  }

  function renderFilters() {
    const projects = Array.isArray(state.projects) ? state.projects : [];
    const categories = ["All", ...new Set(projects.map((p) => p.category).filter(Boolean))];
    if (!categories.includes(activeCategory)) activeCategory = "All";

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
    const projects = Array.isArray(state.projects) ? state.projects : [];
    const q = searchQuery.trim().toLowerCase();
    const filtered = projects.filter((p) => {
      const matchesCat = activeCategory === "All" || p.category === activeCategory;
      const matchesSearch =
        !q ||
        (p.title || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.category || "").toLowerCase().includes(q) ||
        (p.tech || []).some((t) => String(t).toLowerCase().includes(q));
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

  function renderAll() {
    applyTextsAndLinks();
    renderFilters();
    renderProjects();
    renderStack();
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

  // Live Preview Modal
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

  renderAll();

  // Listen for live updates from Admin tab/window
  if (store) {
    store.onExternalUpdate((updated) => {
      state = updated;
      renderAll();
    });

    // If remote backend URL is configured, fetch latest global data
    store.fetchRemoteState(state).then((remote) => {
      if (remote) {
        state = store.saveLocalState(remote, false);
        renderAll();
      }
    }).catch(() => {});
  }

  // Background Perspective Grid + Floating Crimson Particles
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
