<?php

require_once __DIR__ . "/auth.php";
require_once __DIR__ . "/csrf.php";

$adminPage = basename($_SERVER["SCRIPT_NAME"]);
$adminLinks = [
    "dashboard.php" => "Dashboard",
    "orders.php" => "Kelola Pesanan",
    "pameran.php" => "Pameran",
    "transactions.php" => "Transaksi",
    "recap.php" => "Rekap",
    "profile.php" => "Profil Saya",
];
$adminRole = "Admin";
?>
<!doctype html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title><?= htmlspecialchars($pageTitle) ?> | Daun Cincau ID</title>
    <link rel="stylesheet" href="assets/admin.css">
    <script src="assets/admin.js" defer></script>
</head>
<body>
<div class="admin-shell">
    <aside class="sidebar" id="sidebar">
        <a class="brand" href="dashboard.php">
            <img
                src="../picture/logodauncincauid.png"
                alt=""
                width="48"
                height="48"
                style="object-fit: contain; background: #fff; padding: 4px; border-radius: 8px; flex-shrink: 0;"
            >
            <span>
                <strong>DAUN CINCAU ID</strong>
                <small><?= $adminRole ?></small>
            </span>
        </a>

        <nav class="side-nav" aria-label="Menu admin">
            <?php foreach ($adminLinks as $href => $label): ?>
                <a href="<?= $href ?>"<?= $adminPage === $href ? ' class="active" aria-current="page"' : '' ?>>
                    <?= $label ?>
                </a>
            <?php endforeach; ?>
        </nav>

        <div class="sidebar-bottom">
            <a href="../index.html">Lihat Website</a>
            <form class="logout-form" method="post" action="logout.php">
                <input type="hidden" name="csrf_token" value="<?= htmlspecialchars(csrfToken()) ?>">
                <button type="submit">Keluar</button>
            </form>
        </div>
    </aside>

    <div class="main-area">
        <header class="topbar">
            <button class="menu-toggle" type="button" id="menuToggle"
                    aria-controls="sidebar" aria-expanded="false">
                Menu
            </button>

            <strong><?= htmlspecialchars($pageTitle) ?></strong>

            <?php
            (static function (): void {
                ob_start();

                try {
                    require __DIR__ . "/../notifications.php";
                    echo ob_get_clean();
                } catch (Throwable $error) {
                    ob_end_clean();
                    error_log("Lonceng admin: " . $error->getMessage());
                }
            })();
            ?>
        </header>

        <main class="content">