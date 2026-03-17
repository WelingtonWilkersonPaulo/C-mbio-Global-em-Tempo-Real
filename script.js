const API_KEY = '96bebbf3f15f4249fae6d2f9'; 
const BASE_URL = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`;

const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('fromCurrency');
const toCurrency = document.getElementById('toCurrency');
const convertBtn = document.getElementById('convertBtn');
const resultContainer = document.getElementById('resultContainer');
const finalValue = document.getElementById('finalValue');
const exchangeRateText = document.getElementById('exchangeRateText');
const typingText = document.getElementById('typingText');
const cameraFlash = document.querySelector('.camera-flash');

// Efeito de Computação no Título da Foto
const typeWriterEffect = (text) => {
    typingText.innerText = "";
    let i = 0;
    const interval = setInterval(() => {
        typingText.innerText += text.charAt(i);
        i++;
        if (i >= text.length) clearInterval(interval);
    }, 40);
};

window.addEventListener('DOMContentLoaded', () => {
    const savedFrom = localStorage.getItem('from');
    const savedTo = localStorage.getItem('to');
    if (savedFrom) fromCurrency.value = savedFrom;
    if (savedTo) toCurrency.value = savedTo;
    setTimeout(() => { typeWriterEffect("Jogador Sendo Avaliado"); }, 800);
});

// Flash das câmeras
function triggerFlash() {
    cameraFlash.classList.remove('flash-anim');
    void cameraFlash.offsetWidth; 
    cameraFlash.classList.add('flash-anim');
}

// ==========================================
// INTELIGÊNCIA: JOGO ENTRE MOEDAS (DERBY)
// ==========================================
function updateMatchScore(currA, currB, rateA, rateB) {
    // Calculando força em relação ao Dólar Base
    const powerA = 1 / rateA; 
    const powerB = 1 / rateB;
    const ratio = powerA / powerB;

    let goalsA = 0, goalsB = 0;
    let commentary = "";

    // Lógica para definir os gols (A moeda mais cara ganha o jogo!)
    if (ratio >= 5) { goalsA = 4; goalsB = 0; commentary = `MASSACRE! ${currA} provou ser a realeza do mercado.`; }
    else if (ratio >= 2) { goalsA = 3; goalsB = 0; commentary = `Domínio absoluto do ${currA}. Moeda em altíssima!`; }
    else if (ratio > 1.1) { goalsA = 2; goalsB = 1; commentary = `Jogo apertado, mas ${currA} levou a melhor na economia.`; }
    else if (ratio >= 0.9 && ratio <= 1.1) { goalsA = 1; goalsB = 1; commentary = `Clássico Equilibrado! Empate técnico no mercado.`; }
    else if (ratio > 0.5) { goalsA = 1; goalsB = 2; commentary = `${currB} conseguiu a virada! Forte investida.`; }
    else if (ratio > 0.2) { goalsA = 0; goalsB = 3; commentary = `Vitória esmagadora do ${currB}. Controle total!`; }
    else { goalsA = 0; goalsB = 4; commentary = `Goleada Histórica! ${currB} destruiu o poder financeiro adversário.`; }

    document.getElementById('teamA').innerText = currA;
    document.getElementById('teamB').innerText = currB;

    let tickA = 0;
    const maxTicks = 20;
    const scoreElementA = document.getElementById('scoreA');
    const scoreElementB = document.getElementById('scoreB');
    
    // Reset de Cores Vencedor/Perdedor
    const homeCard = document.querySelector('.team-home');
    const awayCard = document.querySelector('.team-away');
    homeCard.className = 'team-card team-home';
    awayCard.className = 'team-card team-away';

    // Animação dos placares (Rolando como roleta)
    const interval = setInterval(() => {
        scoreElementA.innerText = Math.floor(Math.random() * 5);
        scoreElementB.innerText = Math.floor(Math.random() * 5);
        tickA++;
        
        if (tickA >= maxTicks) {
            clearInterval(interval);
            scoreElementA.innerText = goalsA;
            scoreElementB.innerText = goalsB;
            document.getElementById('matchStatus').innerText = commentary;

            // Aplica Design VIP ao Vencedor
            if(goalsA > goalsB) { homeCard.classList.add('winner'); awayCard.classList.add('loser'); }
            else if(goalsB > goalsA) { awayCard.classList.add('winner'); homeCard.classList.add('loser'); }
        }
    }, 50);
}

// Animação Rolagem de Valor Financeiro
function scoreboardSpin(targetValue, currencyCode, element) {
    let ticks = 0;
    const interval = setInterval(() => {
        const randomNum = (Math.random() * targetValue * 1.5).toFixed(2);
        element.innerText = new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode }).format(randomNum);
        ticks++;
        if (ticks >= 20) {
            clearInterval(interval);
            element.innerText = new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode }).format(targetValue);
        }
    }, 40);
}

async function convertCurrency() {
    const amount = amountInput.value;
    const from = fromCurrency.value;
    const to = toCurrency.value;

    if (amount === "" || amount <= 0) {
        typeWriterEffect("Negociação Recusada. Montante inválido.");
        return;
    }

    convertBtn.querySelector('.btn-text').innerText = "AVALIANDO PROPOSTA...";
    convertBtn.disabled = true;
    typeWriterEffect("Consultando Mercado...");

    try {
        const response = await fetch(BASE_URL);
        const data = await response.json();

        if (data.result === "success") {
            const rates = data.conversion_rates;
            const rateFrom = rates[from];
            const rateTo = rates[to];
            const result = (amount / rateFrom) * rateTo;

            exchangeRateText.innerText = `Cotação Oficial da FIFA: 1 ${from} = ${((1 / rateFrom) * rateTo).toFixed(4)} ${to}`;
            
            triggerFlash(); 
            resultContainer.classList.remove('hidden');
            
            scoreboardSpin(result, to, finalValue);
            updateMatchScore(from, to, rateFrom, rateTo);

            localStorage.setItem('from', from);
            localStorage.setItem('to', to);
            setTimeout(() => { typeWriterEffect("NEGÓCIO FECHADO!"); }, 800);
        }
    } catch (error) {
        console.error("Erro:", error);
        typeWriterEffect("Falha na conexão global.");
    } finally {
        setTimeout(() => {
            convertBtn.querySelector('.btn-text').innerText = "PROCESSAR LANCE";
            convertBtn.disabled = false;
        }, 1000);
    }
}

document.getElementById('swapBtn').addEventListener('click', () => {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    if(amountInput.value > 0) convertCurrency();
});

amountInput.addEventListener('keypress', (e) => {
    if(e.key === 'Enter') convertCurrency();
});
convertBtn.addEventListener('click', convertCurrency);