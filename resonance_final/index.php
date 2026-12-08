<?php
declare(strict_types=1);
$appName = 'Resonance';
$activePage = 'index';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#080d0c">
  <meta name="description" content="Find your frequency. Discover live music across Toronto with Resonance.">
  <title><?= htmlspecialchars($appName, ENT_QUOTES, 'UTF-8') ?> — Find your frequency</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;1,500;1,600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/landing.css">
  <link rel="stylesheet" href="assets/css/header.css">
</head>
<body>
  <div class="grain" aria-hidden="true"></div>
  <canvas id="resonance-field" aria-hidden="true"></canvas>

  <?php require __DIR__ . '/includes/header.php'; ?>

  <main>
    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow">YOUR CITY, TUNED TO YOU</p>
        <h1 id="hero-title">Find your<br><em>frequency.</em></h1>
        <p class="hero-description">The right night can change everything.<br>Find the live music that feels like <i>you.</i></p>
        <div class="hero-actions">
          <a class="primary-cta" href="discover.php">Enter the sound <span>↗</span></a>
          <button class="sound-toggle" id="motion-toggle" type="button" aria-pressed="true"><span class="toggle-glyph">Ⅱ</span> Pause the motion</button>
        </div>
        <div class="hero-meta"><span>43° 39′ N&nbsp; / &nbsp;79° 23′ W</span><span>INDEPENDENT SOUND, TORONTO</span></div>
      </div>

      <div class="hero-art" aria-label="Abstract animated sound field">
        <div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="orbit orbit-three"></div>
        <div class="core-glow"></div>
        <div class="core-ring"><span>R</span></div>
        <div class="art-label label-top"><span>RESONANCE STUDY / 001</span><b>LIVE</b></div>
        <div class="art-label label-bottom"><span>MOVE TO FEEL THE FREQUENCY</span><span class="crosshair">＋</span></div>
        <div class="frequency-readout"><strong id="frequency-value">432</strong><small>HZ / YOUR CITY'S PULSE</small></div>
      </div>
      <a class="scroll-cue" href="#tune-in"><span class="scroll-line"></span> SCROLL TO TUNE IN</a>
      <div class="hero-side-note">A NEW WAY TO<br>EXPERIENCE LIVE MUSIC</div>
    </section>

    <section class="tune-section" id="tune-in">
      <div class="section-intro reveal">
        <p class="eyebrow">START WITH A FEELING</p>
        <h2>Every mood has<br>a <em>soundtrack.</em></h2>
        <p>Choose the frequency you're in. We'll help you find where it lives in Toronto.</p>
      </div>
      <div class="mood-explorer reveal">
        <div class="mood-topline"><span>SELECT YOUR FREQUENCY</span><span id="mood-index">01 / 04</span></div>
        <div class="mood-options" role="group" aria-label="Choose a music mood">
          <button class="mood-option active" type="button" data-mood="indie" data-number="01"><span>01</span><strong>Somewhere<br>in-between</strong><i>Indie / Alternative</i><b>↗</b></button>
          <button class="mood-option" type="button" data-mood="electric" data-number="02"><span>02</span><strong>Out of<br>the ordinary</strong><i>Electronic / Leftfield</i><b>↗</b></button>
          <button class="mood-option" type="button" data-mood="afterdark" data-number="03"><span>03</span><strong>After<br>the hours</strong><i>R&amp;B / Soul</i><b>↗</b></button>
          <button class="mood-option" type="button" data-mood="loud" data-number="04"><span>04</span><strong>Feel it<br>all the way</strong><i>Rock / Live energy</i><b>↗</b></button>
        </div>
        <div class="mood-result" aria-live="polite"><div class="result-wave"><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div><div><small>YOUR CURRENT FREQUENCY</small><strong id="mood-result-title">Somewhere in-between</strong><p id="mood-result-copy">For the nights that don't need a plan. Just a good room and the right sound.</p></div><a id="mood-explore" href="discover.php?genre=indie">Explore this sound <span>↗</span></a></div>
      </div>
    </section>

    <section class="closing-section reveal">
      <div class="closing-mark" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span><span></span></div>
      <p class="eyebrow">THE CITY IS PLAYING</p>
      <h2>Don't just hear<br>about it. <em>Be there.</em></h2>
      <p>From hidden rooms to the city's favourite stages — your next night out starts here.</p>
      <a class="primary-cta" href="discover.php">Discover Toronto gigs <span>↗</span></a>
    </section>
  </main>

  <footer class="landing-footer"><a class="footer-brand" href="index.php">resonance<span>.</span></a><span>MADE FOR THE LOVE OF LIVE MUSIC</span><span>TORONTO, CANADA&nbsp; © 2026</span></footer>
  <script src="assets/js/landing.js"></script>
</body>
</html>
