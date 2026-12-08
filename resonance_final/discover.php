<?php
declare(strict_types=1);
$appName = 'Resonance';
$activePage = 'discover';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#080d0c">
  <meta name="description" content="Discover Toronto concerts through music taste, neighbourhoods and an interactive gig map.">
  <title><?= htmlspecialchars($appName, ENT_QUOTES, 'UTF-8') ?> — Toronto Live Music</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css">
  <link rel="stylesheet" href="assets/css/style.css">
  <link rel="stylesheet" href="assets/css/discover-brand.css">
  <link rel="stylesheet" href="assets/css/discover-fix.css">
  <link rel="stylesheet" href="assets/css/header.css">
</head>
<body class="discover-page">
  <div class="grain" aria-hidden="true"></div>
  <canvas id="soundfield" aria-hidden="true"></canvas>

  <?php require __DIR__ . '/includes/header.php'; ?>

  <div class="app-shell">
    <main class="workspace">
      <section class="feed-panel glass-card" aria-labelledby="feed-title">
        <div class="feed-heading">
          <div>
            <p class="eyebrow">TORONTO / LIVE MUSIC</p>
            <h1 id="feed-title">Find your <em>frequency.</em></h1>
            <p class="muted">A different way into the city’s live music scene.</p>
          </div>
          <span class="count-pill" id="event-count">Loading…</span>
        </div>

        <nav class="nav-tabs area-tabs" aria-label="Filter concerts by area">
          <button class="nav-tab active" type="button" data-filter="all">All gigs</button>
          <button class="nav-tab" type="button" data-filter="west">West End</button>
          <button class="nav-tab" type="button" data-filter="downtown">Downtown</button>
          <button class="nav-tab" type="button" data-filter="east">East End</button>
          <button class="nav-tab" type="button" data-filter="weekend">This weekend</button>
        </nav>

        <div class="search-row">
          <label class="search-box">
            <span aria-hidden="true">⌕</span>
            <input id="search-input" type="search" placeholder="Search artists, venues or genres…" autocomplete="off">
          </label>
          <label class="select-wrap">
            <span class="sr-only">Filter by genre</span>
            <select id="genre-filter" aria-label="Filter by genre">
              <option value="all">All genres</option>
            </select>
          </label>
        </div>

        <div class="date-filter-row">
          <label>From <input id="date-from" type="date" aria-label="Start date"></label>
          <label>To <input id="date-to" type="date" aria-label="End date"></label>
          <button class="clear-filters" type="button" id="clear-filters">Clear</button>
        </div>

        <div class="profile-strip">
          <div class="profile-icon">♫</div>
          <div class="profile-copy">
            <strong>Indie / Alternative listener</strong>
            <span>Tailored to your sound · no account needed</span>
          </div>
          <button class="text-button" type="button" id="preferences-toggle" aria-expanded="false">Edit taste</button>
        </div>

        <div class="preferences-panel hidden" id="preferences-panel">
          <p class="eyebrow">YOUR MUSIC TASTE</p>
          <div class="genre-chips" id="preference-chips">
            <button class="genre-chip selected" type="button" data-genre="Indie Pop">Indie Pop</button>
            <button class="genre-chip selected" type="button" data-genre="Indie Rock">Indie Rock</button>
            <button class="genre-chip selected" type="button" data-genre="Alternative Rock">Alternative Rock</button>
            <button class="genre-chip" type="button" data-genre="Synthwave">Synthwave</button>
            <button class="genre-chip" type="button" data-genre="Electronic">Electronic</button>
            <button class="genre-chip" type="button" data-genre="Psychedelic Soul">Psychedelic Soul</button>
            <button class="genre-chip" type="button" data-genre="R&amp;B">R&amp;B</button>
            <button class="genre-chip" type="button" data-genre="Hip-Hop">Hip-Hop</button>
          </div>
          <p class="tiny muted">Select genres you love to tune your recommendations.</p>
        </div>

        <div class="data-notice" id="data-notice" role="status">Tuning into Toronto’s live music lineup…</div>

        <div class="event-list" id="event-list" aria-live="polite">
          <div class="loading-state"><span class="spinner"></span>Loading Toronto gigs…</div>
        </div>

        <footer class="feed-footer">
          <span>CURATED FOR TORONTO LIVE MUSIC</span>
          <button id="refresh-button" class="text-button" type="button">↻ Refresh data</button>
        </footer>
      </section>

      <section class="map-column" aria-label="Concert map and selected event">
        <div class="map-panel glass-card">
          <div class="map-overlay map-overlay-top">
            <div><p class="eyebrow">EXPLORE THE CITY</p><strong>Move through the sound</strong></div>
            <span class="map-count" id="map-count">0 locations</span>
          </div>
          <div id="map" role="application" aria-label="Interactive map of concert venues in Toronto"></div>
          <div class="map-footer-bar">
            <div class="map-legend">
              <span><i class="legend-dot"></i> Concert venue</span>
              <span><i class="legend-dot selected-dot"></i> Selected event</span>
            </div>
            <div class="map-hint">Select a marker or event card to explore</div>
          </div>
        </div>

        <aside class="detail-panel glass-card" id="detail-panel" aria-live="polite">
          <div class="detail-empty">
            <span class="detail-symbol">♫</span>
            <div><strong>Select a concert</strong><p>Choose an event card or map marker to explore its details.</p></div>
          </div>
        </aside>

        <div class="method-note glass-card">
          <span>✦</span>
          <p><strong>Discover by neighbourhood</strong> Filter by West End, Downtown, or East End, or tap any venue pin to preview set times, taste match, and directions.</p>
        </div>
      </section>
    </main>

    <footer class="landing-footer app-disclaimer">
      <span>RESONANCE · TORONTO</span>
      <span>Venue times &amp; availability may change — check listings before heading out.</span>
    </footer>
  </div>

  <script src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js"></script>
  <script src="assets/js/app.js"></script>
  <script src="assets/js/soundfield.js"></script>
</body>
</html>