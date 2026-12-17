<?php

require_once __DIR__ . "/includes/auth.php";
require_once __DIR__ . "/includes/csrf.php";
requireOwner();

$pageTitle = "Pesanan Pameran";
$statuses = [
    "BARU" => "Baru",
    "DIKONFIRMASI" => "Dikonfirmasi",
    "SIAP_DIAMBIL" => "Siap Diambil",
    "SELESAI" => "Selesai",
    "DIBATALKAN" => "Dibatalkan",
];
$databaseReady = true;

try {
    if ($_SERVER["REQUEST_METHOD"] === "POST") {
        verifyCsrfToken($_POST["csrf_token"] ?? "");

        $id = filter_input(
            INPUT_POST,
            "order_id",
            FILTER_VALIDATE_INT,
            ["options" => ["min_range" => 1]]
        );
        $status = $_POST["status"] ?? null;

        if (!$id || !is_string($status) || !isset($statuses[$status])) {
            http_response_code(400);
            exit("Status atau pesanan tidak valid.");
        }

        // Pakai kunci yang sama dengan API checkout Pameran.
        $lockName = "dauncincau_pameran_puding";
        $lock = $pdo->prepare("SELECT GET_LOCK(?, 5)");
        $lock->execute([$lockName]);
        $hasLock = (int) $lock->fetchColumn() === 1;
        $lock->closeCursor();

        if (!$hasLock) {
            http_response_code(503);
            exit("Pemesanan sedang ramai. Buka ulang halaman Pameran dan coba lagi.");
        }

        $updated = false;
        $statusError = "Status tidak berubah. Buka ulang halaman Pameran dan cek status pesanan.";

        try {
            $orderQuery = $pdo->prepare(
                "SELECT status, items_json
                 FROM pameran_orders
                 WHERE id = ?"
            );
            $orderQuery->execute([$id]);
            $currentOrder = $orderQuery->fetch(PDO::FETCH_ASSOC);
            $orderQuery->closeCursor();

            if ($currentOrder && $currentOrder["status"] === "DIBATALKAN") {
                if ($status !== "DIKONFIRMASI") {
                    $statusError = "Pilih Dikonfirmasi untuk membuka kembali pesanan yang dibatalkan.";
                } else {
                    $puddingQuantity = static function (string $itemsJson): int {
                        $quantity = 0;
                        $items = json_decode($itemsJson, true, 512, JSON_THROW_ON_ERROR);

                        foreach ($items as $item) {
                            if (($item["label"] ?? "") === "Puding Cincau") {
                                $quantity += (int) $item["quantity"];
                            }
                        }

                        return $quantity;
                    };

                    $needed = $puddingQuantity($currentOrder["items_json"]);
                    $remaining = 25; // Samakan dengan kuota di API Pameran.

                    if ($needed > 0) {
                        $stockQuery = $pdo->query(
                            "SELECT items_json
                             FROM pameran_orders
                             WHERE status <> 'DIBATALKAN'
                               AND (
                                   status <> 'BARU'
                                   OR created_at > NOW() - INTERVAL 10 HOUR
                               )"
                        );

                        while (($itemsJson = $stockQuery->fetchColumn()) !== false) {
                            $remaining -= $puddingQuantity($itemsJson);
                        }

                        $stockQuery->closeCursor();
                        $remaining = max(0, $remaining);
                    }

                    if ($needed > $remaining) {
                        $statusError = "Pesanan belum bisa dikonfirmasi kembali. Stok puding tersisa "
                            . $remaining . " porsi, sedangkan pesanan ini butuh "
                            . $needed . " porsi.";
                    } else {
                        $restore = $pdo->prepare(
                            "UPDATE pameran_orders
                             SET status = 'DIKONFIRMASI'
                             WHERE id = ? AND status = 'DIBATALKAN'"
                        );
                        $restore->execute([$id]);
                        $updated = $restore->rowCount() > 0;
                    }
                }
            } elseif ($currentOrder) {
                $update = $pdo->prepare(
                    "UPDATE pameran_orders
                     SET status = ?
                     WHERE id = ?
                       AND status <> 'DIBATALKAN'
                       AND (
                           status <> 'BARU'
                           OR created_at > NOW() - INTERVAL 10 HOUR
                       )
                       AND (
                           ? <> 'BARU'
                           OR created_at > NOW() - INTERVAL 10 HOUR
                       )"
                );
                $update->execute([$status, $id, $status]);
                $updated = $update->rowCount() > 0;
            }
        } finally {
            $unlock = $pdo->prepare("SELECT RELEASE_LOCK(?)");
            $unlock->execute([$lockName]);
            $unlock->closeCursor();
        }

        if (!$updated) {
            http_response_code(409);
            exit($statusError);
        }

        header("Location: pameran.php", true, 303);
        exit;
    }

    // Perbarui status pesanan kedaluwarsa saat daftar admin dibuka.
    $pdo->exec(
        "UPDATE pameran_orders
         SET status = 'DIBATALKAN'
         WHERE status = 'BARU'
           AND created_at <= NOW() - INTERVAL 10 HOUR"
    );

    $filter = $_GET["status"] ?? "";
    $sql = "SELECT id, customer_name, customer_phone, customer_note,
                   items_json, total_amount, status, created_at
            FROM pameran_orders";

    if (is_string($filter) && isset($statuses[$filter])) {
        $query = $pdo->prepare($sql . " WHERE status = ? ORDER BY id DESC");
        $query->execute([$filter]);
    } else {
        $query = $pdo->query($sql . " ORDER BY id DESC");
    }

    $orders = $query->fetchAll();
} catch (Throwable $error) {
    error_log("Admin pameran: " . $error->getMessage());
    $databaseReady = false;

    $databaseMessage = $error instanceof PDOException
        && ($error->errorInfo[0] ?? "") === "42S02"
        ? "Jalankan blok TAMBAHAN PAMERAN dari database/dauncincau_db_baru.sql di phpMyAdmin."
        : "Pesanan pameran belum bisa diakses. Coba lagi.";
}

require __DIR__ . "/includes/header.php";
?>

<section class="page-heading">
    <h1>Pesanan Pameran</h1>
</section>

<?php if (!$databaseReady): ?>
    <p class="alert error"><?= htmlspecialchars($databaseMessage) ?></p>
<?php else: ?>
    <section class="panel">
        <form method="get" class="pameran-admin-filter">
            <label for="filter-status">Status</label>
            <select id="filter-status" name="status">
                <option value="">Semua status</option>
                <?php foreach ($statuses as $value => $label): ?>
                    <option value="<?= $value ?>"<?= $filter === $value ? ' selected' : '' ?>>
                        <?= $label ?>
                    </option>
                <?php endforeach; ?>
            </select>
            <button type="submit" class="btn secondary">Tampilkan</button>
        </form>

        <?php if (!$orders): ?>
            <p class="muted">Belum ada pesanan pada pilihan ini.</p>
        <?php else: ?>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Kode</th>
                            <th>Pemesan</th>
                            <th>Menu</th>
                            <th>Total</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($orders as $order): ?>
                            <tr>
                                <td>
                                    <strong>PMR-<?= str_pad((string) $order["id"], 5, "0", STR_PAD_LEFT) ?></strong>
                                    <br><?= htmlspecialchars($order["created_at"]) ?>
                                </td>
                                <td>
                                    <?= htmlspecialchars($order["customer_name"]) ?><br>
                                    <a href="https://wa.me/<?= rawurlencode($order["customer_phone"]) ?>"
                                       target="_blank" rel="noopener noreferrer">
                                        <?= htmlspecialchars($order["customer_phone"]) ?>
                                    </a>
                                    <?php if ($order["customer_note"] !== ""): ?>
                                        <br><?= htmlspecialchars($order["customer_note"]) ?>
                                    <?php endif; ?>
                                </td>
                                <td>
                                    <?php foreach (json_decode($order["items_json"], true) ?? [] as $item): ?>
                                        <div><?= htmlspecialchars($item["label"]) ?> × <?= (int) $item["quantity"] ?></div>
                                    <?php endforeach; ?>
                                </td>
                                <td>Rp<?= number_format((int) $order["total_amount"], 0, ",", ".") ?></td>
                                <td>
                                    <form method="post" class="pameran-admin-filter">
                                        <input type="hidden" name="csrf_token" value="<?= htmlspecialchars(csrfToken()) ?>">
                                        <input type="hidden" name="order_id" value="<?= (int) $order["id"] ?>">

                                        <select
                                            name="status"
                                            aria-label="Status pesanan PMR-<?= (int) $order["id"] ?>"
                                            onchange="this.form.requestSubmit()"
                                        >
                                            <?php foreach ($statuses as $value => $label): ?>
                                                <?php
                                                $selected = $order["status"] === $value;
                                                $disabled = $order["status"] === "DIBATALKAN"
                                                    && !$selected
                                                    && $value !== "DIKONFIRMASI";
                                                ?>
                                                <option value="<?= $value ?>"<?= $selected ? ' selected' : '' ?><?= $disabled ? ' disabled' : '' ?>>
                                                    <?= $label ?>
                                                </option>
                                            <?php endforeach; ?>
                                        </select>

                                        <noscript>
                                            <button type="submit" class="btn secondary">Simpan</button>
                                        </noscript>
                                    </form>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </section>
<?php endif; ?>

<?php require __DIR__ . "/includes/footer.php"; ?>