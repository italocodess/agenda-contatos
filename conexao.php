<?php
$host = 'sql211.infinityfree.com';
$banco = 'if0_43593008_agenda';
$usuario = 'if0_43593008';
$senha = 'SUA-SENHA-AQUI';

try {
    $pdo = new PDO("mysql:host=$host;dbname=$banco;charset=utf8", $usuario, $senha);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['erro' => 'Erro na ligação à base de dados: ' . $e->getMessage()]);
    exit;
}
?>
