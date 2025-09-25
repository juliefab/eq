<?php
// index.php
?>
<!doctype html>
<html lang="en">

<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Executive Directory • ExecAtlas</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&family=Sora:wght@400;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="styles.css" />
</head>

<body>
  <header class="site-header">
    <div class="container">
      <h1 class="brand">Executive Directory</h1>
      <p class="tagline">Live updates from Equilar ExecAtlas</p>
    </div>
  </header>

  <main class="container">
    <section class="controls">
      <input id="searchInput" class="search" type="search" placeholder="Search by executive or company…" aria-label="Search by name or company">
      <div class="toggles" role="group" aria-label="Filter by group">
        <button class="chip chip--active" data-filter="all" aria-pressed="true">All</button>
        <button class="chip" data-filter="appointment" aria-pressed="false">Appointments</button>
        <button class="chip" data-filter="departure" aria-pressed="false">Departures</button>
      </div>
      <div id="status" class="status" aria-live="polite"></div>
    </section>

    <section id="grid" class="grid" aria-live="polite" aria-busy="true"></section>
  </main>

  <footer class="site-footer">
    <div class="container">
      <small>Data: Equilar ExecAtlas • UI demo for assessment</small>
    </div>
  </footer>

  <script src="app.js" defer></script>
</body>

</html>