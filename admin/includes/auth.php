<?php

require_once __DIR__ . "/bootstrap.php";
require_once __DIR__ . "/../../config/database.php";

function adminAccount(): ?array
{
    global $pdo;
    static $account = null;
    if ($account === null && !empty($_SESSION["admin_id"])) {
        $statement = $pdo->prepare("SELECT id, owner_name, password FROM admins WHERE id = ? AND account_slot = 1");
        $statement->execute([$_SESSION["admin_id"]]);
        $row = $statement->fetch();
        $sessionVersion = $_SESSION["admin_password_version"] ?? "";
        if ($row && hash_equals(hash("sha256", $row["password"]), $sessionVersion)) {
            $account = ["id" => $row["id"], "owner_name" => $row["owner_name"]];
        }
    }

    return $account;
}

function requireOwner(): void
{
    if (adminAccount() === null) {
        unset($_SESSION["admin_id"], $_SESSION["owner_name"], $_SESSION["admin_password_version"]);
        header("Location: login.php");
        exit;
    }
}
