document.addEventListener("DOMContentLoaded", () => {
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon = document.getElementById("themeIcon");
  function applyTheme(isDark) {
    document.documentElement.classList.toggle("dark", isDark);
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
  }
  applyTheme(localStorage.getItem("oneclicknagrik_theme") === "dark");
  themeToggleBtn?.addEventListener("click", () => {
    const isNowDark = !document.documentElement.classList.contains("dark");
    applyTheme(isNowDark);
    localStorage.setItem("oneclicknagrik_theme", isNowDark ? "dark" : "light");
  });

  const loginSection = document.getElementById("loginSection");
  const dashboardSection = document.getElementById("dashboardSection");
  const loginForm = document.getElementById("loginForm");
  const loginSubmitBtn = document.getElementById("loginSubmitBtn");
  const loginError = document.getElementById("loginError");
  const logoutBtn = document.getElementById("logoutBtn");
  const statusToast = document.getElementById("statusToast");

  let auth = { owner: "utsavophs", repo: "oneclicknagrik", token: "" };
  let newsState = { list: [], sha: null };
  let portalsState = { list: [], sha: null };
  let configState = { data: {}, sha: null };

  function showToast(msg, isError = false) {
    statusToast.textContent = msg;
    statusToast.classList.toggle("error", isError);
    statusToast.hidden = false;
    setTimeout(() => { statusToast.hidden = true; }, 4500);
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    bytes.forEach((b) => (binary += String.fromCharCode(b)));
    return btoa(binary);
  }

  function base64ToUtf8(b64) {
    const binary = atob(b64.replace(/\n/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  async function ghGetFile(path) {
    const url = `https://api.github.com/repos/${auth.owner}/${auth.repo}/contents/${path}?ref=main&_=${Date.now()}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${auth.token}`, Accept: "application/vnd.github+json" }
    });
    if (!res.ok) {
      if (res.status === 404) return { content: null, sha: null };
      throw new Error(`GitHub Error (${res.status})`);
    }
    const data = await res.json();
    return { content: JSON.parse(base64ToUtf8(data.content)), sha: data.sha };
  }

  async function ghSaveFile(path, jsonObj, sha, commitMessage) {
    const url = `https://api.github.com/repos/${auth.owner}/${auth.repo}/contents/${path}`;
    const body = {
      message: commitMessage,
      content: utf8ToBase64(JSON.stringify(jsonObj, null, 2) + "\n"),
      branch: "main"
    };
    if (sha) body.sha = sha;
    const res = await fetch(url, {
      method: "PUT",
      headers: { Authorization: `Bearer ${auth.token}`, Accept: "application/vnd.github+json", "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.message || `Save failed (${res.status})`);
    }
    const result = await res.json();
    return result.content.sha;
  }

  function updateStats() {
    document.getElementById("statPortals").textContent = String(portalsState.list.length);
    document.getElementById("statNews").textContent = String(newsState.list.length);
    document.getElementById("statCategories").textContent = String(new Set(portalsState.list.map((p) => p.category)).size);
  }

  async function loadAllData() {
    const [newsRes, portalsRes, cfgRes] = await Promise.all([
      ghGetFile("news.json"),
      ghGetFile("services.json"),
      ghGetFile("site-config.json")
    ]);
    newsState = { list: Array.isArray(newsRes.content) ? newsRes.content : [], sha: newsRes.sha };
    portalsState = { list: Array.isArray(portalsRes.content) ? portalsRes.content : [], sha: portalsRes.sha };
    configState = {
      data: cfgRes.content || {
        tagline: "Har Nagrik Ka Digital Saathi — Sabhi Sarkari Portals & 12 CSC Tools Ek Click Mein",
        creatorCredit: "Crafted with 🇮🇳 for Digital India by Utsav Daheriya",
        announcement: { enabled: false, text: "", link: "#" },
        showNotifications: true,
        maintenanceMode: false,
        maintenanceMessage: "Portal par naye sarkari links update ho rahe hain."
      },
      sha: cfgRes.sha
    };
    renderNewsAdmin();
    renderPortalsAdmin();
    populateSettingsForm();
    updateStats();
    loadUserRequests();
  }

  async function attemptLogin(owner, repo, token, saveLocal) {
    loginSubmitBtn.disabled = true;
    loginSubmitBtn.textContent = "Verifying...";
    loginError.hidden = true;
    auth = { owner, repo, token };
    try {
      const repoCheck = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!repoCheck.ok) throw new Error("Invalid Token ya Repository access nahi mila.");
      await loadAllData();
      if (saveLocal) localStorage.setItem("ocn_admin_auth", JSON.stringify(auth));
      else localStorage.removeItem("ocn_admin_auth");
      loginSection.hidden = true;
      dashboardSection.hidden = false;
      logoutBtn.hidden = false;
    } catch (err) {
      loginError.textContent = err.message;
      loginError.hidden = false;
    } finally {
      loginSubmitBtn.disabled = false;
      loginSubmitBtn.textContent = "Login & Load Dashboard";
    }
  }

  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    attemptLogin(
      document.getElementById("ghOwner").value.trim(),
      document.getElementById("ghRepo").value.trim(),
      document.getElementById("ghToken").value.trim(),
      document.getElementById("rememberToken").checked
    );
  });

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("ocn_admin_auth");
    auth.token = "";
    dashboardSection.hidden = true;
    logoutBtn.hidden = true;
    loginSection.hidden = false;
  });

  const savedAuth = JSON.parse(localStorage.getItem("ocn_admin_auth") || "null");
  if (savedAuth && savedAuth.token) {
    document.getElementById("ghOwner").value = savedAuth.owner;
    document.getElementById("ghRepo").value = savedAuth.repo;
    document.getElementById("ghToken").value = savedAuth.token;
    attemptLogin(savedAuth.owner, savedAuth.repo, savedAuth.token, true);
  }

  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab-btn").forEach((b) => b.classList.remove("active"));
      document.querySelectorAll(".admin-panel").forEach((p) => (p.hidden = true));
      btn.classList.add("active");
      document.getElementById(btn.dataset.tab).hidden = false;
    });
  });

  const adminNewsList = document.getElementById("adminNewsList");
  const addNewsForm = document.getElementById("addNewsForm");
  const editNewsIndex = document.getElementById("editNewsIndex");
  const saveNewsItemBtn = document.getElementById("saveNewsItemBtn");
  const cancelNewsEditBtn = document.getElementById("cancelNewsEditBtn");
  const todayStr = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  document.getElementById("newsDateInput").value = todayStr;

  function renderNewsAdmin() {
    adminNewsList.innerHTML = "";
    newsState.list.forEach((item, idx) => {
      const row = document.createElement("div");
      row.className = "admin-item-row";
      row.innerHTML = `
        <div class="admin-item-info">
          <div class="admin-item-title">[${item.tag}] ${item.title}</div>
          <div class="admin-item-meta">Date: ${item.date} &bull; Link: ${item.link}</div>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="mini-btn" data-act="up">↑</button>
          <button type="button" class="mini-btn" data-act="down">↓</button>
          <button type="button" class="mini-btn" data-act="edit">Edit</button>
          <button type="button" class="mini-btn danger" data-act="del">Delete</button>
        </div>
      `;
      row.querySelector('[data-act="up"]').addEventListener("click", () => { if (idx > 0) { [newsState.list[idx - 1], newsState.list[idx]] = [newsState.list[idx], newsState.list[idx - 1]]; renderNewsAdmin(); } });
      row.querySelector('[data-act="down"]').addEventListener("click", () => { if (idx < newsState.list.length - 1) { [newsState.list[idx + 1], newsState.list[idx]] = [newsState.list[idx], newsState.list[idx + 1]]; renderNewsAdmin(); } });
      row.querySelector('[data-act="edit"]').addEventListener("click", () => {
        editNewsIndex.value = String(idx);
        document.getElementById("newsTagInput").value = item.tag;
        document.getElementById("newsDateInput").value = item.date;
        document.getElementById("newsTitleInput").value = item.title;
        document.getElementById("newsLinkInput").value = item.link;
        saveNewsItemBtn.textContent = "Update Alert";
        cancelNewsEditBtn.hidden = false;
      });
      row.querySelector('[data-act="del"]').addEventListener("click", () => { newsState.list.splice(idx, 1); renderNewsAdmin(); updateStats(); });
      adminNewsList.appendChild(row);
    });
  }

  cancelNewsEditBtn.addEventListener("click", () => { editNewsIndex.value = "-1"; addNewsForm.reset(); document.getElementById("newsDateInput").value = todayStr; saveNewsItemBtn.textContent = "+ Add Alert"; cancelNewsEditBtn.hidden = true; });
  addNewsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const item = {
      date: document.getElementById("newsDateInput").value.trim(),
      tag: document.getElementById("newsTagInput").value,
      title: document.getElementById("newsTitleInput").value.trim(),
      link: document.getElementById("newsLinkInput").value.trim() || "#"
    };
    const idx = parseInt(editNewsIndex.value, 10);
    if (idx >= 0) newsState.list[idx] = item;
    else newsState.list.unshift(item);
    editNewsIndex.value = "-1";
    addNewsForm.reset();
    document.getElementById("newsDateInput").value = todayStr;
    saveNewsItemBtn.textContent = "+ Add Alert";
    cancelNewsEditBtn.hidden = true;
    renderNewsAdmin();
    updateStats();
    showToast("List mein add ho gaya! 'Publish Alerts Live' dabayein.");
  });

  document.getElementById("publishNewsBtn").addEventListener("click", async (e) => {
    const btn = e.target; btn.disabled = true; btn.textContent = "Publishing...";
    try { newsState.sha = await ghSaveFile("news.json", newsState.list, newsState.sha, "Update alerts via Admin"); showToast("✅ Alerts live publish ho gaye!"); }
    catch (err) { showToast("Error: " + err.message, true); }
    finally { btn.disabled = false; btn.textContent = "🚀 Publish Alerts Live"; }
  });

  const adminPortalsList = document.getElementById("adminPortalsList");
  const addPortalForm = document.getElementById("addPortalForm");
  const editPortalIndex = document.getElementById("editPortalIndex");
  const savePortalItemBtn = document.getElementById("savePortalItemBtn");
  const cancelPortalEditBtn = document.getElementById("cancelPortalEditBtn");
  const adminPortalSearch = document.getElementById("adminPortalSearch");

  function renderPortalsAdmin() {
    const q = (adminPortalSearch.value || "").trim().toLowerCase();
    adminPortalsList.innerHTML = "";
    portalsState.list.forEach((portal, idx) => {
      if (q && !portal.title.toLowerCase().includes(q) && !portal.category.toLowerCase().includes(q) && !portal.desc.toLowerCase().includes(q)) return;
      const row = document.createElement("div");
      row.className = "admin-item-row";
      row.innerHTML = `
        <div class="admin-item-info">
          <div class="admin-item-title">${portal.title} <span style="font-size:0.75rem;color:var(--saffron);">(${portal.category})</span></div>
          <div class="admin-item-meta">${portal.url} &mdash; Docs: ${(portal.requiredDocs || []).length} items</div>
        </div>
        <div class="admin-item-actions">
          <button type="button" class="mini-btn" data-act="up">↑</button>
          <button type="button" class="mini-btn" data-act="down">↓</button>
          <button type="button" class="mini-btn" data-act="edit">Edit</button>
          <button type="button" class="mini-btn danger" data-act="del">Delete</button>
        </div>
      `;
      row.querySelector('[data-act="up"]').addEventListener("click", () => { if (idx > 0) { [portalsState.list[idx - 1], portalsState.list[idx]] = [portalsState.list[idx], portalsState.list[idx - 1]]; renderPortalsAdmin(); } });
      row.querySelector('[data-act="down"]').addEventListener("click", () => { if (idx < portalsState.list.length - 1) { [portalsState.list[idx + 1], portalsState.list[idx]] = [portalsState.list[idx], portalsState.list[idx + 1]]; renderPortalsAdmin(); } });
      row.querySelector('[data-act="edit"]').addEventListener("click", () => {
        editPortalIndex.value = String(idx);
        document.getElementById("portalTitleInput").value = portal.title;
        document.getElementById("portalCategoryInput").value = portal.category;
        document.getElementById("portalUrlInput").value = portal.url;
        document.getElementById("portalDomainInput").value = portal.domain || "";
        document.getElementById("portalDescInput").value = portal.desc;
        document.getElementById("portalDescHiInput").value = portal.desc_hi || "";
        document.getElementById("portalDocsInput").value = Array.isArray(portal.requiredDocs) ? portal.requiredDocs.join(", ") : "";
        savePortalItemBtn.textContent = "Update Portal";
        cancelPortalEditBtn.hidden = false;
      });
      row.querySelector('[data-act="del"]').addEventListener("click", () => { portalsState.list.splice(idx, 1); renderPortalsAdmin(); updateStats(); });
      adminPortalsList.appendChild(row);
    });
  }

  adminPortalSearch.addEventListener("input", renderPortalsAdmin);
  cancelPortalEditBtn.addEventListener("click", () => { editPortalIndex.value = "-1"; addPortalForm.reset(); savePortalItemBtn.textContent = "+ Add Portal"; cancelPortalEditBtn.hidden = true; });
  addPortalForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("portalTitleInput").value.trim();
    const category = document.getElementById("portalCategoryInput").value.trim();
    const url = document.getElementById("portalUrlInput").value.trim();
    let domain = document.getElementById("portalDomainInput").value.trim();
    if (!domain) domain = url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
    const desc = document.getElementById("portalDescInput").value.trim();
    const desc_hi = document.getElementById("portalDescHiInput").value.trim();
    const docsRaw = document.getElementById("portalDocsInput").value.trim();
    const requiredDocs = docsRaw ? docsRaw.split(",").map((d) => d.trim()).filter(Boolean) : ["Aadhaar Card / Valid ID Proof", "Registered Mobile Number"];

    const idx = parseInt(editPortalIndex.value, 10);
    const id = idx >= 0 ? portalsState.list[idx].id : title.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4);
    const portalObj = { id, category, title, domain, url, desc, desc_hi, requiredDocs };
    if (idx >= 0) portalsState.list[idx] = portalObj;
    else portalsState.list.unshift(portalObj);
    editPortalIndex.value = "-1";
    addPortalForm.reset();
    savePortalItemBtn.textContent = "+ Add Portal";
    cancelPortalEditBtn.hidden = true;
    renderPortalsAdmin();
    updateStats();
    showToast("Portal list mein save ho gaya! 'Publish Portals Live' dabayein.");
  });

  document.getElementById("publishPortalsBtn").addEventListener("click", async (e) => {
    const btn = e.target; btn.disabled = true; btn.textContent = "Publishing...";
    try { portalsState.sha = await ghSaveFile("services.json", portalsState.list, portalsState.sha, "Update portals via Admin"); showToast("✅ Saare Portals live publish ho gaye!"); }
    catch (err) { showToast("Error: " + err.message, true); }
    finally { btn.disabled = false; btn.textContent = "🚀 Publish Portals Live"; }
  });

  function populateSettingsForm() {
    const d = configState.data;
    document.getElementById("cfgTagline").value = d.tagline || "";
    document.getElementById("cfgCreatorCredit").value = d.creatorCredit || "Crafted with 🇮🇳 for Digital India by Utsav Daheriya";
    document.getElementById("cfgAnnEnabled").checked = Boolean(d.announcement?.enabled);
    document.getElementById("cfgAnnText").value = d.announcement?.text || "";
    document.getElementById("cfgAnnLink").value = d.announcement?.link || "#";
    document.getElementById("cfgShowNotif").checked = d.showNotifications !== false;
    document.getElementById("cfgMaintenance").checked = Boolean(d.maintenanceMode);
    document.getElementById("cfgMaintenanceMsg").value = d.maintenanceMessage || "";
  }

  document.getElementById("publishSettingsBtn").addEventListener("click", async (e) => {
    const btn = e.target; btn.disabled = true; btn.textContent = "Saving...";
    configState.data = {
      tagline: document.getElementById("cfgTagline").value.trim(),
      creatorCredit: document.getElementById("cfgCreatorCredit").value.trim(),
      announcement: {
        enabled: document.getElementById("cfgAnnEnabled").checked,
        text: document.getElementById("cfgAnnText").value.trim(),
        link: document.getElementById("cfgAnnLink").value.trim() || "#"
      },
      showNotifications: document.getElementById("cfgShowNotif").checked,
      maintenanceMode: document.getElementById("cfgMaintenance").checked,
      maintenanceMessage: document.getElementById("cfgMaintenanceMsg").value.trim()
    };
    try { configState.sha = await ghSaveFile("site-config.json", configState.data, configState.sha, "Update site settings via Admin"); showToast("✅ Site settings live update ho gaye!"); }
    catch (err) { showToast("Error: " + err.message, true); }
    finally { btn.disabled = false; btn.textContent = "🚀 Save Settings Live"; }
  });

  async function loadUserRequests() {
    const adminRequestsList = document.getElementById("adminRequestsList");
    try {
      const res = await fetch(`https://api.github.com/repos/${auth.owner}/${auth.repo}/issues?state=open&_=${Date.now()}`, {
        headers: { Authorization: `Bearer ${auth.token}` }
      });
      if (!res.ok) return;
      const issues = await res.json();
      document.getElementById("statRequests").textContent = String(issues.length);
      adminRequestsList.innerHTML = issues.length === 0 ? `<p class="notif-loading">Abhi koi pending user request nahi hai.</p>` : "";
      issues.forEach((issue) => {
        const row = document.createElement("div");
        row.className = "admin-item-row";
        row.innerHTML = `
          <div class="admin-item-info"><div class="admin-item-title">${issue.title}</div><div class="admin-item-meta">${(issue.body || "").replace(/\n/g, " | ")}</div></div>
          <div class="admin-item-actions"><a href="${issue.html_url}" target="_blank" rel="noopener noreferrer" class="mini-btn" style="text-decoration:none;">Open</a></div>
        `;
        adminRequestsList.appendChild(row);
      });
    } catch {}
  }
  document.getElementById("refreshRequestsBtn").addEventListener("click", loadUserRequests);

  document.getElementById("downloadBackupBtn").addEventListener("click", () => {
    const backup = { exportedAt: new Date().toISOString(), siteConfig: configState.data, notifications: newsState.list, portals: portalsState.list };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `oneclicknagrik-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  });
  document.getElementById("reloadGithubDataBtn").addEventListener("click", async () => { await loadAllData(); showToast("🔄 Data reloaded!"); });
});
