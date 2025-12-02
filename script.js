// ===========================================
//  SHOW DE NOTÃO — SCRIPT FINAL CORRIGIDO
// ===========================================

let perguntas = [];
let perguntasSelecionadas = [];
let perguntaAtual = 0;
let alternativaSelecionada = null;
let pontos = 0;
let answeredCount = 0;

let pulosRestantes = 1;
let cartasRestantes = 1;
let consultaRestante = 1;

let bloqueado = false;

// TIMER CONSULTA
let timerConsultaAtivo = false;
let timerConsultaInterval = null;
let timerConsultaElemento = null;


// ===========================================
// CARREGAR PERGUNTAS
// ===========================================
async function carregarPerguntas() {
    try {
        const resp = await fetch("perguntas.json");
        perguntas = await resp.json();
        mostrarTelaInicial();
    } catch (e) {
        alert("Erro ao carregar perguntas.json");
        console.error(e);
    }
}


// ===========================================
// TELA INICIAL
// ===========================================
function mostrarTelaInicial() {
    document.body.innerHTML = `
        <div style="
            background:black;
            width:100%;
            height:100vh;
            color:white;
            display:flex;
            flex-direction:column;
            justify-content:center;
            align-items:center;
            font-family:sans-serif;
        ">
            <h1 id="tituloInicial" style="font-size:64px;font-weight:900;">
                SHOW DE NOTÃO
            </h1>
            <button id="btnIniciar" style="
                margin-top:30px;
                padding:12px 24px;
                font-size:24px;
                background:#007BFF;
                border:none;
                color:white;
                border-radius:8px;
                cursor:pointer;
            ">Iniciar</button>
        </div>
    `;

    setInterval(() => {
        const t = document.getElementById("tituloInicial");
        if (t) t.style.visibility = t.style.visibility === "hidden" ? "visible" : "hidden";
    }, 500);

    document.getElementById("btnIniciar").onclick = iniciarJogo;
}


// ===========================================
// INICIAR JOGO
// ===========================================
function iniciarJogo() {

    document.body.innerHTML = `
        <div id="jogo" style="padding:20px; font-family:sans-serif;">
            <div id="painelInfo" style="font-size:20px; font-weight:700; margin-bottom:12px;"></div>

            <div id="perguntaTexto" style="font-size:24px; margin-bottom:16px;"></div>

            <div id="alternativas" style="margin-bottom:20px;"></div>

            <div style="margin-bottom:12px;">
                <button id="puloBtn">Pular</button>
                <button id="cartasBtn">Cartas</button>
                <button id="consultaBtn">Consulta</button>
                <button id="confirmarBtn" disabled>Confirmar</button>
                <button id="pararBtn">Parar</button>
            </div>

            <div id="resultadoArea" class="hidden"></div>
        </div>
    `;

    perguntasSelecionadas = [...perguntas].sort(() => Math.random() - 0.5).slice(0, 7);

    perguntaAtual = 0;
    alternativaSelecionada = null;
    pontos = 0;
    answeredCount = 0;
    pulosRestantes = 1;
    cartasRestantes = 1;
    consultaRestante = 1;
    bloqueado = false;

    atualizarPainel();
    renderizarPergunta();
}


// ===========================================
// ATUALIZAR PAINEL
// ===========================================
function atualizarPainel() {
    const painel = document.getElementById("painelInfo");
    painel.innerText =
        `Pontuação: ${pontos.toFixed(1)}  |  Pergunta: ${Math.min(answeredCount + 1, 6)}/6`;
}


// ===========================================
// RENDERIZAR PERGUNTA
// ===========================================
function renderizarPergunta() {
    const p = perguntasSelecionadas[perguntaAtual];
    document.getElementById("perguntaTexto").innerText = p.q;

    const altDiv = document.getElementById("alternativas");
    altDiv.innerHTML = "";

    alternativaSelecionada = null;
    document.getElementById("confirmarBtn").disabled = true;

    p.a.forEach((texto, i) => {
        const div = document.createElement("div");
        div.className = "alternativa";
        div.dataset.index = i;
        div.style.padding = "10px";
        div.style.margin = "6px 0";
        div.style.border = "2px solid #333";
        div.style.borderRadius = "6px";
        div.style.cursor = "pointer";
        div.innerText = `${String.fromCharCode(65 + i)}) ${texto}`;
        div.addEventListener("click", selecionarAlternativa);
        altDiv.appendChild(div);
    });

    atualizarPainel();
}


// ===========================================
// SELEÇÃO DE ALTERNATIVA
// ===========================================
function selecionarAlternativa() {
    if (bloqueado) return;

    document.querySelectorAll(".alternativa").forEach(a =>
        a.style.background = "none"
    );

    this.style.background = "#222";
    alternativaSelecionada = Number(this.dataset.index);
    document.getElementById("confirmarBtn").disabled = false;
}


// ===========================================
// BLOQUEAR TIMER CONSULTA
// ===========================================
function bloquearTimerConsulta() {
    if (timerConsultaInterval) clearInterval(timerConsultaInterval);
    if (timerConsultaElemento) timerConsultaElemento.remove();

    timerConsultaInterval = null;
    timerConsultaElemento = null;
    timerConsultaAtivo = false;
}


// ===========================================
// FADE
// ===========================================
function fadeNext(callback) {

    bloquearTimerConsulta();
    bloqueado = true;

    const overlay = document.createElement("div");
    overlay.style = `
        position:fixed; top:0; left:0; width:100%; height:100%;
        background:rgba(0,0,0,0.85);
        display:flex; align-items:center; justify-content:center;
        color:white; font-size:36px; z-index:9999;
    `;
    overlay.innerText = "Próxima pergunta...";
    document.body.appendChild(overlay);

    setTimeout(() => {
        overlay.remove();
        bloqueado = false;
        callback();
    }, 2000);
}


// ===========================================
// CONFIRMAR RESPOSTA
// ===========================================
document.addEventListener("click", e => {
    if (e.target.id !== "confirmarBtn") return;
    if (alternativaSelecionada === null || bloqueado) return;

    const p = perguntasSelecionadas[perguntaAtual];
    const correta = p.c;

    const alternativas = document.querySelectorAll(".alternativa");

    alternativas.forEach(a => {
        const idx = Number(a.dataset.index);
        if (idx === correta) a.style.background = "green";
        if (idx === alternativaSelecionada && idx !== correta) a.style.background = "red";
    });

    bloqueado = true;
    bloquearTimerConsulta();

    setTimeout(() => {

        answeredCount++;

        // SE ACERTOU
        if (alternativaSelecionada === correta) {

            pontos += answeredCount === 6 ? 0.5 : 0.1;

            atualizarPainel();

            if (answeredCount === 5) {
                mostrarTelaContinuar();
                return;
            }

            fadeNext(() => {
                perguntaAtual++;
                if (answeredCount >= 6) mostrarTelaVitoria();
                else renderizarPergunta();
            });

        // ERROU
        } else {
            mostrarTelaPerdeu();
        }

    }, 2000);
});


// ===========================================
// TELA CONTINUAR OU PARAR
// ===========================================
function mostrarTelaContinuar() {

    bloqueado = true;

    const overlay = document.createElement("div");
    overlay.style = `
        position:fixed; top:0; left:0; width:100%; height:100%;
        background:rgba(0,0,0,0.9);
        display:flex; flex-direction:column;
        align-items:center; justify-content:center;
        color:white; font-size:24px; z-index:9999;
    `;

    overlay.innerHTML = `
        <h1 style="font-size:50px; margin-bottom:20px;">Última Pergunta!</h1>
        <p style="font-size:24px; margin-bottom:40px;">Deseja continuar ou parar?</p>
        <div>
            <button id="btnContinuar" style="padding:10px 20px; margin-right:20px; font-size:24px;">Continuar</button>
            <button id="btnPararAgora" style="padding:10px 20px; font-size:24px;">Parar</button>
        </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById("btnContinuar").onclick = () => {
        overlay.remove();
        bloqueado = false;
        pulosRestantes = 0;
        cartasRestantes = 0;
        consultaRestante = 0;
        document.getElementById("puloBtn").disabled = true;
        document.getElementById("cartasBtn").disabled = true;
        document.getElementById("consultaBtn").disabled = true;

        perguntaAtual++;
        renderizarPergunta();
    };

    document.getElementById("btnPararAgora").onclick = () => {
        overlay.remove();
        mostrarTelaParou();
    };
}


// ===========================================
// BOTÃO PARAR (a qualquer momento)
// ===========================================
document.addEventListener("click", e => {
    if (e.target.id !== "pararBtn") return;
    mostrarTelaParou();
});


// ===========================================
// TELA PAROU
// ===========================================
function mostrarTelaParou() {

    bloquearTimerConsulta();

    document.body.innerHTML = `
        <div style="
            background:black; width:100%; height:100vh;
            display:flex; flex-direction:column;
            justify-content:center; align-items:center;
            color:white; font-family:sans-serif;
            text-align:center;
        ">
            <h1 style="font-size:48px;">Você parou!</h1>
            <p style="font-size:28px; margin-top:20px;">
                Sua pontuação final foi:<br>
                <strong>${pontos.toFixed(1)}</strong>
            </p>
        </div>
    `;
}


// ===========================================
// TELA PERDEU TUDO
// ===========================================
function mostrarTelaPerdeu() {

    bloquearTimerConsulta();

    document.body.innerHTML = `
        <div style="
            background:black; width:100%; height:100vh;
            display:flex; justify-content:center; align-items:center;
        ">
            <div style="
                font-size:72px;
                color:red;
                font-weight:900;
                -webkit-text-stroke:3px white;
                text-shadow:0 0 12px rgba(255,255,255,0.8);
                animation: piscar 1s infinite;
            ">
                PERDEU TUDO
            </div>
        </div>

        <style>
            @keyframes piscar {
                0% { opacity:1; }
                50% { opacity:0.3; }
                100% { opacity:1; }
            }
        </style>
    `;
}


// ===========================================
// TELA VITÓRIA — NOTÃO
// ===========================================
function mostrarTelaVitoria() {

    bloquearTimerConsulta();

    document.body.innerHTML = `
        <div style="
            background:black;
            width:100%;
            height:100vh;
            display:flex;
            flex-direction:column;
            justify-content:center;
            align-items:center;
            color:white;
            font-family:sans-serif;
            text-align:center;
        ">
            
            <div id="notao" style="
                font-size:72px;
                font-weight:900;
                animation: cores 1s infinite;
            ">NOTÃO!!!</div>

            <p style="font-size:28px; margin-top:20px;">
                Parabéns, você ganhou <strong>1 ponto</strong> na média!
            </p>
        </div>

        <style>
            @keyframes cores {
                0% { color:red; }
                20% { color:yellow; }
                40% { color:lime; }
                60% { color:cyan; }
                80% { color:magenta; }
                100% { color:white; }
            }
        </style>
    `;
}


// ===========================================
// AJUDA — CARTAS
// ===========================================
document.addEventListener("click", e => {
    if (e.target.id !== "cartasBtn") return;

    if (cartasRestantes <= 0 || bloqueado) return;

    let qtd = prompt("Quantas alternativas deseja eliminar? (0 a 3)");

    if (qtd === null) return;
    qtd = Number(qtd);

    if (isNaN(qtd) || qtd < 0 || qtd > 3) {
        alert("Digite um número entre 0 e 3!");
        return;
    }

    cartasRestantes--;
    document.getElementById("cartasBtn").disabled = true;

    const p = perguntasSelecionadas[perguntaAtual];
    const alternativas = [...document.querySelectorAll(".alternativa")];
    const erradas = alternativas.filter(a => Number(a.dataset.index) !== p.c);

    qtd = Math.min(qtd, erradas.length);

    erradas.sort(() => Math.random() - 0.5);
    erradas.slice(0, qtd).forEach(a => {
        a.style.opacity = "0.25";
        a.style.pointerEvents = "none";
    });
});


// ===========================================
// AJUDA — CONSULTA (90s)
// ===========================================
document.addEventListener("click", e => {
    if (e.target.id !== "consultaBtn") return;
    if (consultaRestante <= 0 || bloqueado) return;

    consultaRestante--;
    document.getElementById("consultaBtn").disabled = true;

    iniciarTimerConsulta(90);
});


function iniciarTimerConsulta(seg) {

    bloquearTimerConsulta();

    timerConsultaAtivo = true;
    let tempo = seg;

    timerConsultaElemento = document.createElement("div");
    timerConsultaElemento.id = "timerConsulta";
    timerConsultaElemento.style = `
        position:fixed; top:12px; right:12px;
        background:#111; padding:8px 12px;
        border-radius:8px; font-size:20px;
        font-weight:700; color:white;
        z-index:9999;
    `;
    document.body.appendChild(timerConsultaElemento);

    function atualizar() {
        const m = Math.floor(tempo / 60);
        const s = (tempo % 60).toString().padStart(2, "0");

        timerConsultaElemento.innerText = `Consulta: ${m}:${s}`;
        tempo--;

        if (tempo < 0) bloquearTimerConsulta();
    }

    atualizar();

    timerConsultaInterval = setInterval(() => {
        if (!timerConsultaAtivo) return;
        atualizar();
    }, 1000);
}


// ===========================================
// PULAR PERGUNTA
// ===========================================
document.addEventListener("click", e => {
    if (e.target.id !== "puloBtn") return;
    if (pulosRestantes <= 0 || bloqueado) return;

    pulosRestantes--;
    document.getElementById("puloBtn").disabled = true;

    bloquearTimerConsulta();

    // Remove a pergunta atual
    const removida = perguntasSelecionadas.splice(perguntaAtual, 1)[0];

    // Escolhe nova pergunta fora das 7 selecionadas
    const disponiveis = perguntas.filter(p => !perguntasSelecionadas.includes(p));

    const nova = disponiveis[Math.floor(Math.random() * disponiveis.length)];
    perguntasSelecionadas.push(nova);

    fadeNext(() => renderizarPergunta());
});


// ===========================================
// INICIAR SCRIPT
// ===========================================
carregarPerguntas();
