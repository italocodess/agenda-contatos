# Agenda de Contatos

Aplicação web full-stack para gerenciamento pessoal de contatos, com autenticação em nuvem e operações assíncronas (CRUD completo) integradas a um banco de dados relacional.

🔗 **Acesse a aplicação online:** [http://italocodess.xo.je](http://italocodess.xo.je)

---

## Funcionalidades

- **Autenticação de Usuários:** Cadastro, login e logout com e-mail e senha via Firebase Authentication.
- **Isolamento por Usuário:** Cada conta acessa e gerencia apenas os seus próprios contatos, vinculados pelo `usuario_uid`.
- **CRUD Assíncrono (AJAX):** Cadastro, listagem, edição e exclusão de contatos em tempo real sem recarregar a página.
- **Pesquisa Instantânea:** Filtro dinâmico por nome ou número de telefone.
- **Interface Responsiva:** Layout moderno em tema escuro (Dark Mode) adaptado para desktop e dispositivos móveis.

---

## Tecnologias Utilizadas

- **Frontend:** HTML5, CSS3, JavaScript (ES6 Modules e Fetch API)
- **Autenticação:** Firebase Authentication (SDK v10)
- **Backend:** PHP com PDO (Prepared Statements)
- **Banco de Dados:** MySQL
- **Hospedagem:** InfinityFree

---

## Organização e Integração dos Bancos de Dados

- **Informações armazenadas no Firebase:** Dados de autenticação e identidade do usuário (e-mail, senha criptografada e o identificador único `UID` gerado pelo Firebase Authentication).
- **Informações armazenadas no MySQL:** Registros da agenda na tabela `contatos` (`id`, `nome`, `telefone`, `email` e `usuario_uid`).
- **Por que dois bancos foram escolhidos:** Para separar a camada de segurança e gestão de sessões (resolvida na nuvem pelo Firebase) do armazenamento estruturado e relacional dos contatos (gerenciado pelo MySQL).
- **Como cada banco contribui para a aplicação:** O Firebase valida as credenciais e fornece o `UID` da sessão ativa; o MySQL utiliza esse `UID` como chave de filtro para garantir que cada usuário visualize e altere apenas os seus próprios contatos.
- **Fluxo de comunicação:** A interface (`index.html` e `app.js`) autentica o usuário diretamente com o Firebase no cliente, obtém o `usuario_uid` e envia requisições assíncronas via `fetch()` (AJAX) em formato JSON para o `api.php`. O PHP processa a ação e utiliza o `conexao.php` (PDO) para executar as consultas no MySQL, retornando a resposta em JSON para atualização imediata da tela.

---

## Estrutura dos Arquivos

- `index.html` — Estrutura das interfaces de autenticação e gerenciamento de contatos.
- `style.css` — Estilização em tema escuro, estados de foco e responsividade.
- `app.js` — Controle de sessão do Firebase e comunicação assíncrona com a API em PHP.
- `conexao.php` — Configuração da conexão segura com o banco MySQL via PDO.
- `api.php` — Endpoints para listar/pesquisar (`listar`), inserir/atualizar (`salvar`) e remover (`excluir`) registros.

---

## Estrutura do Banco de Dados (MySQL)

```sql
CREATE TABLE contatos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_uid VARCHAR(128) NOT NULL,
    nome VARCHAR(100) NOT NULL,
    telefone VARCHAR(30) NOT NULL,
    email VARCHAR(100)
);
```

---

## Configuração e Deploy

1. Crie uma base de dados MySQL e execute o script SQL acima.
2. No arquivo `conexao.php`, preencha as credenciais do servidor (`$host`, `$banco`, `$usuario` e `$senha`).
3. Configure um projeto no Firebase Console com **Authentication (E-mail/Senha)** ativado, adicione o domínio da hospedagem em **Authorized domains** e atualize o objeto `firebaseConfig` em `app.js` caso utilize outra instância.
4. Envie os arquivos para um servidor com suporte a PHP e MySQL.
