/**
 * OneClickNagrik — Live Search, Category Filtering & Notification Loader
 * Pure vanilla JavaScript (no external dependencies).
 */

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  const categoryTabs = document.getElementById("categoryTabs");
  const tabButtons = Array.from(categoryTabs.querySelectorAll(".tab-btn"));
  const serviceCards = Array.from(document.querySelectorAll(".service-card"));
  const resultsCount = document.getElementById("resultsCount");
  const emptyState = document.getElementById("emptyState");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const newsList = document.getElementById("newsList");

  let activeCategory = "All";

  /**
   * Loads latest alerts/updates from news.json safely without innerHTML XSS risks.
   */
  async function loadNotifications() {
    if (!newsList) return;

    try {
      const response = await fetch(`news.json?v=${Date.now()}`);
      if (!response.ok) throw new Error("Failed to fetch news.json");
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

        // Tag pill
        const tagSpan = document.createElement("span");
        const rawTag = (item.tag || "INFO").trim();
        tagSpan.className = "notif-tag";
        if (rawTag.toLowerCase() === "new") tagSpan.classList.add("tag-new");
        if (rawTag.toLowerCase() === "alert") tagSpan.classList.add("tag-alert");
        tagSpan.textContent = rawTag;
        li.appendChild(tagSpan);

        // Title (Clickable link if URL provided, otherwise plain text)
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

        // Date pill
        if (item.date) {
          const dateSpan = document.createElement("span");
          dateSpan.className = "notif-date";
          dateSpan.textContent = item.date.trim();
          li.appendChild(dateSpan);
        }

        newsList.appendChild(li);
      });
    } catch (err) {
      newsList.innerHTML = "";
      const errLi = document.createElement("li");
      errLi.className = "notif-loading";
      errLi.textContent = "Abhi koi naya update uplabdh nahi hai.";
      newsList.appendChild(errLi);
    }
  }

  /**
   * Filters service cards based on the active category tab and live search text.
   * Matches against card title, category, or description.
   */
  function filterServices() {
    const query = searchInput.value.trim().toLowerCase();
    clearSearchBtn.hidden = query.length === 0;

    let visibleCount = 0;

    serviceCards.forEach((card) => {
      const category = (card.dataset.category || "").trim();
      const title = (card.querySelector(".card-title")?.textContent || "").toLowerCase();
      const badge = (card.querySelector(".category-badge")?.textContent || "").toLowerCase();
      const desc = (card.querySelector(".card-desc")?.textContent || "").toLowerCase();

      const matchesCategory = activeCategory === "All" || category === activeCategory;
      const matchesSearch =
        query === "" ||
        title.includes(query) ||
        badge.includes(query) ||
        desc.includes(query);

      const isVisible = matchesCategory && matchesSearch;
      card.hidden = !isVisible;

      if (isVisible) {
        visibleCount += 1;
      }
    });

    // Update live count & toggle "No services found" state
    resultsCount.textContent =
      visibleCount === 1
        ? "Showing 1 official portal"
        : `Showing ${visibleCount} official portals`;

    emptyState.hidden = visibleCount > 0;
  }

  // Real-time search filtering as the user types
  searchInput.addEventListener("input", filterServices);

  // Clear search button handler
  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    filterServices();
    searchInput.focus();
  });

  // Category tab click handler
  categoryTabs.addEventListener("click", (event) => {
    const clickedTab = event.target.closest(".tab-btn");
    if (!clickedTab) return;

    activeCategory = clickedTab.dataset.category || "All";

    tabButtons.forEach((btn) => {
      const isSelected = btn === clickedTab;
      btn.classList.toggle("active", isSelected);
      btn.setAttribute("aria-selected", String(isSelected));
    });

    filterServices();
  });

  // Reset all filters from the empty state
  resetFiltersBtn.addEventListener("click", () => {
    searchInput.value = "";
    activeCategory = "All";

    tabButtons.forEach((btn) => {
      const isAll = btn.dataset.category === "All";
      btn.classList.toggle("active", isAll);
      btn.setAttribute("aria-selected", String(isAll));
    });

    filterServices();
  });

  // Initial load
  loadNotifications();
  filterServices();
});
