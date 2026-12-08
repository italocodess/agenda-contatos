import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


const firebaseConfig = {
    apiKey: "AIzaSyAxZBpOZKnizmeIuDoZbuNH1RcKtFrOc7I",
    authDomain: "projeto-final-b6a20.firebaseapp.com",
    projectId: "projeto-final-b6a20",
    storageBucket: "projeto-final-b6a20.firebasestorage.app",
    messagingSenderId: "429437118714",
    appId: "1:429437118714:web:ebd866cd1cb77f5c078143"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
let usuarioAtual = null;

// Elementos da tela
const telaLogin = document.getElementById('tela-login');
const telaAgenda = document.getElementById('tela-agenda');
const msgLogin = document.getElementById('msg-login');
const listaContatos = document.getElementById('lista-contatos');

// Monitora o estado de autenticação do Firebase
onAuthStateChanged(auth, (user) => {
    if (user) {
        usuarioAtual = user;
        telaLogin.classList.add('oculto');
        telaAgenda.classList.remove('oculto');
        document.getElementById('usuario-logado').textContent = `Logado como: ${user.email}`;
        carregarContatos();
    } else {
        usuarioAtual = null;
        telaAgenda.classList.add('oculto');
        telaLogin.classList.remove('oculto');
    }
});

// Login com Firebase
document.getElementById('btn-entrar').addEventListener('click', async () => {
    const email = document.getElementById('login-email').value.trim();
    const senha = document.getElementById('login-senha').value;
    msgLogin.textContent = '';

    try {
        await signInWithEmailAndPassword(auth, email, senha);
    } catch (erro) {
        if (erro.code === 'auth/invalid-credential' || erro.code === 'auth/wrong-password' || erro.code === 'auth/user-not-found') {
            msgLogin.textContent = 'E-mail ou senha incorretos.';
        } else {
            msgLogin.textContent = 'Erro ao entrar: ' + erro.code;
        }
    }
});

// Criar conta com Firebase
document.getElementById('btn-cadastrar').addEventListener('click', async () => {
    const email = document.getElementById('login-email').value.trim();
    const senha = document.getElementById('login-senha').value;
    msgLogin.textContent = '';

    try {
        await createUserWithEmailAndPassword(auth, email, senha);
    } catch (erro) {
        if (erro.code === 'auth/email-already-in-use') {
            msgLogin.textContent = 'Este e-mail já está cadastrado. Clique em Entrar.';
        } else if (erro.code === 'auth/weak-password') {
            msgLogin.textContent = 'A senha precisa ter pelo menos 6 caracteres.';
        } else {
            msgLogin.textContent = 'Erro ao cadastrar: ' + erro.code;
        }
    }
});
// Sair da conta
document.getElementById('btn-sair').addEventListener('click', () => signOut(auth));

// Buscar contatos no PHP/MySQL via AJAX (fetch)
async function carregarContatos(busca = '') {
    if (!usuarioAtual) return;

    const url = `api.php?acao=listar&uid=${encodeURIComponent(usuarioAtual.uid)}&busca=${encodeURIComponent(busca)}`;
    const resposta = await fetch(url);
    const contatos = await resposta.json();

    listaContatos.innerHTML = '';
    contatos.forEach(c => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${c.nome}</td>
            <td>${c.telefone}</td>
            <td>${c.email || '-'}</td>
            <td>
                <button class="btn-editar" data-id="${c.id}" data-nome="${c.nome}" data-tel="${c.telefone}" data-email="${c.email || ''}">Editar</button>
                <button class="btn-excluir" data-id="${c.id}">Excluir</button>
            </td>
        `;
        listaContatos.appendChild(tr);
    });
}

// Pesquisa em tempo real sem recarregar a página
document.getElementById('campo-busca').addEventListener('input', (e) => {
    carregarContatos(e.target.value);
});

//  Salvar ou Atualizar contato via AJAX (fetch)
document.getElementById('form-contato').addEventListener('submit', async (e) => {
    e.preventDefault();

    const dados = {
        id: document.getElementById('contato-id').value,
        uid: usuarioAtual.uid,
        nome: document.getElementById('contato-nome').value,
        telefone: document.getElementById('contato-telefone').value,
        email: document.getElementById('contato-email').value
    };

    await fetch('api.php?acao=salvar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados)
    });

    limparFormulario();
    carregarContatos(document.getElementById('campo-busca').value);
});

// Ações de Editar e Excluir na tabela
listaContatos.addEventListener('click', async (e) => {
    const btn = e.target;

    if (btn.classList.contains('btn-editar')) {
        document.getElementById('contato-id').value = btn.dataset.id;
        document.getElementById('contato-nome').value = btn.dataset.nome;
        document.getElementById('contato-telefone').value = btn.dataset.tel;
        document.getElementById('contato-email').value = btn.dataset.email;
        document.getElementById('btn-salvar').textContent = 'Atualizar Contato';
        document.getElementById('btn-cancelar').classList.remove('oculto');
    }

    if (btn.classList.contains('btn-excluir')) {
        if (!confirm('Deseja excluir este contato?')) return;

        await fetch('api.php?acao=excluir', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id: btn.dataset.id, uid: usuarioAtual.uid })
        });

        carregarContatos(document.getElementById('campo-busca').value);
    }
});

document.getElementById('btn-cancelar').addEventListener('click', limparFormulario);

function limparFormulario() {
    document.getElementById('form-contato').reset();
    document.getElementById('contato-id').value = '';
    document.getElementById('btn-salvar').textContent = 'Salvar Contato';
    document.getElementById('btn-cancelar').classList.add('oculto');
}