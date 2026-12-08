<?php
header('Content-Type: application/json; charset=utf-8');
require 'conexao.php';

$acao = $_GET['acao'] ?? '';

//Listar e pesquisar contactos do utilizador autenticado
if ($acao === 'listar') {
    $uid = $_GET['uid'] ?? '';
    $busca = '%' . ($_GET['busca'] ?? '') . '%';

    $sql = "SELECT id, nome, telefone, email FROM contatos 
            WHERE usuario_uid = :uid AND (nome LIKE :busca OR telefone LIKE :busca) 
            ORDER BY nome ASC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':uid' => $uid, ':busca' => $busca]);

    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit;
}

// Lê os dados enviados 
$dados = json_decode(file_get_contents('php://input'), true);

//  Registar ou editar contacto
if ($acao === 'salvar') {
    $id = $dados['id'] ?? '';
    $uid = $dados['uid'] ?? '';
    $nome = trim($dados['nome'] ?? '');
    $telefone = trim($dados['telefone'] ?? '');
    $email = trim($dados['email'] ?? '');

    if ($id === '') {
        $sql = "INSERT INTO contatos (usuario_uid, nome, telefone, email) VALUES (:uid, :nome, :telefone, :email)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([':uid' => $uid, ':nome' => $nome, ':telefone' => $telefone, ':email' => $email]);
    } else {
        $sql = "UPDATE contatos SET nome = :nome, telefone = :telefone, email = :email WHERE id = :id AND usuario_uid = :uid";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([':nome' => $nome, ':telefone' => $telefone, ':email' => $email, ':id' => $id, ':uid' => $uid]);
    }

    echo json_encode(['sucesso' => true]);
    exit;
}

//  Eliminar contacto
if ($acao === 'excluir') {
    $id = $dados['id'] ?? '';
    $uid = $dados['uid'] ?? '';

    $sql = "DELETE FROM contatos WHERE id = :id AND usuario_uid = :uid";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => $id, ':uid' => $uid]);

    echo json_encode(['sucesso' => true]);
    exit;
}
?>