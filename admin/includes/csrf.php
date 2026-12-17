<?php

require_once __DIR__ . "/bootstrap.php";

function csrfToken(): string
{
    if (empty($_SESSION["csrf_token"])) {
        $_SESSION["csrf_token"] = bin2hex(random_bytes(32));
    }

    return $_SESSION["csrf_token"];
}

function verifyCsrfToken($token): void
{
    $sessionToken = $_SESSION["csrf_token"] ?? "";
    if (!is_string($token) || $sessionToken === "" || !hash_equals($sessionToken, $token)) {
        http_response_code(403);
        exit("Sesi formulir berakhir. Muat ulang halaman lalu coba lagi.");
    }
}
