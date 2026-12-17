(() => {
  const STORAGE_KEY = "SHADOW_PORTFOLIO_LIVE_V2";
  const CHANNEL_NAME = "SHADOW_PORTFOLIO_SYNC_V2";

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getDefaults() {
    const base = window.DEFAULT_PORTFOLIO || {};
    return {
      config: Object.assign(
        {
          brandName: "SHADOW",
          brandTag: "HUB",
          heroBadge: "FREE & OPEN SOURCE // COMMUNITY HUB",
          heroTitleLine1: "Building",
          heroHighlight: "Futuristic",
          heroTitleLine2: "Tools For Everyone.",
          heroSubtitle: "",
          primaryCtaText: "Explore Projects",
          secondaryCtaText: "View Source on GitHub",
          githubUrl: "https://github.com/shadowninja024",
          stat1Value: "",
          stat1Label: "Live Apps",
          stat2Value: "100%",
          stat2Label: "Free Access",
          stat3Value: "GitHub",
          stat3Label: "Open Hosted",
          stackEyebrow: "// ARCHITECTURE",
          stackTitlePrefix: "Powered By",
          stackTitleHighlight: "Zero-Cost",
          stackTitleSuffix: "Tech",
          aboutEyebrow: "// ABOUT",
          aboutTitlePrefix: "Built for the",
          aboutTitleHighlight: "Community",
          aboutText: "",
          aboutCtaText: "Follow on GitHub",
          footerText: "SHADOW. Hosted free on GitHub Pages.",
          backendApiUrl: "",
          adminPin: "1234"
        },
        base.config || {}
      ),
      stack: Array.isArray(base.stack) ? deepClone(base.stack) : [],
      projects: Array.isArray(base.projects) ? deepClone(base.projects) : []
    };
  }

  function normalizeState(rawObj) {
    const def = getDefaults();
    if (!rawObj || typeof rawObj !== "object") return def;
    const mergedCfg = Object.assign({}, def.config, rawObj.config || {});
    // Never overwrite backendApiUrl with empty string if defaults had one
    if (!mergedCfg.backendApiUrl && def.config.backendApiUrl) {
      mergedCfg.backendApiUrl = def.config.backendApiUrl;
    }
    return {
      config: mergedCfg,
      stack: Array.isArray(rawObj.stack) ? rawObj.stack : def.stack,
      projects: Array.isArray(rawObj.projects) ? rawObj.projects : def.projects
    };
  }

  function loadLocalState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return getDefaults();
      return normalizeState(JSON.parse(saved));
    } catch (_) {
      return getDefaults();
    }
  }

  function saveLocalState(state, broadcast = true) {
    const normalized = normalizeState(state);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    if (broadcast && typeof BroadcastChannel !== "undefined") {
      try {
        const ch = new BroadcastChannel(CHANNEL_NAME);
        ch.postMessage({ type: "PORTFOLIO_UPDATED", payload: normalized });
        ch.close();
      } catch (_) {}
    }
    return normalized;
  }

  function resetLocalState() {
    const def = getDefaults();
    saveLocalState(def, true);
    return def;
  }

  function getApiBase(state) {
    const url = (state && state.config && state.config.backendApiUrl) || "";
    return url.trim().replace(/\/+$/, "");
  }

  async function fetchRemoteState(state) {
    const base = getApiBase(state);
    if (!base) return null;
    const res = await fetch(`${base}/api/portfolio`, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store"
    });
    if (!res.ok) throw new Error(`Remote GET failed (${res.status})`);
    const data = await res.json();
    const payload = data && data.portfolio ? data.portfolio : data;
    return normalizeState(payload);
  }

  async function saveRemoteState(state, adminToken) {
    const base = getApiBase(state);
    if (!base) {
      return { ok: false, global: false, message: "No Backend API URL configured (saved locally in browser)." };
    }
    const headers = {
      "Content-Type": "application/json",
      Accept: "application/json"
    };
    if (adminToken) {
      headers["Authorization"] = `Bearer ${adminToken}`;
      headers["X-Admin-Token"] = adminToken;
    }
    const res = await fetch(`${base}/api/portfolio`, {
      method: "PUT",
      headers,
      body: JSON.stringify({ portfolio: normalizeState(state) })
    });
    const text = await res.text();
    let parsed = {};
    try {
      parsed = JSON.parse(text);
    } catch (_) {}
    if (!res.ok) {
      return {
        ok: false,
        global: false,
        message: parsed.error || `Backend save failed (${res.status}). Check your Admin Secret Token.`
      };
    }
    return {
      ok: true,
      global: true,
      message: "Saved globally to backend! Live for all visitors."
    };
  }

  function onExternalUpdate(callback) {
    if (typeof callback !== "function") return;
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          callback(normalizeState(JSON.parse(e.newValue)));
        } catch (_) {}
      }
    });
    if (typeof BroadcastChannel !== "undefined") {
      try {
        const ch = new BroadcastChannel(CHANNEL_NAME);
        ch.onmessage = (event) => {
          if (event.data && event.data.type === "PORTFOLIO_UPDATED" && event.data.payload) {
            callback(normalizeState(event.data.payload));
          }
        };
      } catch (_) {}
    }
  }

  function buildProjectsJsFile(state) {
    const clean = normalizeState(state);
    return (
      "window.DEFAULT_PORTFOLIO = " +
      JSON.stringify(clean, null, 2) +
      ";\n"
    );
  }

  window.PortfolioStore = {
    getDefaults,
    normalizeState,
    loadLocalState,
    saveLocalState,
    resetLocalState,
    fetchRemoteState,
    saveRemoteState,
    onExternalUpdate,
    buildProjectsJsFile
  };
})();
