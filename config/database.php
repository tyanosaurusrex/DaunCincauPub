<?php


$host = "localhost";
$dbname = "dauncinc_cincau";
$username = "dauncinc_dauncinc";
$password = "adminDauncincau123";


try {
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8mb4",
        $username,
        $password,
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]
    );


} catch (PDOException $e) {
    error_log($e->getMessage() . PHP_EOL, 3, '/home/dauncinc/mysql-debug.log');
    error_log("Daun Cincau DB: " . $e->getMessage());


    http_response_code(500);


    header("Content-Type: application/json");


    echo json_encode([
        "success" => false,
        "message" => "Koneksi database gagal."
    ]);


    exit;


}



