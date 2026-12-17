<?php

header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

const PUDDING_STOCK_LIMIT = 25;

function respond(int $code, array $payload): void
{
    http_response_code($code);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function remainingPuddingStock(PDO $pdo): int
{
    $totalPuding = 0;
    $query = $pdo->query(
    "SELECT items_json
     FROM pameran_orders
     WHERE status <> 'DIBATALKAN'
       AND (
           status <> 'BARU'
           OR created_at > NOW() - INTERVAL 10 HOUR
       )"
);

    while (($itemsJson = $query->fetchColumn()) !== false) {
        $items = json_decode($itemsJson, true, 512, JSON_THROW_ON_ERROR);

        foreach ($items as $item) {
            if (($item["label"] ?? "") === "Puding Cincau") {
                $totalPuding += (int) $item["quantity"];
            }
        }
    }

    $query->closeCursor();

    return max(0, PUDDING_STOCK_LIMIT - $totalPuding);
}

if ($_SERVER["REQUEST_METHOD"] === "GET") {
    try {
        require __DIR__ . "/../config/database.php";

        $remaining = remainingPuddingStock($pdo);

        respond(200, [
            "puddingRemaining" => $remaining,
            "puddingSoldOut" => $remaining === 0,
        ]);
    } catch (Throwable $error) {
        error_log("Cek stok puding: " . $error->getMessage());
        respond(500, ["message" => "Status stok belum bisa diperiksa."]);
    }
}

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    respond(405, ["message" => "Gunakan metode GET atau POST."]);
}

$input = json_decode(file_get_contents("php://input", false, null, 0, 8192), true);
$name = is_string($input["name"] ?? null) ? trim($input["name"]) : "";
$phone = is_string($input["phone"] ?? null)
    ? preg_replace('/[\s()\-]/', '', $input["phone"])
    : "";
$note = is_string($input["note"] ?? null) ? trim($input["note"]) : "";
$key = $input["requestKey"] ?? null;
$quantities = $input["quantities"] ?? null;

if (
    $name === "" ||
    !preg_match("/^.{1,100}$/usD", $name) ||
    !preg_match("/^.{0,300}$/usD", $note) ||
    !preg_match('/^\+?\d{9,15}$/D', $phone) ||
    !is_array($quantities) ||
    !is_string($key) ||
    !preg_match('/^[a-f0-9]{32}$/D', $key)
) {
    respond(422, ["message" => "Periksa nama, nomor WhatsApp, dan catatan pesanan."]);
}

$phone = ltrim($phone, '+');
if ($phone[0] === '0') {
    $phone = '62' . substr($phone, 1);
}

$menu = [
    "original" => ["Cincau Siap Minum Original", 10000],
    "cokelat" => ["Cincau Siap Minum Cokelat", 13000],
    "frambozen" => ["Cincau Siap Minum Frambozen", 10000],
    "puding" => ["Puding Cincau", 8000],
];

$items = [];
$total = 0;

foreach ($menu as $field => [$label, $price]) {
    $quantity = $quantities[$field] ?? 0;

    if (!is_int($quantity) || $quantity < 0 || $quantity > 999) {
        respond(422, [
            "message" => "Jumlah setiap menu harus berupa angka bulat antara 0 dan 999.",
        ]);
    }

    if ($quantity > 0) {
        $items[] = [
            "label" => $label,
            "price" => $price,
            "quantity" => $quantity,
        ];
        $total += $price * $quantity;
    }
}

if (!$items) {
    respond(422, ["message" => "Pilih minimal 1 produk."]);
}

require __DIR__ . "/../config/database.php";

$requestedPudding = $quantities["puding"] ?? 0;
$lockName = "dauncincau_pameran_puding";
$hasLock = false;
$statusCode = 500;
$result = ["message" => "Pesanan belum bisa disimpan. Coba lagi."];

try {
    $lock = $pdo->prepare("SELECT GET_LOCK(?, 5)");
    $lock->execute([$lockName]);
    $hasLock = (int) $lock->fetchColumn() === 1;
    $lock->closeCursor();

    if (!$hasLock) {
        $statusCode = 503;
        $result = ["message" => "Pemesanan sedang ramai. Coba lagi sebentar."];
    } else {
$select = $pdo->prepare(
    "SELECT id, customer_name, customer_note, items_json, total_amount, status,
            UNIX_TIMESTAMP(created_at) AS created_at_epoch,
            (status = 'BARU' AND created_at <= NOW() - INTERVAL 10 HOUR)
                AS payment_expired
     FROM pameran_orders
     WHERE request_key = ?"
);

        $select->execute([$key]);
        $order = $select->fetch(PDO::FETCH_ASSOC);
        $select->closeCursor();

        // Permintaan yang diulang memakai pesanan yang sudah tersimpan.
        if (!$order) {
            $remaining = $requestedPudding > 0
                ? remainingPuddingStock($pdo)
                : 0;

            if ($requestedPudding > $remaining) {
                $statusCode = 422;
                $result = [
                    "puddingRemaining" => $remaining,
                    "puddingSoldOut" => $remaining === 0,
                    "message" => $remaining === 0
                        ? "Puding Cincau sudah habis. Kamu masih bisa pesan Cincau Siap Minum."
                        : "Puding Cincau tersisa {$remaining} porsi. Kurangi jumlahnya lalu coba lagi.",
                ];
            } else {
                $insert = $pdo->prepare(
                    "INSERT INTO pameran_orders
                        (request_key, customer_name, customer_phone, customer_note, items_json, total_amount)
                     VALUES (?, ?, ?, ?, ?, ?)"
                );

                $insert->execute([
                    $key,
                    $name,
                    $phone,
                    $note,
                    json_encode($items, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR),
                    $total,
                ]);

                $select->execute([$key]);
                $order = $select->fetch(PDO::FETCH_ASSOC);
                $select->closeCursor();
            }
        }

        if ($order && (
    $order["status"] === "DIBATALKAN" ||
    (int) $order["payment_expired"] === 1
)) {
    $statusCode = 409;
    $result = [
        "message" => "Pre-order ini sudah kedaluwarsa atau dibatalkan. Muat ulang halaman untuk membuat pesanan baru.",
    ];
} elseif ($order) {
            $statusCode = 200;
            $result = [
                "code" => "PMR-" . str_pad((string) $order["id"], 5, "0", STR_PAD_LEFT),
                "name" => $order["customer_name"],
                "note" => $order["customer_note"],
                "items" => json_decode($order["items_json"], true, 512, JSON_THROW_ON_ERROR),
                "total" => (int) $order["total_amount"],
                "createdAt" => (int) $order["created_at_epoch"],
"serverTime" => time(),
            ];
        }
    }
} catch (Throwable $error) {
    error_log("Pre-order pameran: " . $error->getMessage());
    $statusCode = 500;
    $result = ["message" => "Pesanan belum bisa disimpan. Coba lagi."];
} finally {
    if ($hasLock) {
        try {
            $unlock = $pdo->prepare("SELECT RELEASE_LOCK(?)");
            $unlock->execute([$lockName]);
            $unlock->closeCursor();
        } catch (PDOException $error) {
            error_log("Pelepasan kunci stok pameran: " . $error->getMessage());
        }
    }
}

respond($statusCode, $result);