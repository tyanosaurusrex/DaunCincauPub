<?php
require_once __DIR__ . "/includes/csrf.php";
require_once __DIR__ . "/includes/auth.php";


if (adminAccount() !== null) {
    header("Location: dashboard.php");
    exit;
}


$error = "";
if (!isset($_SESSION["login_attempts"])) $_SESSION["login_attempts"] = 0;
if (!isset($_SESSION["login_window"])) $_SESSION["login_window"] = time();


if (time() - $_SESSION["login_window"] > 900) {
    $_SESSION["login_attempts"] = 0;
    $_SESSION["login_window"] = time();
}


$locked = $_SESSION["login_attempts"] >= 5;


if ($_SERVER["REQUEST_METHOD"] === "POST") {
    verifyCsrfToken($_POST["csrf_token"] ?? "");


    if ($locked) {
        $error = "Terlalu banyak percobaan login. Tunggu 15 menit.";
    } else {
        $loginInput = $_POST["username"] ?? "";
        $passwordInput = $_POST["password"] ?? "";
        $loginName = is_string($loginInput) ? strtolower(trim($loginInput)) : "";
        $password = is_string($passwordInput) ? $passwordInput : "";

        $accountQuery = $pdo->query("SELECT id, owner_name, email, password FROM admins WHERE account_slot = 1");
        $owner = $accountQuery->fetch();
        $accountQuery->closeCursor();

        if (!$owner) {
            $initial = require __DIR__ . "/../config/admin-initial.php";
            if ($loginName === $initial["username"] && password_verify($password, $initial["password_hash"])) {
                $create = $pdo->prepare(
                    "INSERT INTO admins (account_slot, owner_name, email, password)
                     VALUES (1, 'Admin Daun Cincau', ?, ?)
                     ON DUPLICATE KEY UPDATE account_slot = account_slot"
                );
                $create->execute([$initial["username"], $initial["password_hash"]]);

                // Baca akun yang tersimpan, termasuk jika baru dibuat oleh permintaan lain.
                $accountQuery->execute();
                $owner = $accountQuery->fetch();
            }
        }

        if ($owner && $loginName === strtolower($owner["email"]) && password_verify($password, $owner["password"])) {
            session_regenerate_id(true);
            $_SESSION["admin_id"] = (int)$owner["id"];
            $_SESSION["owner_name"] = $owner["owner_name"];
            $_SESSION["admin_password_version"] = hash("sha256", $owner["password"]);
            $_SESSION["login_attempts"] = 0;
            unset($_SESSION["csrf_token"]);
            header("Location: dashboard.php");
            exit;
        }


        $_SESSION["login_attempts"]++;
        $error = "Username atau password tidak sesuai.";
        $locked = $_SESSION["login_attempts"] >= 5;
    }
}
?>
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Login Admin | Daun Cincau ID</title>
<link rel="stylesheet" href="assets/admin.css">
</head>
<body class="auth-page">
<section class="auth-card">
    <a class="auth-brand" href="../index.html" aria-label="Kembali ke Beranda Daun Cincau ID">
    <img
        src="../picture/logodauncincauid.png"
        alt="Daun Cincau ID"
        width="150"
        style="display: block; max-width: 100%; height: auto; margin: 0 auto;"
    >
</a>
    <span class="eyebrow">OWNER CMS</span>
    <h1>Selamat Datang</h1>
    <p class="muted">Masuk untuk mengelola pesanan dan pembayaran.</p>
    <?php if ($error): ?><div class="alert error"><?= htmlspecialchars($error, ENT_QUOTES, "UTF-8") ?></div><?php endif; ?>
    <form method="post">
        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars(csrfToken(), ENT_QUOTES, "UTF-8") ?>">
        <label for="adminUsername">Username</label>
        <input id="adminUsername" type="text" name="username" maxlength="150" required autocomplete="username">
        <label>Password</label>
        <input type="password" name="password" required autocomplete="current-password">
        <button class="btn primary full" type="submit" <?= $locked ? "disabled" : "" ?>>Login</button>
    </form>
</section>
<script src="assets/admin.js" defer></script>
</body>
</html>



