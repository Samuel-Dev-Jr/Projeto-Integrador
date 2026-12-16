
//   SPYCODE - LOGIN (ARQUIVO ÚNICO)
//   Configuração do Firebase + login no mesmo arquivo



// ---------- 1. CONFIGURAÇÃO DO FIREBASE ----------

const configFirebase = {
    apiKey: "AIzaSyAJbg_-LkPIRR0ioW5cqWYV0dBuduUmn3o",
    authDomain: "spycode-saneni.firebaseapp.com",
    projectId: "spycode-saneni",
    storageBucket: "spycode-saneni.firebasestorage.app",
    messagingSenderId: "158125495976",
    appId: "1:158125495976:web:b67756d55903ce9fabd49d",
    measurementId: "G-WZWRMQCVKK"
};

// Inicializa o Firebase só uma vez
if (!firebase.apps.length) {
    firebase.initializeApp(configFirebase);
}

const autenticacao = firebase.auth();
const provedorGoogle = new firebase.auth.GoogleAuthProvider();
const provedorGithub = new firebase.auth.GithubAuthProvider();


// Página para onde o agente vai depois de entrar
const PAGINA_DESTINO = "dashboard.html";


// ---------- 2. ELEMENTOS DO HTML ----------

// Botões de login social
const btnGithub = document.querySelector(".github");
const btnGoogle = document.querySelector(".btngoogle");

const formLogin = document.querySelector(".card form");
const inputEmail = document.querySelector('input[type="email"]');
const inputSenha = document.getElementById("senha");
const btnEntrar = document.querySelector(".entrar");


const linkEsqueciSenha = document.querySelector(".senha-titulo a");
const linkCriarConta = document.querySelector(".cadastro a");


const mensagem = document.querySelector(".mensagem");


// ---------- 3. FUNÇÕES DE APOIO ----------

const mensagens = {
    "auth/invalid-credential": "E-mail ou senha incorretos.",
    "auth/invalid-email": "Esse e-mail não parece válido.",
    "auth/email-already-in-use": "Já existe uma conta com esse e-mail.",
    "auth/weak-password": "A senha precisa ter pelo menos 6 caracteres.",
    "auth/popup-closed-by-user": "A janela foi fechada antes de terminar.",
    "auth/account-exists-with-different-credential": "Esse e-mail já entrou por outro método (Google ou GitHub)."
};


function mostrarErro(erro) {
    mensagem.textContent = mensagens[erro.code] || "Não foi possível entrar. Tente de novo.";
}

// Guarda nome e e-mail do usuário e leva para a próxima página
function entrarComSucesso(nome, email) {
    localStorage.setItem("usuario", JSON.stringify({ nome, email }));
    window.location.href = PAGINA_DESTINO;
}


// ---------- 4. LOGIN COM E-MAIL E SENHA ----------

if (formLogin && inputEmail && inputSenha) {
    formLogin.addEventListener("submit", function (evento) {
        evento.preventDefault();

        mensagem.textContent = "";

        const email = inputEmail.value.trim();
        const senha = inputSenha.value;

        if (email === "" || senha === "") {
            mensagem.textContent = "Agente, preencha o e-mail e a senha."; 
            return;
        }

        autenticacao.signInWithEmailAndPassword(email, senha)
            .then(function (resposta) {
                const usuario = resposta.user;
                entrarComSucesso(usuario.displayName || "Agente", usuario.email);
            })
            .catch(function (erro) {
                mostrarErro(erro); 
                console.log("Erro de login:", erro.code, erro.message);
            });
    });
}


// ---------- 5. LOGIN COM GOOGLE ----------

if (btnGoogle) {
    btnGoogle.addEventListener("click", function () {
        mensagem.textContent = ""; 

        autenticacao.signInWithPopup(provedorGoogle)
            .then(function (resposta) {
                const usuario = resposta.user;
                entrarComSucesso(usuario.displayName, usuario.email);
            })
            .catch(function (erro) {
                mostrarErro(erro); 
                console.log("Erro Google:", erro.code, erro.message);
            });
    });
}


// ---------- 6. LOGIN COM GITHUB ----------

if (btnGithub) {
    btnGithub.addEventListener("click", function () {
        mensagem.textContent = ""; 

        autenticacao.signInWithPopup(provedorGithub)
            .then(function (resposta) {
                const usuario = resposta.user;

               
                const nomeGithub = resposta.additionalUserInfo
                    ? resposta.additionalUserInfo.username
                    : null;

                entrarComSucesso(
                    usuario.displayName || nomeGithub || "Dev",
                    usuario.email
                );
            })
            .catch(function (erro) {
                mostrarErro(erro); 
                console.log("Erro GitHub:", erro.code, erro.message);
            });
    });
}


// Confirmação
console.log("SpyCode: login carregado e Firebase conectado ✔");