(() => {
  const STORAGE_KEY = "SHADOW_PORTFOLIO_LIVE_V2";
  const DEFAULT_API_URL = "https://shadow-portfolio-api.shadowninja.workers.dev";

  function cloneDefault() {
    const base = window.DEFAULT_PORTFOLIO || { config: {}, stack: [], projects: [] };
    return JSON.parse(JSON.stringify(base));
  }

  function normalizeState(raw) {
    const fallback = cloneDefault();
    const source = raw && typeof raw === "object" && raw.portfolio && typeof raw.portfolio === "object"
      ? raw.portfolio
      : (raw && typeof raw === "object" ? raw : {});

    const mergedConfig = Object.assign({}, fallback.config, source.config || {});
    if (!mergedConfig.backendApiUrl) {
      mergedConfig.backendApiUrl = DEFAULT_API_URL;
    }

    return {
      config: mergedConfig,
      stack: Array.isArray(source.stack) ? source.stack : fallback.stack,
      projects: Array.isArray(source.projects) ? source.projects : fallback.projects
    };
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return normalizeState(cloneDefault());
      return normalizeState(JSON.parse(raw));
    } catch (_) {
      return normalizeState(cloneDefault());
    }
  }

  function saveLocalState(nextState, bumpVersion = true) {
    const normalized = normalizeState(nextState);
    if (bumpVersion) {
      normalized.config.updatedAt = Date.now();
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    } catch (_) {}
    return normalized;
  }

  function resetLocalState() {
    const fresh = normalizeState(cloneDefault());
    fresh.config.updatedAt = Date.now();
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch (_) {}
    return fresh;
  }

  function buildEndpointUrl(apiUrl) {
    const clean = String(apiUrl || DEFAULT_API_URL).trim().replace(/\/+$/, "");
    if (!clean) return "";
    if (clean.endsWith("/api/portfolio")) return clean;
    return `${clean}/api/portfolio`;
  }

  async function fetchRemoteState(apiUrl) {
    const endpoint = buildEndpointUrl(apiUrl);
    if (!endpoint) return null;
    const sep = endpoint.includes("?") ? "&" : "?";
    const res = await fetch(`${endpoint}${sep}_t=${Date.now()}`, {
      method: "GET",
      cache: "no-store",
      headers: { "Accept": "application/json" }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const payload = data && data.portfolio ? data.portfolio : data;
    if (!payload || typeof payload !== "object") return null;
    if (!payload.config && !Array.isArray(payload.projects) && !Array.isArray(payload.stack)) {
      return null;
    }
    return normalizeState(payload);
  }

  async function saveRemoteState(nextState, adminToken) {
    const normalized = normalizeState(nextState);
    const endpoint = buildEndpointUrl(normalized.config.backendApiUrl);
    if (!endpoint) {
      throw new Error("No backend worker URL configured");
    }

    const headers = {
      "Content-Type": "application/json"
    };
    if (adminToken) {
      headers["Authorization"] = `Bearer ${adminToken}`;
      headers["X-Admin-Token"] = adminToken;
    }

    const res = await fetch(endpoint, {
      method: "PUT",
      headers,
      body: JSON.stringify({ portfolio: normalized })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `HTTP ${res.status}`);
    }
    return data;
  }

  function buildProjectsJsFile(state) {
    const normalized = normalizeState(state);
    return `window.DEFAULT_PORTFOLIO = ${JSON.stringify(normalized, null, 2)};\n`;
  }

  window.PortfolioStore = {
    STORAGE_KEY,
    DEFAULT_API_URL,
    normalizeState,
    loadLocalState,
    saveLocalState,
    resetLocalState,
    fetchRemoteState,
    saveRemoteState,
    buildProjectsJsFile
  };
})();
