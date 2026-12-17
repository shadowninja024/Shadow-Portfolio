(() => {
  const store = window.PortfolioStore;
  let state = store.loadLocalState();

  const els = {
    brandName: document.getElementById("brand-name"),
    brandTag: document.getElementById("brand-tag"),
    navGithub: document.getElementById("nav-github"),
    heroBadge: document.getElementById("hero-badge"),
    heroTitle: document.getElementById("hero-title"),
    heroSubtitle: document.getElementById("hero-subtitle"),
    primaryCta: document.getElementById("primary-cta"),
    secondaryCta: document.getElementById("secondary-cta"),
    stat1Val: document.getElementById("stat-1-val"),
    stat1Lbl: document.getElementById("stat-1-lbl"),
    stat2Val: document.getElementById("stat-2-val"),
    stat2Lbl: document.getElementById("stat-2-lbl"),
    stat3Val: document.getElementById("stat-3-val"),
    stat3Lbl: document.getElementById("stat-3-lbl"),
    stackEyebrow: document.getElementById("stack-eyebrow"),
    stackTitle: document.getElementById("stack-title"),
    stackGrid: document.getElementById("stack-grid"),
    aboutEyebrow: document.getElementById("about-eyebrow"),
    aboutTitle: document.getElementById("about-title"),
    aboutText: document.getElementById("about-text"),
    aboutCta: document.getElementById("about-cta"),
    footerText: document.getElementById("footer-text"),
    projectsGrid: document.getElementById("projects-grid"),
    filterBar: document.getElementById("filter-bar"),
    searchInput: document.getElementById("search-input"),
    emptyState: document.getElementById("empty-state"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    modal: document.getElementById("preview-modal"),
    modalBackdrop: document.getElementById("modal-backdrop"),
    modalClose: document.getElementById("modal-close"),
    modalTitle: document.getElementById("modal-title"),
    modalCategory: document.getElementById("modal-category"),
    modalDesc: document.getElementById("modal-desc"),
    modalTech: document.getElementById("modal-tech"),
    modalFrame: document.getElementById("modal-frame"),
    modalFallback: document.getElementById("modal-fallback"),
    modalOpenExternal: document.getElementById("modal-open-external"),
    modalRepoLink: document.getElementById("modal-repo-link")
  };

  let activeCategory = "All";
  let searchQuery = "";

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderConfig() {
    const cfg = state.config || {};
    const projects = state.projects || [];

    if (els.brandName) els.brandName.textContent = cfg.brandName || "SHADOW";
    if (els.brandTag) els.brandTag.textContent = cfg.brandTag || "HUB";
    if (els.navGithub && cfg.githubUrl) els.navGithub.href = cfg.githubUrl;
    if (els.secondaryCta && cfg.githubUrl) els.secondaryCta.href = cfg.githubUrl;
    if (els.aboutCta && cfg.githubUrl) els.aboutCta.href = cfg.githubUrl;

    if (els.heroBadge) els.heroBadge.textContent = cfg.heroBadge || "FREE & OPEN SOURCE // COMMUNITY HUB";
    if (els.heroTitle) {
      const l1 = escapeHtml(cfg.heroTitleLine1 || "Building");
      const hi = escapeHtml(cfg.heroHighlight || "Futuristic");
      const l2 = escapeHtml(cfg.heroTitleLine2 || "Tools For Everyone.");
      els.heroTitle.innerHTML = `${l1} <span class="crimson-text">${hi}</span> ${l2}`;
    }
    if (els.heroSubtitle) els.heroSubtitle.textContent = cfg.heroSubtitle || "";
    if (els.primaryCta && cfg.primaryCtaText) els.primaryCta.textContent = cfg.primaryCtaText;
    if (els.secondaryCta && cfg.secondaryCtaText) {
      els.secondaryCta.innerHTML = `${escapeHtml(cfg.secondaryCtaText)} <span aria-hidden="true">↗</span>`;
    }

    if (els.stat1Val) {
      els.stat1Val.textContent = cfg.stat1Value ? cfg.stat1Value : String(projects.length);
    }
    if (els.stat1Lbl) els.stat1Lbl.textContent = cfg.stat1Label || "Live Apps";
    if (els.stat2Val) els.stat2Val.textContent = cfg.stat2Value || "100%";
    if (els.stat2Lbl) els.stat2Lbl.textContent = cfg.stat2Label || "Free Access";
    if (els.stat3Val) els.stat3Val.textContent = cfg.stat3Value || "GitHub";
    if (els.stat3Lbl) els.stat3Lbl.textContent = cfg.stat3Label || "Open Hosted";

    if (els.stackEyebrow) els.stackEyebrow.textContent = cfg.stackEyebrow || "// ARCHITECTURE";
    if (els.stackTitle) {
      els.stackTitle.innerHTML = `${escapeHtml(cfg.stackTitlePrefix || "Powered By")} <span class="crimson-text">${escapeHtml(cfg.stackTitleHighlight || "Zero-Cost")}</span> ${escapeHtml(cfg.stackTitleSuffix || "Tech")}`;
    }

    if (els.aboutEyebrow) els.aboutEyebrow.textContent = cfg.aboutEyebrow || "// ABOUT";
    if (els.aboutTitle) {
      els.aboutTitle.innerHTML = `${escapeHtml(cfg.aboutTitlePrefix || "Built for the")} <span class="crimson-text">${escapeHtml(cfg.aboutTitleHighlight || "Community")}</span>`;
    }
    if (els.aboutText) els.aboutText.textContent = cfg.aboutText || "";
    if (els.aboutCta && cfg.aboutCtaText) {
      els.aboutCta.innerHTML = `${escapeHtml(cfg.aboutCtaText)} <span aria-hidden="true">↗</span>`;
    }
    if (els.footerText) els.footerText.textContent = cfg.footerText || "SHADOW. Hosted free on GitHub Pages.";
  }

  function renderStack() {
    if (!els.stackGrid) return;
    const stack = state.stack || [];
    els.stackGrid.innerHTML = "";
    stack.forEach((item) => {
      const card = document.createElement("div");
      card.className = "stack-card";
      card.innerHTML = `
        <h3>${escapeHtml(item.title)}</h3>
        <p>${escapeHtml(item.description)}</p>
      `;
      els.stackGrid.appendChild(card);
    });
  }

  function renderFilters() {
    if (!els.filterBar) return;
    const projects = state.projects || [];
    const cats = ["All", ...Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))];
    if (!cats.includes(activeCategory)) activeCategory = "All";

    els.filterBar.innerHTML = "";
    cats.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-btn${cat === activeCategory ? " active" : ""}`;
      btn.textContent = cat;
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderFilters();
        renderProjects();
      });
      els.filterBar.appendChild(btn);
    });
  }

  function openModal(project) {
    if (!els.modal) return;
    els.modalTitle.textContent = project.title || "Project Preview";
    els.modalCategory.textContent = project.category || "App";
    els.modalDesc.textContent = project.description || "";
    els.modalTech.innerHTML = (project.tech || [])
      .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
      .join("");
    els.modalOpenExternal.href = project.liveUrl || "#";
    els.modalRepoLink.href = project.repoUrl || "#";

    if (project.canEmbed && project.liveUrl) {
      els.modalFrame.src = project.liveUrl;
      els.modalFrame.classList.remove("hidden");
      els.modalFallback.classList.add("hidden");
    } else {
      els.modalFrame.src = "about:blank";
      els.modalFrame.classList.add("hidden");
      els.modalFallback.classList.remove("hidden");
    }

    els.modal.classList.remove("hidden");
    els.modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal() {
    if (!els.modal) return;
    els.modal.classList.add("hidden");
    els.modal.setAttribute("aria-hidden", "true");
    if (els.modalFrame) els.modalFrame.src = "about:blank";
    document.body.style.overflow = "";
  }

  function renderProjects() {
    if (!els.projectsGrid) return;
    const q = searchQuery.trim().toLowerCase();
    const list = (state.projects || []).filter((p) => {
      const catOk = activeCategory === "All" || p.category === activeCategory;
      const text = `${p.title || ""} ${p.description || ""} ${p.category || ""} ${(p.tech || []).join(" ")}`.toLowerCase();
      const searchOk = !q || text.includes(q);
      return catOk && searchOk;
    });

    els.projectsGrid.innerHTML = "";
    if (list.length === 0) {
      if (els.emptyState) els.emptyState.classList.remove("hidden");
      return;
    }
    if (els.emptyState) els.emptyState.classList.add("hidden");

    list.forEach((p) => {
      const card = document.createElement("article");
      card.className = "project-card";
      const tagsHtml = (p.tech || [])
        .map((t) => `<span class="tech-tag">${escapeHtml(t)}</span>`)
        .join("");

      card.innerHTML = `
        <div class="card-top">
          <span class="card-category">${escapeHtml(p.category || "Web App")}</span>
          <span class="card-status">● ${escapeHtml(p.status || "LIVE")}</span>
        </div>
        <h3 class="card-title">${escapeHtml(p.title || "")}</h3>
        <p class="card-desc">${escapeHtml(p.description || "")}</p>
        <div class="card-tech">${tagsHtml}</div>
        <div class="card-actions">
          <button type="button" class="btn btn-primary btn-sm preview-trigger">Preview App</button>
          <a href="${escapeHtml(p.liveUrl || "#")}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Open ↗</a>
          <a href="${escapeHtml(p.repoUrl || "#")}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm">Code</a>
        </div>
      `;

      card.querySelector(".preview-trigger")?.addEventListener("click", () => openModal(p));
      els.projectsGrid.appendChild(card);
    });
  }

  function renderAll() {
    renderConfig();
    renderStack();
    renderFilters();
    renderProjects();
  }

  if (els.searchInput) {
    els.searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value || "";
      renderProjects();
    });
  }

  if (els.resetFiltersBtn) {
    els.resetFiltersBtn.addEventListener("click", () => {
      activeCategory = "All";
      searchQuery = "";
      if (els.searchInput) els.searchInput.value = "";
      renderFilters();
      renderProjects();
    });
  }

  els.modalClose?.addEventListener("click", closeModal);
  els.modalBackdrop?.addEventListener("click", closeModal);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  renderAll();

  const apiUrl = (state.config && state.config.backendApiUrl) || store.DEFAULT_API_URL;
  if (apiUrl && typeof store.fetchRemoteState === "function") {
    store.fetchRemoteState(apiUrl)
      .then((remote) => {
        if (remote) {
          state = store.saveLocalState(remote, false);
          renderAll();
        }
      })
      .catch(() => {});
  }
})();
