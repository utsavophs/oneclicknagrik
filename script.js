/**
 * OneClickNagrik — Dynamic Portals, Notifications, Bookmarks, WhatsApp Share, Dark Mode & PWA
 */

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const categoryTabs = document.getElementById("categoryTabs");
  const servicesGrid = document.getElementById("servicesGrid");
  const resultsCount = document.getElementById("resultsCount");
  const emptyState = document.getElementById("emptyState");
  const emptyStateMsg = document.getElementById("emptyStateMsg");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const newsList = document.getElementById("newsList");
  const notificationSection = document.getElementById("notificationSection");
  const savedCountEl = document.getElementById("savedCount");

  // Site config elements
  const announcementBar = document.getElementById("announcementBar");
  const announcementLink = document.getElementById("announcementLink");
  const siteTagline = document.getElementById("siteTagline");
  const maintenanceOverlay = document.getElementById("maintenanceOverlay");
  const maintenanceText = document.getElementById("maintenanceText");

  // Dark Mode
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = themeToggleBtn?.querySelector(".theme-label");

  // Request Modal
  const requestModal = document.getElementById("requestModal");
  const openRequestModalBtn = document.getElementById("openRequestModalBtn");
  const footerRequestBtn = document.getElementById("footerRequestBtn");
  const closeRequestModalBtn = document.getElementById("closeRequestModalBtn");
  const portalRequestForm = document.getElementById("portalRequestForm");
  const copyRequestBtn = document.getElementById("copyRequestBtn");
  const requestFeedback = document.getElementById("requestFeedback");

  // PWA Install
  const installAppBtn = document.getElementById("installAppBtn");
  let deferredPrompt = null;

  let allServices = [];
  let activeCategory = "All";
  let savedIds = new Set(JSON.parse(localStorage.getItem("oneclicknagrik_saved") || "[]"));

  /* ========================================================================
     1. DARK MODE
     ======================================================================== */
  function applyTheme(isDark) {
    document.documentElement.classList.toggle("dark", isDark);
    if (themeIcon) themeIcon.textContent = isDark ? "☀️" : "🌙";
    if (themeLabel) themeLabel.textContent = isDark ? "Light" : "Dark";
  }

  const savedTheme = localStorage.getItem("oneclicknagrik_theme");
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme ? savedTheme === "dark" : prefersDark);

  themeToggleBtn?.addEventListener("click", () => {
    const isNowDark = !document.documentElement.classList.contains("dark");
    applyTheme(isNowDark);
    localStorage.setItem("oneclicknagrik_theme", isNowDark ? "dark" : "light");
  });

  /* ========================================================================
     2. LOAD SITE CONFIG (site-config.json)
     ======================================================================== */
  async function loadSiteConfig() {
    try {
      const res = await fetch(`site-config.json?v=${Date.now()}`);
      if (!res.ok) return;
      const cfg = await res.json();

      if (cfg.tagline && siteTagline) {
        siteTagline.textContent = cfg.tagline;
      }

      if (cfg.announcement && cfg.announcement.enabled && cfg.announcement.text && announcementBar && announcementLink) {
        announcementLink.textContent = cfg.announcement.text;
        announcementLink.href = cfg.announcement.link || "#";
        if (!cfg.announcement.link || cfg.announcement.link === "#") {
          announcementLink.removeAttribute("target");
        }
        announcementBar.hidden = false;
      }

      if (cfg.showNotifications === false && notificationSection) {
        notificationSection.hidden = true;
      }

      if (cfg.maintenanceMode && maintenanceOverlay) {
        if (cfg.maintenanceMessage && maintenanceText) {
          maintenanceText.textContent = cfg.maintenanceMessage;
        }
        maintenanceOverlay.hidden = false;
      }
    } catch {
      // Fallback gracefully to defaults
    }
  }

  /* ========================================================================
     3. LOAD NOTIFICATIONS (news.json)
     ======================================================================== */
  async function loadNotifications() {
    if (!newsList) return;
    try {
      const response = await fetch(`news.json?v=${Date.now()}`);
      if (!response.ok) throw new Error("Failed");
      const items = await response.json();

      newsList.innerHTML = "";
      if (!Array.isArray(items) || items.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "notif-loading";
        emptyLi.textContent = "Abhi koi naya update uplabdh nahi hai.";
        newsList.appendChild(emptyLi);
        return;
      }

      items.forEach((item) => {
        const li = document.createElement("li");

        const tagSpan = document.createElement("span");
        const rawTag = (item.tag || "INFO").trim();
        tagSpan.className = "notif-tag";
        if (rawTag.toLowerCase() === "new") tagSpan.classList.add("tag-new");
        if (rawTag.toLowerCase() === "alert") tagSpan.classList.add("tag-alert");
        tagSpan.textContent = rawTag;
        li.appendChild(tagSpan);

        const titleText = (item.title || "").trim();
        const url = (item.link || "").trim();

        if (url && url !== "#") {
          const anchor = document.createElement("a");
          anchor.href = url;
          anchor.className = "notif-link";
          anchor.target = "_blank";
          anchor.rel = "noopener noreferrer";
          anchor.textContent = titleText;
          li.appendChild(anchor);
        } else {
          const textSpan = document.createElement("span");
          textSpan.className = "notif-text";
          textSpan.textContent = titleText;
          li.appendChild(textSpan);
        }

        if (item.date) {
          const dateSpan = document.createElement("span");
          dateSpan.className = "notif-date";
          dateSpan.textContent = item.date.trim();
          li.appendChild(dateSpan);
        }

        newsList.appendChild(li);
      });
    } catch {
      newsList.innerHTML = `<li class="notif-loading">Abhi koi naya update uplabdh nahi hai.</li>`;
    }
  }

  /* ========================================================================
     4. LOAD SERVICES (services.json) + DYNAMIC TABS + BOOKMARKS + SHARE
     ======================================================================== */
  function updateSavedCounter() {
    if (savedCountEl) savedCountEl.textContent = String(savedIds.size);
  }

  function toggleSavePortal(id) {
    if (savedIds.has(id)) {
      savedIds.delete(id);
    } else {
      savedIds.add(id);
    }
    localStorage.setItem("oneclicknagrik_saved", JSON.stringify(Array.from(savedIds)));
    updateSavedCounter();
    renderServices();
  }

  function sharePortal(service) {
    const shareText = `${service.title} — Official Government Portal: ${service.url} (via OneClickNagrik)`;
    if (navigator.share) {
      navigator.share({ title: service.title, text: shareText, url: service.url }).catch(() => {});
    } else {
      const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
  }

  function buildCategoryTabs() {
    const uniqueCategories = Array.from(new Set(allServices.map((s) => s.category).filter(Boolean)));
    // Keep "All" and "Saved", append dynamic categories from services.json
    const existingDynamic = Array.from(categoryTabs.querySelectorAll(".dynamic-cat-tab"));
    existingDynamic.forEach((el) => el.remove());

    uniqueCategories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn dynamic-cat-tab";
      btn.dataset.category = cat;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", "false");
      btn.textContent = cat;
      categoryTabs.appendChild(btn);
    });
  }

  function renderServices() {
    const query = searchInput.value.trim().toLowerCase();
    clearSearchBtn.hidden = query.length === 0;

    const filtered = allServices.filter((service) => {
      const matchesCat =
        activeCategory === "All"
          ? true
          : activeCategory === "Saved"
          ? savedIds.has(service.id)
          : service.category === activeCategory;

      const matchesQuery =
        query === "" ||
        service.title.toLowerCase().includes(query) ||
        service.category.toLowerCase().includes(query) ||
        service.desc.toLowerCase().includes(query) ||
        (service.domain || "").toLowerCase().includes(query);

      return matchesCat && matchesQuery;
    });

    servicesGrid.innerHTML = "";

    filtered.forEach((service) => {
      const card = document.createElement("article");
      card.className = "service-card";

      const isSaved = savedIds.has(service.id);
      const displayDomain = service.domain || service.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];

      card.innerHTML = `
        <div class="card-top">
          <span class="category-badge"></span>
          <div class="card-top-right">
            <span class="domain-tag"></span>
            <button type="button" class="fav-btn ${isSaved ? "saved" : ""}" title="${isSaved ? "Remove from Saved" : "Save Portal"}" aria-label="Bookmark portal">
              ${isSaved ? "★" : "☆"}
            </button>
          </div>
        </div>
        <h2 class="card-title"></h2>
        <p class="card-desc"></p>
        <div class="card-footer">
          <a class="visit-btn" target="_blank" rel="noopener noreferrer">
            Visit Portal <span aria-hidden="true">&rarr;</span>
          </a>
          <button type="button" class="share-btn" title="Share Portal on WhatsApp" aria-label="Share portal">
            📤
          </button>
        </div>
      `;

      card.querySelector(".category-badge").textContent = service.category;
      card.querySelector(".domain-tag").textContent = displayDomain;
      card.querySelector(".card-title").textContent = service.title;
      card.querySelector(".card-desc").textContent = service.desc;

      const visitLink = card.querySelector(".visit-btn");
      visitLink.href = service.url;

      card.querySelector(".fav-btn").addEventListener("click", () => toggleSavePortal(service.id));
      card.querySelector(".share-btn").addEventListener("click", () => sharePortal(service));

      servicesGrid.appendChild(card);
    });

    resultsCount.textContent =
      filtered.length === 1
        ? "Showing 1 official portal"
        : `Showing ${filtered.length} official portals`;

    if (filtered.length === 0) {
      emptyState.hidden = false;
      emptyStateMsg.textContent =
        activeCategory === "Saved"
          ? "Abhi aapne koi portal save nahi kiya hai. Kisi bhi card ke upar ☆ star dabakar save karein."
          : "No government portals matched your current search or category filter.";
    } else {
      emptyState.hidden = true;
    }
  }

  async function loadServices() {
    try {
      const res = await fetch(`services.json?v=${Date.now()}`);
      if (!res.ok) throw new Error("Failed to load services");
      allServices = await res.json();
      updateSavedCounter();
      buildCategoryTabs();
      renderServices();
    } catch {
      resultsCount.textContent = "Unable to load portals.";
    }
  }

  /* ========================================================================
     5. EVENT LISTENERS (Search, Tabs, Request Modal, PWA)
     ======================================================================== */
  searchInput.addEventListener("input", renderServices);

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    renderServices();
    searchInput.focus();
  });

  categoryTabs.addEventListener("click", (event) => {
    const clickedTab = event.target.closest(".tab-btn");
    if (!clickedTab) return;

    activeCategory = clickedTab.dataset.category || "All";
    Array.from(categoryTabs.querySelectorAll(".tab-btn")).forEach((btn) => {
      const isSelected = btn === clickedTab;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });

    renderServices();
  });

  resetFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    activeCategory = "All";
    Array.from(categoryTabs.querySelectorAll(".tab-btn")).forEach((btn) => {
      const isAll = btn.dataset.category === "All";
      btn.classList.toggle("active", isAll);
      btn.setAttribute("aria-selected", String(isAll));
    });
    renderServices();
  });

  // Request Modal
  function openModal() {
    if (!requestModal) return;
    requestModal.hidden = false;
    if (requestFeedback) requestFeedback.hidden = true;
    document.getElementById("reqPortalName")?.focus();
  }

  function closeModal() {
    if (requestModal) requestModal.hidden = true;
  }

  openRequestModalBtn?.addEventListener("click", openModal);
  footerRequestBtn?.addEventListener("click", openModal);
  closeRequestModalBtn?.addEventListener("click", closeModal);
  requestModal?.addEventListener("click", (e) => {
    if (e.target === requestModal) closeModal();
  });

  portalRequestForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("reqPortalName").value.trim();
    const url = document.getElementById("reqPortalUrl").value.trim() || "Not provided";
    const category = document.getElementById("reqPortalCategory").value.trim() || "General Services";

    const issueTitle = encodeURIComponent(`[Portal Request] ${name}`);
    const issueBody = encodeURIComponent(
      `Portal Name: ${name}\nOfficial URL: ${url}\nCategory: ${category}`
    );

    window.open(`https://github.com/utsavophs/oneclicknagrik/issues/new?title=${issueTitle}&body=${issueBody}`, "_blank", "noopener,noreferrer");
    if (requestFeedback) {
      requestFeedback.textContent = "GitHub par request khul gayi hai! Wahan 'Submit new issue' dabayein.";
      requestFeedback.hidden = false;
    }
  });

  copyRequestBtn?.addEventListener("click", async () => {
    const name = document.getElementById("reqPortalName").value.trim();
    const url = document.getElementById("reqPortalUrl").value.trim() || "N/A";
    const category = document.getElementById("reqPortalCategory").value.trim();
    if (!name) return;

    const text = `Portal Request: ${name} | URL: ${url} | Category: ${category}`;
    try {
      await navigator.clipboard.writeText(text);
      requestFeedback.textContent = "Details copy ho gayi hain!";
      requestFeedback.hidden = false;
    } catch {
      requestFeedback.textContent = text;
      requestFeedback.hidden = false;
    }
  });

  // PWA Service Worker & Install
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installAppBtn) installAppBtn.hidden = false;
  });

  installAppBtn?.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    installAppBtn.hidden = true;
  });

  // Boot
  loadSiteConfig();
  loadNotifications();
  loadServices();
});
