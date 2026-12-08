<?php
declare(strict_types=1);

$activePage = $activePage ?? 'index';
$isDiscover = $activePage === 'discover';

$statusText = $isDiscover ? 'Toronto live' : 'A CITY IN SOUND';
$navHref = $isDiscover ? 'index.php' : 'discover.php';
$navLabel = $isDiscover ? 'Overview' : 'Explore gigs';
?>
<header class="site-header">
  <a class="wordmark" href="index.php" aria-label="Resonance home">
    <span class="wordmark-icon" aria-hidden="true">
      <svg viewBox="0 0 40 40"><path d="M5 20h4l3-9 5 18 5-24 5 30 4-15h4"/><circle cx="20" cy="20" r="18"/></svg>
    </span>
    <span class="wordmark-text">
      <span class="wordmark-name">resonance<span class="period">.</span></span>
      <small>TORONTO / LIVE MUSIC</small>
    </span>
  </a>

  <div class="nav-right">
    <?php if ($isDiscover): ?>
      <span class="nav-note connection-pill demo" id="connection-status"><i></i> <?= htmlspecialchars($statusText, ENT_QUOTES, 'UTF-8') ?></span>
    <?php else: ?>
      <span class="nav-note"><i></i> <?= htmlspecialchars($statusText, ENT_QUOTES, 'UTF-8') ?></span>
    <?php endif; ?>
    <a class="nav-enter" href="<?= htmlspecialchars($navHref, ENT_QUOTES, 'UTF-8') ?>"><?= htmlspecialchars($navLabel, ENT_QUOTES, 'UTF-8') ?> <span aria-hidden="true">↗</span></a>
    <?php if ($isDiscover): ?>
      <button class="avatar" type="button" title="Your music profile" aria-label="Your music profile">AJ</button>
    <?php endif; ?>
  </div>
</header>
