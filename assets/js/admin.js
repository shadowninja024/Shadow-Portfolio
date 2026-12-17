(() => {
  const store = window.PortfolioStore;
  const SESSION_KEY = "SHADOW_ADMIN_AUTH_V2";
  const TOKEN_KEY = "SHADOW_ADMIN_REMOTE_TOKEN_V2";

  const authGate = document.getElementById("auth-gate");
  const dashboard = document.getElementById("admin-dashboard");
  const authForm = document.getElementById("auth-form");
  const pinInput = document.getElementById("pin-input");
  const authError = document.getElementById("auth-error");
  const lockBtn = document.getElementById("lock-btn");
  const toastEl = document.getElementById("toast-banner");

  let state = store.loadLocalState();

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.remove("hidden");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toastEl.classList.add("hidden"), 3800);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  async function persistChanges(label = "Changes saved!") {
    state = store.saveLocalState(state, true);
    const token = sessionStorage.getItem(TOKEN_KEY) || document.getElementById("cfg-api-token")?.value?.trim() || "";
    if (token) sessionStorage.setItem(TOKEN_KEY, token);

    if (state.config && state.config.backendApiUrl) {
      try {
        const res = await store.saveRemoteState(state, token);
        showToast(res.message || label);
        return;
      } catch (_) {
        showToast(`${label} (Saved locally; remote sync unreachable)`);
        return;
      }
    }
    showToast(`${label} Live on frontend!`);
  }

  // Auth
  function unlock() {
    sessionStorage.setItem(SESSION_KEY, "1");
    authGate.classList.add("hidden");
    dashboard.classList.remove("hidden");
    lockBtn.classList.remove("hidden");
    hydrateContentForm();
    renderStackList();
    renderProjectsList();
  }

  function lock() {
    sessionStorage.removeItem(SESSION_KEY);
    dashboard.classList.add("hidden");
    lockBtn.classList.add("hidden");
    authGate.classList.remove("hidden");
    pinInput.value = "";
  }

  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const expectedPin = (state.config && state.config.adminPin) || "1234";
    if (pinInput.value.trim() === expectedPin) {
      authError.classList.add("hidden");
      unlock();
    } else {
      authError.classList.remove("hidden");
    }
  });

  lockBtn.addEventListener("click", lock);

  // Content & Links Form
  const contentForm = document.getElementById("content-form");
  const fields = {
    brandName: document.getElementById("cfg-brand"),
    brandTag: document.getElementById("cfg-tag"),
    githubUrl: document.getElementById("cfg-github"),
    heroBadge: document.getElementById("cfg-badge"),
    heroTitleLine1: document.getElementById("cfg-title-1"),
    heroHighlight: document.getElementById("cfg-highlight"),
    heroTitleLine2: document.getElementById("cfg-title-2"),
    heroSubtitle: document.getElementById("cfg-subtitle"),
    primaryCtaText: document.getElementById("cfg-cta-1"),
    secondaryCtaText: document.getElementById("cfg-cta-2"),
    stat1Value: document.getElementById("cfg-stat1-val"),
    stat1Label: document.getElementById("cfg-stat1-lbl"),
    stat2Value: document.getElementById("cfg-stat2-val"),
    stat2Label: document.getElementById("cfg-stat2-lbl"),
    stat3Value: document.getElementById("cfg-stat3-val"),
    stat3Label: document.getElementById("cfg-stat3-lbl"),
    aboutTitlePrefix: document.getElementById("cfg-about-title-pre"),
    aboutTitleHighlight: document.getElementById("cfg-about-title-hi"),
    aboutCtaText: document.getElementById("cfg-about-cta"),
    aboutText: document.getElementById("cfg-about-text"),
    footerText: document.getElementById("cfg-footer"),
    adminPin: document.getElementById("cfg-pin"),
    backendApiUrl: document.getElementById("cfg-api-url")
  };

  function hydrateContentForm() {
    const c = state.config || {};
    Object.keys(fields).forEach((key) => {
      if (fields[key]) fields[key].value = c[key] ?? "";
    });
    const adminBrand = document.getElementById("admin-brand");
    if (adminBrand) adminBrand.textContent = c.brandName || "SHADOW";
    const tokenInput = document.getElementById("cfg-api-token");
    if (tokenInput) tokenInput.value = sessionStorage.getItem(TOKEN_KEY) || "";
  }

  contentForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const updated = Object.assign({}, state.config);
    Object.keys(fields).forEach((key) => {
      if (fields[key]) updated[key] = fields[key].value.trim();
    });
    if (!updated.brandName) updated.brandName = "SHADOW";
    if (!updated.adminPin || updated.adminPin.length < 4) updated.adminPin = "1234";
    state.config = updated;

    const tokenInput = document.getElementById("cfg-api-token");
    if (tokenInput && tokenInput.value.trim()) {
      sessionStorage.setItem(TOKEN_KEY, tokenInput.value.trim());
    }

    const adminBrand = document.getElementById("admin-brand");
    if (adminBrand) adminBrand.textContent = updated.brandName;

    await persistChanges("Text & links updated!");
  });

  // Stack Cards Form & List
  const stackForm = document.getElementById("stack-form");
  const stackEditId = document.getElementById("stack-edit-id");
  const stackTitle = document.getElementById("stack-title");
  const stackDesc = document.getElementById("stack-desc");
  const stackSaveBtn = document.getElementById("stack-save-btn");
  const stackCancelBtn = document.getElementById("stack-cancel-btn");
  const stackListEl = document.getElementById("admin-stack-list");

  function resetStackForm() {
    stackEditId.value = "";
    stackForm.reset();
    stackSaveBtn.textContent = "+ Add Stack Card";
    stackCancelBtn.classList.add("hidden");
  }

  stackCancelBtn.addEventListener("click", resetStackForm);

  stackForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const editId = stackEditId.value;
    const entry = {
      id: editId || uid("stack"),
      title: stackTitle.value.trim(),
      description: stackDesc.value.trim()
    };

    if (!Array.isArray(state.stack)) state.stack = [];
    if (editId) {
      const idx = state.stack.findIndex((s) => s.id === editId);
      if (idx !== -1) state.stack[idx] = entry;
    } else {
      state.stack.push(entry);
    }

    resetStackForm();
    renderStackList();
    await persistChanges("Tech stack updated!");
  });

  function renderStackList() {
    stackListEl.innerHTML = "";
    (state.stack || []).forEach((item, index) => {
      const row = document.createElement("div");
      row.className = "admin-item";
      row.innerHTML = `
        <div class="adm-item-body">
          <h3 class="adm-item-title">${escapeHtml(item.title)}</h3>
          <p class="adm-item-links">${escapeHtml(item.description)}</p>
        </div>
        <div class="adm-item-actions">
          <button type="button" class="adm-icon-btn" data-sup="${index}" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="adm-icon-btn" data-sdown="${index}" ${index === state.stack.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="adm-icon-btn" data-sedit="${escapeHtml(item.id)}">Edit</button>
          <button type="button" class="adm-icon-btn danger" data-sdel="${escapeHtml(item.id)}">Delete</button>
        </div>
      `;

      row.querySelector("[data-sedit]")?.addEventListener("click", () => {
        stackEditId.value = item.id;
        stackTitle.value = item.title;
        stackDesc.value = item.description;
        stackSaveBtn.textContent = "Save Stack Card";
        stackCancelBtn.classList.remove("hidden");
      });

      row.querySelector("[data-sdel]")?.addEventListener("click", async () => {
        state.stack = state.stack.filter((s) => s.id !== item.id);
        renderStackList();
        await persistChanges("Stack card removed.");
      });

      row.querySelector("[data-sup]")?.addEventListener("click", async () => {
        if (index <= 0) return;
        const t = state.stack[index - 1];
        state.stack[index - 1] = state.stack[index];
        state.stack[index] = t;
        renderStackList();
        await persistChanges("Stack order updated.");
      });

      row.querySelector("[data-sdown]")?.addEventListener("click", async () => {
        if (index >= state.stack.length - 1) return;
        const t = state.stack[index + 1];
        state.stack[index + 1] = state.stack[index];
        state.stack[index] = t;
        renderStackList();
        await persistChanges("Stack order updated.");
      });

      stackListEl.appendChild(row);
    });
  }

  // Projects Form & List
  const projectForm = document.getElementById("project-form");
  const editorHeading = document.getElementById("editor-heading");
  const saveProjectBtn = document.getElementById("save-project-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  const editIdField = document.getElementById("proj-edit-id");
  const titleField = document.getElementById("proj-title");
  const catField = document.getElementById("proj-category");
  const statusField = document.getElementById("proj-status");
  const techField = document.getElementById("proj-tech");
  const liveField = document.getElementById("proj-live");
  const repoField = document.getElementById("proj-repo");
  const descField = document.getElementById("proj-desc");
  const embedField = document.getElementById("proj-embed");

  function resetProjectForm() {
    editIdField.value = "";
    projectForm.reset();
    statusField.value = "LIVE";
    editorHeading.textContent = "3. Add / Edit Project & Links";
    saveProjectBtn.textContent = "+ Add Project";
    cancelEditBtn.classList.add("hidden");
  }

  cancelEditBtn.addEventListener("click", resetProjectForm);

  projectForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const techArr = techField.value.split(",").map((t) => t.trim()).filter(Boolean);
    const existingId = editIdField.value;
    const item = {
      id: existingId || uid("proj"),
      title: titleField.value.trim(),
      category: catField.value.trim() || "Web App",
      status: statusField.value.trim() || "LIVE",
      description: descField.value.trim(),
      tech: techArr,
      liveUrl: liveField.value.trim(),
      repoUrl: repoField.value.trim(),
      canEmbed: Boolean(embedField.checked)
    };

    if (!Array.isArray(state.projects)) state.projects = [];
    if (existingId) {
      const idx = state.projects.findIndex((p) => p.id === existingId);
      if (idx !== -1) state.projects[idx] = item;
    } else {
      state.projects.unshift(item);
    }

    resetProjectForm();
    renderProjectsList();
    await persistChanges("Project saved!");
  });

  const projListEl = document.getElementById("admin-projects-list");
  const projCountEl = document.getElementById("admin-proj-count");

  function renderProjectsList() {
    const list = state.projects || [];
    projCountEl.textContent = list.length;
    projListEl.innerHTML = "";

    if (list.length === 0) {
      projListEl.innerHTML = `<p class="adm-empty">No projects yet. Add one above.</p>`;
      return;
    }

    list.forEach((p, index) => {
      const row = document.createElement("div");
      row.className = "admin-item";
      row.innerHTML = `
        <div class="adm-item-body">
          <div class="adm-item-badges">
            <span class="card-category">${escapeHtml(p.category)}</span>
            <span class="card-status">● ${escapeHtml(p.status || "LIVE")}</span>
            ${p.canEmbed ? `<span class="mini-pill">Embed On</span>` : ""}
          </div>
          <h3 class="adm-item-title">${escapeHtml(p.title)}</h3>
          <p class="adm-item-links">Live: ${escapeHtml(p.liveUrl)} | Code: ${escapeHtml(p.repoUrl)}</p>
        </div>
        <div class="adm-item-actions">
          <button type="button" class="adm-icon-btn" data-pup="${index}" ${index === 0 ? "disabled" : ""}>↑</button>
          <button type="button" class="adm-icon-btn" data-pdown="${index}" ${index === list.length - 1 ? "disabled" : ""}>↓</button>
          <button type="button" class="adm-icon-btn" data-pedit="${escapeHtml(p.id)}">Edit</button>
          <button type="button" class="adm-icon-btn danger" data-pdel="${escapeHtml(p.id)}">Delete</button>
        </div>
      `;

      row.querySelector("[data-pedit]")?.addEventListener("click", () => {
        editIdField.value = p.id;
        titleField.value = p.title;
        catField.value = p.category;
        statusField.value = p.status || "LIVE";
        techField.value = (p.tech || []).join(", ");
        liveField.value = p.liveUrl;
        repoField.value = p.repoUrl;
        descField.value = p.description;
        embedField.checked = Boolean(p.canEmbed);
        editorHeading.textContent = "3. Edit Project & Links";
        saveProjectBtn.textContent = "Save Project Changes";
        cancelEditBtn.classList.remove("hidden");
        document.getElementById("project-editor-panel").scrollIntoView({ behavior: "smooth" });
      });

      row.querySelector("[data-pdel]")?.addEventListener("click", async () => {
        state.projects = state.projects.filter((x) => x.id !== p.id);
        renderProjectsList();
        await persistChanges("Project deleted.");
      });

      row.querySelector("[data-pup]")?.addEventListener("click", async () => {
        if (index <= 0) return;
        const t = state.projects[index - 1];
        state.projects[index - 1] = state.projects[index];
        state.projects[index] = t;
        renderProjectsList();
        await persistChanges("Project order updated.");
      });

      row.querySelector("[data-pdown]")?.addEventListener("click", async () => {
        if (index >= state.projects.length - 1) return;
        const t = state.projects[index + 1];
        state.projects[index + 1] = state.projects[index];
        state.projects[index] = t;
        renderProjectsList();
        await persistChanges("Project order updated.");
      });

      projListEl.appendChild(row);
    });
  }

  // Export / Import / Reset / Download projects.js
  function triggerDownload(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  document.getElementById("download-js-btn").addEventListener("click", () => {
    triggerDownload("projects.js", store.buildProjectsJsFile(state), "application/javascript;charset=utf-8");
    showToast("Downloaded projects.js");
  });

  document.getElementById("export-json-btn").addEventListener("click", () => {
    triggerDownload("shadow-portfolio-data.json", JSON.stringify(state, null, 2), "application/json");
    showToast("Exported shadow-portfolio-data.json");
  });

  document.getElementById("import-json-input").addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        state = store.normalizeState(parsed.portfolio || parsed);
        hydrateContentForm();
        renderStackList();
        renderProjectsList();
        await persistChanges("Imported JSON data!");
      } catch (_) {
        showToast("Invalid JSON file.");
      }
      e.target.value = "";
    };
    reader.readAsText(file);
  });

  document.getElementById("reset-btn").addEventListener("click", async () => {
    state = store.resetLocalState();
    resetStackForm();
    resetProjectForm();
    hydrateContentForm();
    renderStackList();
    renderProjectsList();
    await persistChanges("Reset to defaults!");
  });

  if (sessionStorage.getItem(SESSION_KEY) === "1") {
    unlock();
  }
})();
