(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);

  const state = {
    events: [],
    filtered: [],
    selectedId: null,
    area: "all",
    query: "",
    genre: "all",
    dateFrom: "",
    dateTo: "",
    preferences: ["Indie Pop", "Indie Rock", "Alternative Rock"],
    map: null,
    markers: new Map(),
    activePopup: null
  };

  const els = {
    list: $("#event-list"),
    count: $("#event-count"),
    mapCount: $("#map-count"),
    search: $("#search-input"),
    genre: $("#genre-filter"),
    dateFrom: $("#date-from"),
    dateTo: $("#date-to"),
    notice: $("#data-notice"),
    connection: $("#connection-status"),
    detail: $("#detail-panel"),
    preferences: $("#preferences-panel"),
    preferencesToggle: $("#preferences-toggle"),
    refresh: $("#refresh-button")
  };

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    }[character]));
  }

  function formatDate(date, time) {
    if (!date) return "Date to be announced";
    const parsed = new Date(`${date}T${time || "12:00:00"}`);
    if (Number.isNaN(parsed.getTime())) return date;
    return new Intl.DateTimeFormat("en-CA", {
      weekday: "short", month: "short", day: "numeric", year: "numeric"
    }).format(parsed);
  }

  function formatTime(time) {
    if (!time) return "";
    const [hours, minutes] = time.split(":").map(Number);
    if (!Number.isFinite(hours)) return time;
    const date = new Date();
    date.setHours(hours, minutes || 0, 0, 0);
    return new Intl.DateTimeFormat("en-CA", {
      hour: "numeric", minute: "2-digit"
    }).format(date);
  }

  function scoreEvent(event) {
    const genre = (event.genre || "").toLowerCase();
    const selected = state.preferences.map((item) => item.toLowerCase());
    if (!selected.length) return 65;

    const match = selected.some((preference) =>
      genre === preference ||
      genre.includes(preference) ||
      preference.includes(genre)
    );

    return match ? 92 : 72;
  }

  function isThisWeekend(dateString) {
    if (!dateString) return false;
    const eventDate = new Date(`${dateString}T12:00:00`);
    if (Number.isNaN(eventDate.getTime())) return false;

    const now = new Date();
    const daysUntilSaturday = (6 - now.getDay() + 7) % 7;
    const saturday = new Date(now);
    saturday.setDate(now.getDate() + daysUntilSaturday);
    saturday.setHours(0, 0, 0, 0);

    const monday = new Date(saturday);
    monday.setDate(saturday.getDate() + 2);
    monday.setHours(23, 59, 59, 999);

    return eventDate >= saturday && eventDate <= monday;
  }

  function applyFilters() {
    const query = state.query.toLowerCase();

    state.filtered = state.events
      .filter((event) => {
        const matchesArea = state.area === "all" ||
          (state.area === "weekend"
            ? isThisWeekend(event.date)
            : event.area === state.area);

        const matchesGenre = state.genre === "all" ||
          (event.genre || "").toLowerCase() === state.genre.toLowerCase();

        const searchable = [
          event.artist, event.name, event.venue,
          event.address, event.neighbourhood, event.genre
        ].join(" ").toLowerCase();

        const matchesSearch = searchable.includes(query);
        const matchesFrom = !state.dateFrom || event.date >= state.dateFrom;
        const matchesTo = !state.dateTo || event.date <= state.dateTo;

        return matchesArea && matchesGenre && matchesSearch && matchesFrom && matchesTo;
      })
      .sort((a, b) => b.matchScore - a.matchScore || a.date.localeCompare(b.date));

    if (!state.filtered.some((event) => event.id === state.selectedId)) {
      state.selectedId = state.filtered[0]?.id ?? null;
    }

    closeActivePopup();
    render();
  }

  function render() {
    els.count.textContent = `${state.filtered.length} ${state.filtered.length === 1 ? "show" : "shows"}`;
    els.mapCount.textContent = `${state.filtered.length} event locations`;

    if (!state.filtered.length) {
      els.list.innerHTML = `
        <div class="empty-state">
          <strong>No concerts match these filters</strong>
          <p>Try another area, genre or date range.</p>
          <button class="text-button" type="button" id="empty-clear">Clear filters</button>
        </div>`;
      $("#empty-clear")?.addEventListener("click", clearFilters);
    } else {
      els.list.innerHTML = state.filtered.map((event) => {
        const selected = event.id === state.selectedId;
        return `
          <button class="event-card ${selected ? "selected" : ""}" type="button"
                  data-event-id="${escapeHtml(event.id)}" aria-pressed="${selected}">
            <span class="event-main">
              <span class="event-title-row">
                <span class="event-title">${escapeHtml(event.artist || event.name)}</span>
                <span class="match-badge">${event.matchScore}% taste match</span>
              </span>
              <span class="event-venue">${escapeHtml(event.venue)} <span>·</span> ${escapeHtml(event.neighbourhood || event.area)}</span>
              <span class="event-meta">${escapeHtml(formatDate(event.date, event.time))} <span>·</span> ${escapeHtml(event.genre)}</span>
            </span>
            <span class="event-arrow" aria-hidden="true">↗</span>
          </button>`;
      }).join("");

      els.list.querySelectorAll(".event-card").forEach((card) => {
        card.addEventListener("click", () => selectEvent(card.dataset.eventId, true));
      });
    }

    renderDetail();
    updateMarkers();
  }

  function renderDetail() {
    const event = state.filtered.find((item) => item.id === state.selectedId);
    if (!event) {
      els.detail.innerHTML = `
        <div class="detail-empty">
          <span class="detail-symbol">♫</span>
          <div><strong>Select a concert</strong><p>Choose an event card or map marker to explore its details.</p></div>
        </div>`;
      return;
    }

    const ticketUrl = safeExternalUrl(event.ticketUrl, "https://www.ticketmaster.ca/");
    const mapsUrl = safeExternalUrl(
      event.mapsUrl,
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.latitude + "," + event.longitude)}`
    );

    els.detail.innerHTML = `
      <div class="detail-content">
        <div class="detail-left">
          <div class="detail-symbol detail-art" aria-hidden="true"><span class="detail-art-orbit"></span><span>R.</span></div>
          <div class="detail-copy">
            <div class="detail-kicker">${escapeHtml(event.genre)} · ${escapeHtml(event.neighbourhood)}</div>
            <h2>${escapeHtml(event.artist || event.name)}</h2>
            <p>${escapeHtml(event.venue)} · ${escapeHtml(event.address)}</p>
            <p>${escapeHtml(formatDate(event.date, event.time))}${event.time ? " · " + escapeHtml(formatTime(event.time)) : ""}</p>
            <div class="detail-badges">
              <span class="match-badge">${event.matchScore}% taste match</span>
              <span class="data-tag">${escapeHtml(event.neighbourhood || "Toronto")}</span>
            </div>
            <div class="match-explain">Tuned to your taste: ${escapeHtml(state.preferences.join(", ") || "all genres")}.</div>
          </div>
        </div>
        <div class="detail-actions">
          <a class="ticket-link" href="${escapeHtml(ticketUrl)}" target="_blank" rel="noopener noreferrer">Search ticket listings ↗</a>
          <a class="secondary-link" href="${escapeHtml(mapsUrl)}" target="_blank" rel="noopener noreferrer">Venue directions ↗</a>
        </div>
      </div>`;
  }

  function safeExternalUrl(value, fallback) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === "https:" ? parsed.href : fallback;
    } catch {
      return fallback;
    }
  }

  function initMap() {
    if (!window.maplibregl) {
      $("#map").innerHTML = `<div class="map-error">The map could not load right now. Check your connection and refresh.</div>`;
      return;
    }

    state.map = new maplibregl.Map({
      container: "map",
      style: "https://tiles.openfreemap.org/styles/dark",
      center: [-79.3832, 43.6532],
      zoom: 11,
      attributionControl: true
    });

    state.map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "bottom-right"
    );

    window.addEventListener("resize", () => state.map?.resize());
    requestAnimationFrame(() => state.map?.resize());
  }

  function closeActivePopup() {
    if (state.activePopup) {
      state.activePopup.remove();
      state.activePopup = null;
    }
  }

  function openPopupForEvent(event) {
    if (!state.map || !event) return;
    const lng = Number(event.longitude);
    const lat = Number(event.latitude);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;

    closeActivePopup();
    state.activePopup = new maplibregl.Popup({
      offset: 16,
      closeButton: true,
      closeOnClick: false,
      className: "resonance-popup"
    })
      .setLngLat([lng, lat])
      .setHTML(`
        <div class="map-popup">
          <strong>${escapeHtml(event.artist)}</strong>
          <span>${escapeHtml(event.venue)}</span>
          <small>${escapeHtml(formatDate(event.date, event.time))}</small>
        </div>`)
      .addTo(state.map);
  }

  function updateMarkers() {
    if (!state.map) return;

    state.markers.forEach((entry) => entry.marker.remove());
    state.markers.clear();

    state.filtered.forEach((event) => {
      const latitude = Number(event.latitude);
      const longitude = Number(event.longitude);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return;

      const isActive = event.id === state.selectedId;
      const el = document.createElement("button");
      el.type = "button";
      el.className = "map-marker-btn";
      el.setAttribute("aria-label", `${event.artist} at ${event.venue}`);
      el.title = `${event.artist} at ${event.venue}`;
      el.innerHTML = `<span class="custom-pin ${isActive ? "active" : ""}"></span>`;

      el.addEventListener("click", (domEvent) => {
        domEvent.stopPropagation();
        selectEvent(event.id, false);
      });

      const marker = new maplibregl.Marker({ element: el, anchor: "center" })
        .setLngLat([longitude, latitude])
        .addTo(state.map);

      if (isActive) {
        marker.getElement().style.zIndex = "3";
      }

      state.markers.set(event.id, { marker, el });
    });
  }

  function selectEvent(id, moveMap) {
    state.selectedId = id;
    render();

    const event = state.filtered.find((item) => item.id === id);
    if (!event || !state.map) return;

    const lng = Number(event.longitude);
    const lat = Number(event.latitude);
    if (!Number.isFinite(lng) || !Number.isFinite(lat)) return;

    if (moveMap) {
      state.map.flyTo({
        center: [lng, lat],
        zoom: 14,
        duration: 550,
        essential: true
      });
    }

    openPopupForEvent(event);
  }

  function populateGenres() {
    const currentValue = state.genre;
    const genres = [...new Set(state.events.map((event) => event.genre).filter(Boolean))].sort();

    els.genre.innerHTML =
      `<option value="all">All genres</option>` +
      genres.map((genre) =>
        `<option value="${escapeHtml(genre)}">${escapeHtml(genre)}</option>`
      ).join("");

    els.genre.value = genres.includes(currentValue) ? currentValue : "all";
  }

  function clearFilters() {
    state.area = "all";
    state.query = "";
    state.genre = "all";
    state.dateFrom = "";
    state.dateTo = "";

    els.search.value = "";
    els.genre.value = "all";
    els.dateFrom.value = "";
    els.dateTo.value = "";

    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.filter === "all");
    });

    applyFilters();
  }

  async function loadEvents() {
    els.refresh.disabled = true;
    els.notice.className = "data-notice";
    els.notice.textContent = "Loading upcoming Toronto shows…";
    els.list.innerHTML = `<div class="loading-state"><span class="spinner"></span>Loading Toronto gigs…</div>`;

    try {
      const response = await fetch("api/events.php", {
        headers: { "Accept": "application/json" },
        cache: "no-store"
      });

      const payload = await response.json();
      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "The concert lineup could not be loaded.");
      }

      state.events = (payload.events || []).map((event) => ({
        ...event,
        matchScore: scoreEvent(event)
      }));

      state.selectedId = state.events[0]?.id ?? null;
      populateGenres();

      els.connection.className = "connection-pill demo";
      els.connection.innerHTML = "<i></i> Toronto live";

      els.notice.className = "data-notice";
      els.notice.textContent = `${payload.total} upcoming shows across Toronto venues — tuned to your taste.`;

      applyFilters();
      fitMapToEvents();

    } catch (error) {
      console.error("Resonance data error:", error);
      els.connection.className = "connection-pill error";
      els.connection.innerHTML = "<i></i> Lineup unavailable";
      els.notice.className = "data-notice error";
      els.notice.textContent = "Unable to load tonight's lineup. Please refresh and try again.";
      els.list.innerHTML = `
        <div class="empty-state">
          <strong>Unable to load shows</strong>
          <p>Please check your connection and try again.</p>
          <button class="text-button" type="button" id="retry-button">Try again</button>
        </div>`;
      $("#retry-button")?.addEventListener("click", loadEvents);
    } finally {
      els.refresh.disabled = false;
    }
  }

  function fitMapToEvents() {
    if (!state.map || !state.events.length) return;
    const points = state.events
      .filter((event) => Number.isFinite(Number(event.latitude)) && Number.isFinite(Number(event.longitude)))
      .map((event) => [Number(event.longitude), Number(event.latitude)]);

    if (points.length > 1) {
      const bounds = new maplibregl.LngLatBounds(points[0], points[0]);
      points.forEach((pt) => bounds.extend(pt));
      state.map.fitBounds(bounds, { padding: 48, maxZoom: 12, duration: 500 });
    } else if (points.length === 1) {
      state.map.flyTo({ center: points[0], zoom: 13, duration: 500 });
    }
  }

  document.querySelectorAll(".nav-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".nav-tab").forEach((item) => {
        item.classList.toggle("active", item === tab);
      });
      state.area = tab.dataset.filter;
      applyFilters();
    });
  });

  els.search.addEventListener("input", (event) => {
    state.query = event.target.value.trim();
    applyFilters();
  });

  els.genre.addEventListener("change", (event) => {
    state.genre = event.target.value;
    applyFilters();
  });

  els.dateFrom.addEventListener("change", (event) => {
    state.dateFrom = event.target.value;
    applyFilters();
  });

  els.dateTo.addEventListener("change", (event) => {
    state.dateTo = event.target.value;
    applyFilters();
  });

  $("#clear-filters").addEventListener("click", clearFilters);
  els.refresh.addEventListener("click", loadEvents);

  els.preferencesToggle.addEventListener("click", () => {
    const isHidden = els.preferences.classList.toggle("hidden");
    els.preferencesToggle.setAttribute("aria-expanded", String(!isHidden));
  });

  $("#preference-chips").addEventListener("click", (event) => {
    const button = event.target.closest("[data-genre]");
    if (!button) return;

    button.classList.toggle("selected");
    state.preferences = [...document.querySelectorAll(".genre-chip.selected")]
      .map((chip) => chip.dataset.genre);

    state.events = state.events.map((item) => ({
      ...item,
      matchScore: scoreEvent(item)
    }));

    applyFilters();
  });

  initMap();
  loadEvents();
})();
