/**
 * OneClickNagrik — Dynamic Portals, Required Docs Popup, Hindi/English Toggle & PWA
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

  const announcementBar = document.getElementById("announcementBar");
  const announcementLink = document.getElementById("announcementLink");
  const siteTagline = document.getElementById("siteTagline");
  const creatorCreditLine = document.getElementById("creatorCreditLine");
  const maintenanceOverlay = document.getElementById("maintenanceOverlay");
  const maintenanceText = document.getElementById("maintenanceText");

  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = themeToggleBtn?.querySelector(".theme-label");

  const langToggleBtn = document.getElementById("langToggleBtn");
  const langLabel = document.getElementById("langLabel");
  let currentLang = localStorage.getItem("oneclicknagrik_lang") || "en";

  const categoryHiMap = {
    "Identity": "पहचान पत्र (Identity)",
    "Digital Documents": "डिजिटल दस्तावेज़",
    "Travel & ID": "यात्रा और पासपोर्ट",
    "Transport": "परिवहन (Transport)",
    "Tax & Finance": "टैक्स और वित्त",
    "General Services": "सामान्य सेवाएं",
    "MP State Services": "मध्य प्रदेश सेवाएं"
  };

  const i18nStrings = {
    en: {
      verified: "Verified Directory",
      searchPlaceholder: "Search Aadhaar, Voter ID, Passport, EPFO, GST...",
      navPortals: "1. Portals",
      navPhotoTools: "2. Photo Studio (6)",
      navPdfTools: "3. PDF & Doc Studio (6)",
      tabAll: "All",
      tabSaved: "Saved",
      cardPhotoStudioTitle: "Page 2: Photo & Print Studio (6 Tools)",
      cardPhotoStudioSub: "12 Photo Sheet (4x6/A4), KB Resize, White/Blue/Red BG, Crop, Naam+Date",
      cardPdfStudioTitle: "Page 3: PDF & Doc Studio (6 Tools)",
      cardPdfStudioSub: "Aadhaar Front+Back A4, PDF Unlock, Compress, Merge, 200 DPI, Age Calc",
      helplineTitle: "Emergency Helplines",
      helplineSub: "112 • 108 • 1930 Cyber • 139 Rail",
      notifHeading: "Latest Updates & Sarkari Alerts",
      officialNote: "Tap 'Docs 📋' on any card to see required documents",
      reqPortalBtn: "+ Request a Portal",
      visitBtn: "Visit Portal",
      docsBtn: "Docs 📋",
      noServicesTitle: "No services found",
      showAllBtn: "Show All Services"
    },
    hi: {
      verified: "सत्यापित निर्देशिका",
      searchPlaceholder: "आधार, वोटर ID, पासपोर्ट, EPFO, GST खोजें...",
      navPortals: "1. सरकारी पोर्टल",
      navPhotoTools: "2. फोटो स्टूडियो (6)",
      navPdfTools: "3. PDF और डॉक स्टूडियो (6)",
      tabAll: "सभी",
      tabSaved: "सेव किए गए",
      cardPhotoStudioTitle: "पेज 2: फोटो और प्रिंट स्टूडियो (6 टूल्स)",
      cardPhotoStudioSub: "12 फोटो शीट (4x6/A4), KB रिसाइज़, White/Blue/Red BG, क्रॉप, नाम+तारीख",
      cardPdfStudioTitle: "पेज 3: PDF और डॉक्यूमेंट स्टूडियो (6 टूल्स)",
      cardPdfStudioSub: "आधार Front+Back A4, PDF अनलॉक, कम्प्रेस, मर्ज, आयु कैलकुलेटर",
      helplineTitle: "आपातकालीन हेल्पलाइन",
      helplineSub: "112 • 108 • 1930 साइबर • 139 रेल",
      notifHeading: "ताज़ा अपडेट और सरकारी अलर्ट",
      officialNote: "ज़रूरी दस्तावेज़ देखने के लिए 'Docs 📋' दबाएं",
      reqPortalBtn: "+ नया पोर्टल जोड़ें",
      visitBtn: "पोर्टल खोलें",
      docsBtn: "दस्तावेज़ 📋",
      noServicesTitle: "कोई सेवा नहीं मिली",
      showAllBtn: "सभी सेवाएं दिखाएं"
    }
  };

  function applyLanguage(lang) {
    currentLang = lang;
    localStorage.setItem("oneclicknagrik_lang", lang);
    const dict = i18nStrings[lang] || i18nStrings.en;
    if (langLabel) langLabel.textContent = lang === "en" ? "हिंदी" : "EN";
    if (searchInput) searchInput.placeholder = dict.searchPlaceholder;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    if (allServices.length > 0) {
      buildCategoryTabs();
      renderServices();
    }
  }

  langToggleBtn?.addEventListener("click", () => {
    applyLanguage(currentLang === "en" ? "hi" : "en");
  });

  const docsModal = document.getElementById("docsModal");
  const docsModalTitle = document.getElementById("docsModalTitle");
  const docsModalSubtitle = document.getElementById("docsModalSubtitle");
  const docsChecklist = document.getElementById("docsChecklist");
  const docsProceedLink = document.getElementById("docsProceedLink");
  const copyDocsBtn = document.getElementById("copyDocsBtn");
  const docsCopyFeedback = document.getElementById("docsCopyFeedback");
  const closeDocsModalBtn = document.getElementById("closeDocsModalBtn");

  const requestModal = document.getElementById("requestModal");
  const openRequestModalBtn = document.getElementById("openRequestModalBtn");
  const footerRequestBtn = document.getElementById("footerRequestBtn");
  const closeRequestModalBtn = document.getElementById("closeRequestModalBtn");
  const portalRequestForm = document.getElementById("portalRequestForm");
  const copyRequestBtn = document.getElementById("copyRequestBtn");
  const requestFeedback = document.getElementById("requestFeedback");

  const helplineModal = document.getElementById("helplineModal");
  const openHelplineModalBtn = document.getElementById("openHelplineModalBtn");
  const closeHelplineModalBtn = document.getElementById("closeHelplineModalBtn");

  const installAppBtn = document.getElementById("installAppBtn");
  let deferredPrompt = null;

  let allServices = [];
  let activeCategory = "All";
  let savedIds = new Set(JSON.parse(localStorage.getItem("oneclicknagrik_saved") || "[]"));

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

  async function loadSiteConfig() {
    try {
      const res = await fetch(`site-config.json?v=${Date.now()}`);
      if (!res.ok) return;
      const cfg = await res.json();
      if (cfg.tagline && siteTagline) siteTagline.textContent = cfg.tagline;
      if (cfg.creatorCredit && creatorCreditLine) creatorCreditLine.textContent = cfg.creatorCredit;
      if (cfg.announcement && cfg.announcement.enabled && cfg.announcement.text && announcementBar && announcementLink) {
        announcementLink.textContent = cfg.announcement.text;
        announcementLink.href = cfg.announcement.link || "#";
        announcementBar.hidden = false;
      }
      if (cfg.showNotifications === false && notificationSection) notificationSection.hidden = true;
      if (cfg.maintenanceMode && maintenanceOverlay) {
        if (cfg.maintenanceMessage && maintenanceText) maintenanceText.textContent = cfg.maintenanceMessage;
        maintenanceOverlay.hidden = false;
      }
    } catch {}
  }

  async function loadNotifications() {
    if (!newsList) return;
    try {
      const response = await fetch(`news.json?v=${Date.now()}`);
      if (!response.ok) throw new Error("Failed");
      const items = await response.json();
      newsList.innerHTML = "";
      if (!Array.isArray(items) || items.length === 0) {
        newsList.innerHTML = `<li class="notif-loading">Abhi koi naya update uplabdh nahi hai.</li>`;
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
          if (url.startsWith("http")) { anchor.target = "_blank"; anchor.rel = "noopener noreferrer"; }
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

  function openDocsModal(service) {
    if (!docsModal) return;
    docsModalTitle.textContent = `📋 ${service.title}`;
    docsModalSubtitle.textContent =
      currentLang === "hi"
        ? "इस पोर्टल पर आवेदन या सेवा के लिए ये दस्तावेज़ साथ रखें:"
        : "Keep these documents/details ready before visiting this portal:";

    docsChecklist.innerHTML = "";
    const docs = Array.isArray(service.requiredDocs) && service.requiredDocs.length > 0
      ? service.requiredDocs
      : ["Aadhaar Card / Valid ID Proof", "Registered Mobile Number for OTP"];

    docs.forEach((docText) => {
      const li = document.createElement("li");
      li.textContent = `✅ ${docText}`;
      docsChecklist.appendChild(li);
    });

    docsProceedLink.href = service.url;
    docsCopyFeedback.hidden = true;
    copyDocsBtn.onclick = async () => {
      const copyStr = `${service.title} — Required Documents:\n` + docs.map((d) => `• ${d}`).join("\n") + `\nLink: ${service.url}`;
      try {
        await navigator.clipboard.writeText(copyStr);
        docsCopyFeedback.textContent = "Checklist copy ho gayi hai!";
      } catch {
        docsCopyFeedback.textContent = "Copied!";
      }
      docsCopyFeedback.hidden = false;
    };

    docsModal.hidden = false;
  }

  closeDocsModalBtn?.addEventListener("click", () => { if (docsModal) docsModal.hidden = true; });
  docsModal?.addEventListener("click", (e) => { if (e.target === docsModal) docsModal.hidden = true; });

  function updateSavedCounter() {
    if (savedCountEl) savedCountEl.textContent = String(savedIds.size);
  }

  function toggleSavePortal(id) {
    if (savedIds.has(id)) savedIds.delete(id);
    else savedIds.add(id);
    localStorage.setItem("oneclicknagrik_saved", JSON.stringify(Array.from(savedIds)));
    updateSavedCounter();
    renderServices();
  }

  function sharePortal(service) {
    const shareText = `${service.title} — Official Government Portal: ${service.url} (via OneClickNagrik)`;
    if (navigator.share) {
      navigator.share({ title: service.title, text: shareText, url: service.url }).catch(() => {});
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`, "_blank", "noopener,noreferrer");
    }
  }

  function buildCategoryTabs() {
    const uniqueCategories = Array.from(new Set(allServices.map((s) => s.category).filter(Boolean)));
    categoryTabs.querySelectorAll(".dynamic-cat-tab").forEach((el) => el.remove());

    uniqueCategories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tab-btn dynamic-cat-tab";
      if (activeCategory === cat) btn.classList.add("active");
      btn.dataset.category = cat;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(activeCategory === cat));
      btn.textContent = currentLang === "hi" && categoryHiMap[cat] ? categoryHiMap[cat] : cat;
      categoryTabs.appendChild(btn);
    });
  }

  function renderServices() {
    const query = searchInput.value.trim().toLowerCase();
    clearSearchBtn.hidden = query.length === 0;
    const dict = i18nStrings[currentLang] || i18nStrings.en;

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
        (service.desc_hi || "").toLowerCase().includes(query) ||
        (service.domain || "").toLowerCase().includes(query);

      return matchesCat && matchesQuery;
    });

    servicesGrid.innerHTML = "";

    filtered.forEach((service) => {
      const card = document.createElement("article");
      card.className = "service-card";

      const isSaved = savedIds.has(service.id);
      const displayDomain = service.domain || service.url.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
      const displayCat = currentLang === "hi" && categoryHiMap[service.category] ? categoryHiMap[service.category] : service.category;
      const displayDesc = currentLang === "hi" && service.desc_hi ? service.desc_hi : service.desc;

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
            ${dict.visitBtn} <span aria-hidden="true">&rarr;</span>
          </a>
          <button type="button" class="docs-btn" title="Required Documents Checklist">${dict.docsBtn}</button>
          <button type="button" class="share-btn" title="Share Portal on WhatsApp" aria-label="Share portal">📤</button>
        </div>
      `;

      card.querySelector(".category-badge").textContent = displayCat;
      card.querySelector(".domain-tag").textContent = displayDomain;
      card.querySelector(".card-title").textContent = service.title;
      card.querySelector(".card-desc").textContent = displayDesc;
      card.querySelector(".visit-btn").href = service.url;
      card.querySelector(".fav-btn").addEventListener("click", () => toggleSavePortal(service.id));
      card.querySelector(".docs-btn").addEventListener("click", () => openDocsModal(service));
      card.querySelector(".share-btn").addEventListener("click", () => sharePortal(service));

      servicesGrid.appendChild(card);
    });

    resultsCount.textContent =
      currentLang === "hi"
        ? `${filtered.length} आधिकारिक पोर्टल दिखाए जा रहे हैं`
        : filtered.length === 1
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
      if (!res.ok) throw new Error("Failed");
      allServices = await res.json();
      updateSavedCounter();
      buildCategoryTabs();
      renderServices();
    } catch {
      resultsCount.textContent = "Unable to load portals.";
    }
  }

  searchInput.addEventListener("input", renderServices);
  clearSearchBtn.addEventListener("click", () => { searchInput.value = ""; renderServices(); searchInput.focus(); });

  categoryTabs.addEventListener("click", (event) => {
    const clickedTab = event.target.closest("button.tab-btn");
    if (!clickedTab) return;
    activeCategory = clickedTab.dataset.category || "All";
    Array.from(categoryTabs.querySelectorAll("button.tab-btn")).forEach((btn) => {
      const isSelected = btn === clickedTab;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });
    renderServices();
  });

  resetFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    activeCategory = "All";
    Array.from(categoryTabs.querySelectorAll("button.tab-btn")).forEach((btn) => {
      const isAll = btn.dataset.category === "All";
      btn.classList.toggle("active", isAll);
      btn.setAttribute("aria-selected", String(isAll));
    });
    renderServices();
  });

  openHelplineModalBtn?.addEventListener("click", () => { if (helplineModal) helplineModal.hidden = false; });
  closeHelplineModalBtn?.addEventListener("click", () => { if (helplineModal) helplineModal.hidden = true; });
  helplineModal?.addEventListener("click", (e) => { if (e.target === helplineModal) helplineModal.hidden = true; });

  function openModal() { if (requestModal) { requestModal.hidden = false; if (requestFeedback) requestFeedback.hidden = true; } }
  function closeModal() { if (requestModal) requestModal.hidden = true; }
  openRequestModalBtn?.addEventListener("click", openModal);
  footerRequestBtn?.addEventListener("click", openModal);
  closeRequestModalBtn?.addEventListener("click", closeModal);
  requestModal?.addEventListener("click", (e) => { if (e.target === requestModal) closeModal(); });

  portalRequestForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("reqPortalName").value.trim();
    const url = document.getElementById("reqPortalUrl").value.trim() || "Not provided";
    const category = document.getElementById("reqPortalCategory").value.trim() || "General Services";
    const issueTitle = encodeURIComponent(`[Portal Request] ${name}`);
    const issueBody = encodeURIComponent(`Portal Name: ${name}\nOfficial URL: ${url}\nCategory: ${category}`);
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
    try { await navigator.clipboard.writeText(text); requestFeedback.textContent = "Details copy ho gayi hain!"; }
    catch { requestFeedback.textContent = text; }
    requestFeedback.hidden = false;
  });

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

  applyLanguage(currentLang);
  loadSiteConfig();
  loadNotifications();
  loadServices();
});
