// ====== TEMPLATE HTML + CSS ======
const page = `
<style>
  :root{
    --bg:#07111f;
    --panel:#112240;
    --panel2:#0b1b33;
    --text:#e7eefc;
    --muted:#9fb0d0;
    --accent:#27c26c;
    --danger:#ff5c5c;
    --gold:#ffcc66;
    --active:#4ee58f;
  }
  *{box-sizing:border-box}
  body{
    margin:0;
    font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;
    background:radial-gradient(circle at top,#12305e 0,#07111f 45%,#040913 100%);
    color:var(--text);
  }
  a{color:inherit}
  .wrap{max-width:1200px;margin:0 auto;padding:24px}
  .top{
    display:flex;
    justify-content:space-between;
    gap:16px;
    align-items:center;
    flex-wrap:wrap;
    padding:18px 20px;
    background:rgba(17,34,64,.9);
    border:1px solid rgba(255,255,255,.08);
    border-radius:20px;
    backdrop-filter:blur(8px);
  }
  .brand h1{margin:0;font-size:1.5rem}
  .brand p{margin:6px 0 0;color:var(--muted)}
  .badge{
    padding:10px 14px;
    border-radius:999px;
    background:rgba(39,194,108,.15);
    color:#8ff0ba;
    border:1px solid rgba(39,194,108,.35);
    font-weight:700;
  }
  .nav{
    display:flex;
    gap:8px;
    flex-wrap:wrap;
  }
  .nav button{
    border-radius:999px;
    padding:8px 14px;
    border:0;
    background:#1b2f57;
    color:var(--text);
    cursor:pointer;
    font-size:.9rem;
  }
  .nav button.active{
    background:var(--accent);
    color:#03210f;
  }

  .section{
    margin-top:20px;
    display:none;
  }
  .section.active{
    display:block;
  }

  .card{
    background:linear-gradient(180deg,rgba(17,34,64,.95),rgba(11,27,51,.95));
    border:1px solid rgba(255,255,255,.08);
    border-radius:20px;
    padding:20px;
    box-shadow:0 20px 50px rgba(0,0,0,.25);
    margin-bottom:16px;
  }
  .card h2{margin:0 0 14px;font-size:1.2rem}
  .muted{color:var(--muted)}
  .big{font-size:2rem;font-weight:800}
  .footer{
    margin-top:18px;
    color:var(--muted);
    font-size:.92rem;
    text-align:center;
  }

  .saldo{
    display:flex;
    justify-content:space-between;
    align-items:center;
    gap:12px;
    padding:14px 16px;
    border-radius:16px;
    background:rgba(255,255,255,.04);
    border:1px solid rgba(255,255,255,.06);
    margin-top:14px;
  }
  label{
    display:block;
    margin:12px 0 8px;
    color:#d7e3ff;
    font-weight:600;
  }
  input,select{
    width:100%;
    padding:12px 14px;
    border-radius:12px;
    border:1px solid rgba(255,255,255,.12);
    background:var(--panel2);
    color:var(--text);
    outline:none;
  }
  button,.btn{
    border:0;
    border-radius:12px;
    padding:12px 16px;
    font-weight:700;
    cursor:pointer;
    text-decoration:none;
    display:inline-flex;
    align-items:center;
    justify-content:center;
    transition:all .15s ease;
  }
  .primary{
    background:linear-gradient(180deg,#4ee58f,#27c26c);
    color:#03210f;
  }
  .secondary{
    background:#1b2f57;
    color:var(--text);
    border:1px solid rgba(255,255,255,.08);
  }
  .primary:hover, .secondary:hover{
    filter:brightness(1.1);
  }

  /* Roulette specific */
  .roulette-grid{
    display:grid;
    grid-template-columns:1.1fr .9fr;
    gap:20px;
  }
  @media(max-width:900px){
    .roulette-grid{grid-template-columns:1fr}
  }
  .rouletteBox{
    display:grid;
    place-items:center;
    min-height:220px;
    border-radius:18px;
    background:radial-gradient(circle at center,rgba(255,255,255,.08),rgba(255,255,255,.02));
    border:1px solid rgba(255,255,255,.08);
    position:relative;
    overflow:hidden;
  }
  .wheel{
    width:170px;
    height:170px;
    border-radius:50%;
    display:grid;
    place-items:center;
    background:conic-gradient(from 0deg,#d62f2f 0 10%,#111 10% 20%,#d62f2f 20% 30%,#111 30% 40%,#d62f2f 40% 50%,#111 50% 60%,#d62f2f 60% 70%,#111 70% 80%,#d62f2f 80% 90%,#111 90% 100%);
    border:10px solid #d9b45a;
    box-shadow:0 0 0 10px rgba(255,255,255,.04),0 20px 40px rgba(0,0,0,.35);
    transition:transform 1.6s cubic-bezier(.2,.8,.15,1);
  }
  .wheelInner{
    width:108px;
    height:108px;
    border-radius:50%;
    background:radial-gradient(circle at 35% 30%,#2d4f92,#0b1630);
    display:grid;
    place-items:center;
    font-size:2.2rem;
    font-weight:900;
    color:#fff;
    border:2px solid rgba(255,255,255,.18);
  }
  .pointer{
    position:absolute;
    top:20px;
    width:0;
    height:0;
    border-left:16px solid transparent;
    border-right:16px solid transparent;
    border-top:28px solid var(--gold);
    filter:drop-shadow(0 4px 6px rgba(0,0,0,.4));
  }
  .chips{
    display:grid;
    grid-template-columns:repeat(3,1fr);
    gap:10px;
    margin-top:14px;
  }
  @media(max-width:520px){
    .chips{grid-template-columns:1fr 1fr}
  }
  .chip{
    padding:10px 12px;
    border-radius:12px;
    background:#1a2d52;
    border:1px solid rgba(255,255,255,.08);
    text-align:center;
    cursor:pointer;
    user-select:none;
    transition:all .1s ease;
  }
  .chip:hover{background:#223a6a;}
  .chip.active{
    background:var(--active);
    color:#022b12;
    border-color:var(--active);
    box-shadow:0 0 0 3px rgba(39,194,108,.35);
    transform:translateY(1px);
  }
  .history{
    display:flex;
    gap:8px;
    flex-wrap:wrap;
    margin-top:10px;
  }
  .ball{
    width:34px;
    height:34px;
    border-radius:50%;
    display:grid;
    place-items:center;
    font-weight:800;
    color:#fff;
    background:#d62f2f;
    border:1px solid rgba(255,255,255,.15);
  }
  .ball.black{background:#111}
  .ball.green{background:#1f9d55}

  /* Overlay win/lose */
  .overlay{
    position:fixed;
    inset:0;
    background:rgba(0,0,0,.75);
    display:none;
    align-items:center;
    justify-content:center;
    z-index:9999;
  }
  .overlay.show{display:flex;}
  .modal{
    background:linear-gradient(180deg,#1a2d52,#0b1630);
    border:1px solid rgba(255,255,255,.15);
    border-radius:24px;
    padding:28px 24px;
    text-align:center;
    max-width:90%;
    width:360px;
    box-shadow:0 30px 70px rgba(0,0,0,.5);
  }
  .win-title{color:#8ff0ba;}
  .lose-title{color:#ffb0b0;}

  /* Gratta e vinci */
  .scratch-card{
    margin-top:16px;
    display:grid;
    gap:12px;
  }
  .scratch-area{
    width:100%;
    max-width:320px;
    height:180px;
    border-radius:18px;
    background:#0b1630;
    border:2px dashed rgba(255,255,255,.2);
    display:grid;
    place-items:center;
    position:relative;
    overflow:hidden;
  }
  .scratch-bg{
    position:absolute;
    inset:0;
    display:grid;
    place-items:center;
    color:#fbbf24;
    font-size:2rem;
    font-weight:800;
  }
  .scratch-cover{
    position:absolute;
    inset:0;
    background:repeating-linear-gradient(
      -45deg,
      #475569,
      #475569 10px,
      #1f2937 10px,
      #1f2937 20px
    );
    cursor:grab;
    opacity:1;
    transition:opacity .4s ease;
  }
  .scratch-cover.revealed{
    opacity:0;
    pointer-events:none;
  }
  .scratch-info{
    color:var(--muted);
    font-size:.95rem;
  }
</style>

<div class="wrap">
  <header class="top">
    <div class="brand">
      <h1>Casino Demo</h1>
      <p>Giochi gratuiti con crediti virtuali.</p>
    </div>
    <div class="badge">Nessun denaro reale</div>
  </header>

  <nav class="nav">
    <button data-section="home" class="active">Home</button>
    <button data-section="roulette">Roulette</button>
    <button data-section="scratch">Gratta e Vinci</button>
  </nav>

  <!-- HOME -->
  <section id="section-home" class="section active">
    <div class="card">
      <h2>Benvenuto nella lobby</h2>
      <p class="muted">Scegli un gioco e divertiti con crediti demo non convertibili in denaro.</p>
      <div class="saldo">
        <div>
          <div class="muted small">Saldo complessivo</div>
          <div class="big" id="balanceHome">1000</div>
        </div>
        <div class="muted small">Valuta: crediti demo</div>
      </div>
    </div>

    <div class="card">
      <h2>Giochi disponibili</h2>
      <p class="muted">Seleziona un gioco dal menu in alto:</p>
      <ul>
        <li>Roulette demo</li>
        <li>Gratta e Vinci virtuale</li>
      </ul>
    </div>
  </section>

  <!-- ROULETTE -->
  <section id="section-roulette" class="section">
    <div class="card">
      <h2>Roulette</h2>
      <div class="saldo">
        <div>
          <div class="muted small">Crediti disponibili</div>
          <div class="big" id="balanceRoulette">1000</div>
        </div>
        <div class="muted small">Moneta: crediti demo</div>
      </div>

      <label for="betType">Tipo di puntata</label>
      <select id="betType">
        <option value="red">Rosso</option>
        <option value="black">Nero</option>
        <option value="number">Numero preciso</option>
        <option value="even">Pari</option>
        <option value="odd">Dispari</option>
      </select>

      <label for="betNumber">Numero (solo per puntata su numero)</label>
      <input id="betNumber" type="number" min="0" max="36" value="7" />

      <label for="betAmount">Importo puntata</label>
      <input id="betAmount" type="number" min="1" value="50" />

      <div class="buttons">
        <button class="primary" id="spinBtn">Gira la roulette</button>
        <button class="secondary" id="resetRouletteBtn">Reset saldo</button>
      </div>

      <div id="resultMsg" style="margin-top:14px;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.07);min-height:52px;">
        Scegli una puntata e gira la roulette.
      </div>
    </div>

    <div class="card">
      <div class="roulette-grid">
        <div>
          <h2>Ruota</h2>
          <div class="rouletteBox">
            <div class="pointer"></div>
            <div class="wheel" id="wheel">
              <div class="wheelInner" id="wheelNumber">?</div>
            </div>
          </div>
        </div>

        <div>
          <h2>Puntate rapide</h2>
          <div class="chips">
            <div class="chip" data-type="red">Rosso 2x</div>
            <div class="chip" data-type="black">Nero 2x</div>
            <div class="chip" data-type="even">Pari 2x</div>
            <div class="chip" data-type="odd">Dispari 2x</div>
            <div class="chip" data-type="number">Numero 36x</div>
            <div class="chip" data-type="zero">0 = casa</div>
          </div>
          <h2 style="margin-top:16px;">Ultimi risultati</h2>
          <div class="history" id="history"></div>
        </div>
      </div>
    </div>
  </section>

  <!-- GRATTA E VINCI -->
  <section id="section-scratch" class="section">
    <div class="card">
      <h2>Gratta e Vinci</h2>
      <div class="saldo">
        <div>
          <div class="muted small">Crediti disponibili</div>
          <div class="big" id="balanceScratch">1000</div>
        </div>
        <div class="muted small">Moneta: crediti demo</div>
      </div>

      <div class="scratch-card">
        <p class="scratch-info">
          Clicca su "Nuovo biglietto", poi trascina il mouse sopra l'area grigia per grattare e scoprire se hai vinto.
        </p>

        <div class="scratch-area">
          <div class="scratch-bg" id="scratchPrize">?</div>
          <div class="scratch-cover" id="scratchCover"></div>
        </div>

        <div class="buttons">
          <button class="primary" id="newTicketBtn">Nuovo biglietto</button>
        </div>

        <div id="scratchMsg" style="margin-top:10px;color:var(--muted);min-height:24px;">
          Premi "Nuovo biglietto" per iniziare.
        </div>
      </div>
    </div>
  </section>

  <div class="footer">Solo per intrattenimento. Nessun denaro reale, nessuna vincita reale.</div>
</div>

<div class="overlay" id="overlay">
  <div class="modal">
    <h2 id="modalTitle"></h2>
    <div class="big" id="modalText"></div>
    <button class="primary" id="retryBtn">Riprova</button>
  </div>
</div>
`;

document.body.innerHTML = page;

// ====== LOGICA COMUNE ======
const JSConfettiLib = window.JSConfetti;
const jsConfetti = new JSConfettiLib();

let balance = Number(localStorage.getItem("casino_balance")) || 1000;

const balanceHome = document.getElementById("balanceHome");
const balanceRoulette = document.getElementById("balanceRoulette");
const balanceScratch = document.getElementById("balanceScratch");

function updateBalances() {
  balanceHome.textContent = balance;
  balanceRoulette.textContent = balance;
  balanceScratch.textContent = balance;
  localStorage.setItem("casino_balance", String(balance));
}
updateBalances();

// ====== NAVIGAZIONE TRA SEZIONI ======
const navButtons = document.querySelectorAll(".nav button");
const sections = {
  home: document.getElementById("section-home"),
  roulette: document.getElementById("section-roulette"),
  scratch: document.getElementById("section-scratch"),
};

navButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const target = btn.dataset.section;
    navButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    Object.keys(sections).forEach(key => {
      sections[key].classList.toggle("active", key === target);
    });
  });
});

// ====== ROULETTE ======
const resultMsg = document.getElementById("resultMsg");
const spinBtn = document.getElementById("spinBtn");
const resetRouletteBtn = document.getElementById("resetRouletteBtn");
const betType = document.getElementById("betType");
const betNumber = document.getElementById("betNumber");
const betAmount = document.getElementById("betAmount");
const wheel = document.getElementById("wheel");
const wheelNumber = document.getElementById("wheelNumber");
const historyEl = document.getElementById("history");
const chips = document.querySelectorAll(".chip");
const overlay = document.getElementById("overlay");
const modalTitle = document.getElementById("modalTitle");
const modalText = document.getElementById("modalText");
const retryBtn = document.getElementById("retryBtn");

let rotation = 0;
const redNumbers = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

function colorOf(n){
  if(n===0) return "green";
  return redNumbers.has(n) ? "red" : "black";
}

function addHistory(n){
  const b = document.createElement("div");
  b.className = "ball " + colorOf(n);
  b.textContent = n;
  historyEl.prepend(b);
  while(historyEl.children.length>8) historyEl.removeChild(historyEl.lastChild);
}

function showOverlay(isWin, text1){
  modalTitle.className = isWin ? "win-title" : "lose-title";
  modalTitle.textContent = isWin ? "Hai vinto!" : "Hai perso";
  modalText.textContent = text1;
  overlay.classList.add("show");
}
function hideOverlay(){
  overlay.classList.remove("show");
}

function spin(){
  const amount = Number(betAmount.value);
  const type = betType.value;
  const numberBet = Number(betNumber.value);

  if(!Number.isFinite(amount) || amount <= 0){
    resultMsg.textContent = "Inserisci una puntata valida.";
    resultMsg.style.color = "#ffb0b0";
    return;
  }
  if(amount > balance){
    resultMsg.textContent = "Saldo insufficiente.";
    resultMsg.style.color = "#ffb0b0";
    return;
  }

  balance -= amount;
  let win = 0;
  const number = Math.floor(Math.random() * 37);
  const isRed = redNumbers.has(number);
  const isBlack = number !== 0 && !isRed;

  if(type === "red" && isRed) win = amount * 2;
  else if(type === "black" && isBlack) win = amount * 2;
  else if(type === "even" && number !== 0 && number % 2 === 0) win = amount * 2;
  else if(type === "odd" && number % 2 === 1) win = amount * 2;
  else if(type === "number" && numberBet === number) win = amount * 36;

  const isWin = win > 0;
  const text = isWin
    ? `Hai vinto ${win - amount} crediti.`
    : `Hai perso ${amount} crediti.`;

  balance += win;
  updateBalances();
  rotation += 720 + (number * 10);
  wheel.style.transform = `rotate(${rotation}deg)`;
  wheelNumber.textContent = number;
  addHistory(number);

  setTimeout(() => {
    if(isWin){
      jsConfetti.addConfetti({
        confettiNumber: 150,
        confettiColors: ['#ff0a54','#ff477e','#ff7096','#4ee58f','#27c26c','#ffcc66','#6ecbff']
      });
    }
    showOverlay(isWin, text);
  }, 1600);
}

function resetRoulette(){
  balance = 1000;
  updateBalances();
  historyEl.innerHTML = "";
  wheelNumber.textContent = "?";
  resultMsg.textContent = "Saldo resettato. Pronto per giocare.";
  resultMsg.style.color = "#e7eefc";
  hideOverlay();
}

spinBtn.addEventListener("click", spin);
resetRouletteBtn.addEventListener("click", resetRoulette);
retryBtn.addEventListener("click", hideOverlay);

chips.forEach(chip=>{
  chip.addEventListener("click", () => {
    chips.forEach(c=>c.classList.remove("active"));
    chip.classList.add("active");
    const type = chip.dataset.type;
    if(type === "zero"){
      betType.value = "number";
      betNumber.value = 0;
    } else {
      betType.value = type;
    }
  });
});

// ====== GRATTA E VINCI ======
const scratchPrizeEl = document.getElementById("scratchPrize");
const scratchCover = document.getElementById("scratchCover");
const scratchMsg = document.getElementById("scratchMsg");
const newTicketBtn = document.getElementById("newTicketBtn");

let currentPrize = 0;
let scratched = false;

function generateTicket(){
  // 30% vinci 100, 10% vinci 500, altrimenti 0
  const r = Math.random();
  if(r < 0.10){
    currentPrize = 500;
  } else if(r < 0.40){
    currentPrize = 100;
  } else {
    currentPrize = 0;
  }
  scratched = false;
  scratchPrizeEl.textContent = currentPrize > 0 ? currentPrize + "✦" : "0";
  scratchCover.classList.remove("revealed");
  scratchMsg.textContent = "Gratta l'area per scoprire il premio.";
  scratchMsg.style.color = "#9fb0d0";
}

newTicketBtn.addEventListener("click", () => {
  generateTicket();
});

scratchCover.addEventListener("mousedown", () => {
  scratchCover.style.opacity = "0.3";
});
scratchCover.addEventListener("mouseup", () => {
  scratchCover.style.opacity = "1";
  scratchCover.classList.add("revealed");
  if(!scratched){
    scratched = true;
    if(currentPrize > 0){
      balance += currentPrize;
      updateBalances();
      scratchMsg.textContent = `Hai vinto ${currentPrize} crediti!`;
      scratchMsg.style.color = "#8ff0ba";
      jsConfetti.addConfetti({
        confettiNumber: 120,
        confettiColors: ['#4ee58f','#27c26c','#ffcc66','#6ecbff']
      });
    } else {
      scratchMsg.textContent = "Biglietto non vincente. Riprova!";
      scratchMsg.style.color = "#ffb0b0";
    }
  }
});

// inizializza un primo biglietto
generateTicket();