const page = `
<style>
  :root{
    --bg0:#09070a;
    --bg1:#121014;
    --bg2:#1a1214;
    --panel:rgba(255,255,255,.06);
    --panel2:rgba(255,255,255,.09);
    --line:rgba(255,255,255,.12);
    --text:#f4efe6;
    --muted:#c8beb0;
    --gold:#f6d57a;
    --gold2:#d9a441;
    --red:#c84a4a;
    --shadow:0 24px 70px rgba(0,0,0,.55);
    --shadow-soft:0 10px 24px rgba(0,0,0,.32);
  }

  *{box-sizing:border-box}
  html,body{margin:0;padding:0}
  body{
    font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;
    color:var(--text);
    min-height:100vh;
    background:
      radial-gradient(circle at top, rgba(246,213,122,.12), transparent 30%),
      radial-gradient(circle at 20% 20%, rgba(200,74,74,.16), transparent 20%),
      linear-gradient(180deg,var(--bg0),var(--bg1) 42%,var(--bg2));
    overflow-x:hidden;
  }

  .wrap{max-width:1280px;margin:0 auto;padding:24px}
  .top{
    display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;
    padding:20px 22px 20px 70px;border-radius:28px;border:1px solid var(--line);
    background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.04));
    backdrop-filter:blur(16px);
    box-shadow:var(--shadow);
    position:relative;
  }
  .brand h1{margin:0;font-size:1.7rem;letter-spacing:.4px;color:#fff}
  .brand p{margin:7px 0 0;color:var(--muted)}
  .badge{
    padding:10px 14px;border-radius:999px;background:rgba(246,213,122,.12);
    border:1px solid rgba(246,213,122,.25);color:#fff;font-weight:800;box-shadow:var(--shadow-soft)
  }

  .menu-toggle{
    position:absolute;left:18px;top:18px;
    width:38px;height:38px;border-radius:12px;
    background:rgba(255,255,255,.07);border:1px solid var(--line);
    display:grid;place-items:center;cursor:pointer;
  }
  .menu-toggle span{
    display:block;width:18px;height:2px;background:#fff;border-radius:999px;position:relative
  }
  .menu-toggle span::before,.menu-toggle span::after{
    content:"";position:absolute;left:0;width:18px;height:2px;background:#fff;border-radius:999px
  }
  .menu-toggle span::before{top:-6px}
  .menu-toggle span::after{top:6px}

  .side-menu{
    position:fixed;inset:0 auto 0 0;width:min(320px,88vw);z-index:12000;
    transform:translateX(-105%);transition:transform .28s ease;
    background:linear-gradient(180deg,rgba(18,16,20,.98),rgba(10,9,11,.98));
    border-right:1px solid rgba(246,213,122,.18);
    box-shadow:20px 0 60px rgba(0,0,0,.45);
    padding:18px;
  }
  .side-menu.open{transform:translateX(0)}
  .side-menu h3{margin:10px 0 14px;font-size:1.1rem;color:#fff}
  .side-menu .menu-group{display:grid;gap:10px}
  .side-menu button{
    width:100%;
    justify-content:flex-start;
    border-radius:16px;padding:14px 14px;border:1px solid var(--line);
    background:rgba(255,255,255,.05);color:#fff;cursor:pointer;font-weight:800;
    transition:transform .18s ease, background .18s ease, border-color .18s ease;
    text-align:left;
  }
  .side-menu button:hover{transform:translateX(2px);background:rgba(255,255,255,.08);border-color:rgba(246,213,122,.22)}
  .side-menu .section-link.active{background:linear-gradient(180deg,rgba(246,213,122,.22),rgba(217,164,65,.16));border-color:rgba(246,213,122,.35)}
  .side-close{
    margin-bottom:12px;width:38px;height:38px;border-radius:12px;
    background:rgba(255,255,255,.06);border:1px solid var(--line);color:#fff;cursor:pointer
  }
  .side-note{margin-top:16px;color:#cfc6b8;font-size:.92rem;line-height:1.4}

  .scrim{
    position:fixed;inset:0;background:rgba(0,0,0,.56);z-index:11900;display:none;
    backdrop-filter:blur(3px);
  }
  .scrim.show{display:block}

  .section{margin-top:20px;display:none;animation:fadeIn .22s ease}
  .section.active{display:block}
  @keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

  .card{
    background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.04));
    border:1px solid var(--line);border-radius:28px;padding:20px;
    box-shadow:var(--shadow);margin-bottom:16px;
    backdrop-filter:blur(14px)
  }

  .card h2{margin:0 0 14px;font-size:1.2rem;color:#fff}
  .muted{color:var(--muted)}
  .big{font-size:2rem;font-weight:900;letter-spacing:.5px;color:#fff}
  .footer{margin-top:18px;color:#cfc6b8;font-size:.92rem;text-align:center;opacity:.92}

  .saldo{
    display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 16px;
    border-radius:18px;background:rgba(255,255,255,.05);border:1px solid var(--line);margin-top:14px
  }

  label{display:block;margin:12px 0 8px;color:#fff;font-weight:700}
  input,select{
    width:100%;padding:12px 14px;border-radius:14px;border:1px solid var(--line);
    background:rgba(255,255,255,.92);color:#111;outline:none;
    transition:box-shadow .16s ease, transform .16s ease, background .16s ease, border-color .16s ease;
  }
  input:focus,select:focus{box-shadow:0 0 0 3px rgba(246,213,122,.22);border-color:rgba(246,213,122,.6);background:#fff}

  button,.btn{
    border:0;border-radius:14px;padding:12px 16px;font-weight:800;cursor:pointer;
    text-decoration:none;display:inline-flex;align-items:center;justify-content:center;
    transition:transform .16s ease, filter .16s ease, box-shadow .16s ease, background .16s ease;
    letter-spacing:.2px
  }
  .primary{
    background:linear-gradient(180deg,#ffe9a7,#d9a441);
    color:#1b1200;box-shadow:0 14px 28px rgba(0,0,0,.22)
  }
  .secondary{
    background:rgba(255,255,255,.06);color:#fff;border:1px solid var(--line)
  }
  .primary:hover,.secondary:hover{filter:brightness(1.03);transform:translateY(-1px)}

  .roulette-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:20px}
  @media(max-width:900px){.roulette-grid{grid-template-columns:1fr}}

  .rouletteBox{
    display:grid;place-items:center;min-height:240px;border-radius:22px;
    background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(255,255,255,.03));
    border:1px solid var(--line);position:relative;overflow:hidden
  }
  .wheel{
    width:180px;height:180px;border-radius:50%;display:grid;place-items:center;
    background:conic-gradient(from 0deg,#d33 0 10%,#fff 10% 20%,#d33 20% 30%,#fff 30% 40%,#d33 40% 50%,#fff 50% 60%,#d33 60% 70%,#fff 70% 80%,#d33 80% 90%,#fff 90% 100%);
    border:12px solid #3c0d12;box-shadow:0 0 0 10px rgba(255,255,255,.05),0 18px 40px rgba(0,0,0,.38);
    transition:transform 1.6s cubic-bezier(.2,.8,.15,1)
  }
  .wheelInner{
    width:112px;height:112px;border-radius:50%;
    background:radial-gradient(circle at 35% 30%,#fffdf3,#c26b6b);
    display:grid;place-items:center;font-size:2.2rem;font-weight:900;color:#160f09;
    border:2px solid rgba(0,0,0,.12)
  }
  .pointer{
    position:absolute;top:22px;width:0;height:0;
    border-left:16px solid transparent;border-right:16px solid transparent;border-top:28px solid var(--gold);
    filter:drop-shadow(0 4px 8px rgba(0,0,0,.28))
  }

  .chips{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
  @media(max-width:520px){.chips{grid-template-columns:1fr 1fr}}
  .chip{
    padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.05);border:1px solid var(--line);
    text-align:center;cursor:pointer;user-select:none;transition:transform .12s ease, background .12s ease,color .12s ease;color:#fff
  }
  .chip:hover{background:rgba(255,255,255,.08);transform:translateY(-1px)}
  .chip.active{background:linear-gradient(180deg,rgba(246,213,122,.22),rgba(217,164,65,.16));color:#fff;border-color:rgba(246,213,122,.35)}

  .history{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  .ball{
    width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#120d08;
    background:#fff;border:1px solid var(--line);box-shadow:0 8px 18px rgba(0,0,0,.22)
  }
  .ball.black{background:#efefef}
  .ball.green{background:#dbffdb}

  .overlay{
    position:fixed;inset:0;background:rgba(0,0,0,.62);display:none;
    align-items:center;justify-content:center;z-index:9999;padding:18px;
    backdrop-filter:blur(4px)
  }
  .overlay.show{display:flex}
  .modal{
    background:linear-gradient(180deg,#1a1410,#2a1f15);
    border:1px solid rgba(246,213,122,.22);border-radius:26px;padding:28px 24px;
    text-align:center;max-width:92%;width:380px;box-shadow:0 30px 70px rgba(0,0,0,.44)
  }
  .modal h2{margin:0 0 10px;color:#fff}
  .modal p{color:#d6cbb6}
  .win-title,.lose-title{color:#fff}

  .scratch-card{margin-top:16px;display:grid;gap:12px}
  .scratch-area{
    width:100%;max-width:340px;height:190px;border-radius:20px;
    background:linear-gradient(180deg,#2b2118,#1d1610);border:1px solid var(--line);
    display:grid;place-items:center;position:relative;overflow:hidden;
    box-shadow:var(--shadow-soft)
  }
  .scratch-bg{
    position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-size:2rem;font-weight:900;
    pointer-events:none
  }
  canvas#scratchCanvas{
    position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair
  }

  .slot-wrap{
    position:relative;border-radius:30px;padding:18px;
    background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.03));
    border:1px solid var(--line);box-shadow:var(--shadow);overflow:hidden
  }
  .slot-wrap::before{
    content:"";position:absolute;inset:-2px;
    background:radial-gradient(circle at top, rgba(246,213,122,.20), transparent 40%);
    pointer-events:none
  }
  .slot-header{text-align:center;margin-bottom:14px;font-size:2rem;font-weight:900;letter-spacing:1px;color:#fff}
  .slot-lights{display:grid;grid-template-columns:repeat(10,1fr);gap:8px;margin-bottom:14px}
  .lamp{
    width:12px;height:12px;border-radius:50%;background:#ffe9a7;
    box-shadow:0 0 10px 3px rgba(255,233,167,.58),0 0 22px rgba(255,233,167,.28)
  }
  .slot-machine{
    background:linear-gradient(180deg,#2a1716,#4a2020 55%,#321616);
    border-radius:26px;padding:14px;border:1px solid rgba(255,255,255,.08);
    box-shadow:inset 0 1px 0 rgba(255,255,255,.08), inset 0 -8px 18px rgba(0,0,0,.22)
  }
  .slot-screen{
    background:linear-gradient(180deg,#2b2118,#201911 55%,#19140f);
    border-radius:20px;border:1px solid rgba(246,213,122,.2);padding:16px;
    box-shadow:inset 0 8px 16px rgba(255,255,255,.04), inset 0 -10px 20px rgba(0,0,0,.18)
  }
  .slot-reels{display:flex;justify-content:center;gap:12px;flex-wrap:wrap}
  .slot-reel{
    width:108px;height:120px;border-radius:18px;
    background:linear-gradient(180deg,#fff8ea,#e5c56e 55%,#b8861f);
    display:grid;place-items:center;font-size:2.4rem;font-weight:900;color:#1f1405;
    border:3px solid rgba(0,0,0,.12);
    box-shadow:inset 0 2px 12px rgba(255,255,255,.35), inset 0 -10px 22px rgba(0,0,0,.10), 0 10px 20px rgba(0,0,0,.18);
    transition:transform .12s ease
  }

  .slot-prize{
    margin-top:12px;text-align:center;padding:12px;border-radius:16px;background:rgba(255,255,255,.05);
    color:#fff;border:1px solid var(--line);font-weight:800;letter-spacing:.4px
  }
  .slot-jackpot{
    margin-top:14px;padding:10px 14px;border-radius:999px;text-align:center;font-weight:900;letter-spacing:1.2px;
    background:rgba(246,213,122,.10);color:#fff;border:1px solid rgba(246,213,122,.2)
  }
  .slot-controls{display:grid;gap:12px;margin-top:16px}
  .slot-badge{
    display:inline-flex;align-items:center;gap:8px;padding:8px 12px;border-radius:999px;
    background:rgba(246,213,122,.10);color:#fff;border:1px solid rgba(246,213,122,.18);font-weight:700
  }
  .small-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
  @media(max-width:560px){.small-grid{grid-template-columns:1fr}}

  .lobby-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:18px}
  @media(max-width:980px){.lobby-grid{grid-template-columns:1fr}}

  .game-panel{
    position:relative;overflow:hidden;min-height:260px;border-radius:28px;border:1px solid var(--line);
    background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.04));
    box-shadow:var(--shadow);
    cursor:pointer;isolation:isolate;transform:translateZ(0);
    transition:transform .22s ease, box-shadow .22s ease, border-color .22s ease
  }
  .game-panel:hover{transform:translateY(-5px);box-shadow:0 30px 64px rgba(0,0,0,.42);border-color:rgba(246,213,122,.24)}
  .game-panel img{
    width:100%;height:150px;object-fit:cover;display:block;filter:saturate(1.02) contrast(1.02)
  }
  .game-panel .panel-body{position:relative;z-index:1;padding:14px;color:#fff}
  .game-panel h3{margin:0 0 8px;font-size:1.15rem;color:#fff}
  .game-panel p{margin:0 0 12px;color:#d8cec0;line-height:1.35}
  .panel-footer{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
  .pill{
    display:inline-flex;align-items:center;padding:7px 10px;border-radius:999px;background:rgba(255,255,255,.06);
    border:1px solid var(--line);font-size:.85rem;font-weight:700;color:#fff
  }
  .home-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}

  .welcome-overlay,.account-overlay{
    position:fixed;inset:0;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;z-index:10000;padding:20px;
    backdrop-filter:blur(8px)
  }
  .welcome-box,.account-box{
    width:min(760px,100%);
    background:linear-gradient(180deg,#1d1712,#2a2018);
    border:1px solid rgba(246,213,122,.22);
    border-radius:30px;
    box-shadow:0 32px 82px rgba(0,0,0,.48);
    padding:26px;
  }
  .welcome-box h2,.account-box h2{margin:0 0 10px;color:#fff;font-size:2rem}
  .welcome-box p,.account-box p{margin:0 0 10px;color:#d5cab7;line-height:1.45}
  .welcome-note{
    margin-top:14px;padding:12px 14px;border-radius:14px;background:rgba(255,255,255,.05);
    border:1px solid var(--line);font-weight:700;color:#fff
  }
  .welcome-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:18px}
</style>

<div class="scrim" id="scrim"></div>

<div class="side-menu" id="sideMenu" aria-hidden="true">
  <button class="side-close" id="menuCloseBtn">✕</button>
  <h3>Menu</h3>
  <div class="menu-group">
    <button class="section-link" data-target="home">Home</button>
    <button class="section-link" data-target="roulette">Roulette</button>
    <button class="section-link" data-target="scratch">Gratta e Vinci</button>
    <button class="section-link" data-target="slots">Slot Machine</button>
    <button class="section-link" id="menuAccountBtn">Crea account</button>
  </div>
  <div class="side-note">Crediti virtuali בלבד. Nessun denaro reale.</div>
</div>

<div class="welcome-overlay" id="welcomeOverlay">
  <div class="welcome-box">
    <h2>Benvenuto in Casino Demo</h2>
    <p>Questo sito è solo per intrattenimento e usa esclusivamente crediti virtuali.</p>
    <p>Non ci sono soldi reali, non si può vincere denaro vero e i crediti non hanno alcun valore economico.</p>
    <div class="welcome-note">Tutto è simulato e pensato solo per giocare.</div>
    <div class="welcome-actions">
      <button class="primary" id="enterSiteBtn">Entra nel sito</button>
      <button class="secondary" id="createAccountOpenBtn">Crea account</button>
    </div>
  </div>
</div>

<div class="account-overlay" id="accountOverlay" style="display:none;">
  <div class="account-box">
    <h2>Crea account</h2>
    <p>Facoltativo. Serve solo per salvare il nickname nel browser.</p>
    <label for="nickInput">Nickname</label>
    <input id="nickInput" type="text" maxlength="20" placeholder="Il tuo nickname" />
    <div class="welcome-actions">
      <button class="primary" id="saveAccountBtn">Salva</button>
      <button class="secondary" id="cancelAccountBtn">Annulla</button>
    </div>
  </div>
</div>

<div class="wrap">
  <header class="top">
    <button class="menu-toggle" id="menuToggleBtn" aria-label="Apri menu">
      <span></span>
    </button>
    <div class="brand">
      <h1>Casino Demo</h1>
      <p id="userLine">Gioco in modalità ospite.</p>
    </div>
    <div class="badge">Crediti virtuali</div>
  </header>

  <section id="section-home" class="section active">
    <div class="card">
      <div class="home-head">
        <div>
          <h2>Benvenuto nella lobby</h2>
          <p class="muted">Scegli un gioco dalle carte oppure dal menu in alto a sinistra.</p>
        </div>
        <div class="saldo" style="min-width:240px">
          <div>
            <div class="muted small">Saldo complessivo</div>
            <div class="big" id="balanceHome">1000</div>
          </div>
          <div class="muted small">Crediti demo</div>
        </div>
      </div>

      <div class="lobby-grid">
        <div class="game-panel" data-target="roulette">
          <img src="roulette.jpg" alt="Roulette">
          <div class="panel-body">
            <h3>Roulette</h3>
            <p>Gira la ruota e prova le puntate veloci con crediti demo.</p>
            <div class="panel-footer">
              <span class="pill">Vai alla roulette</span>
              <button class="primary" type="button">Gioca ora</button>
            </div>
          </div>
        </div>

        <div class="game-panel" data-target="scratch">
          <img src="gratta_vinci.jpg" alt="Gratta e Vinci">
          <div class="panel-body">
            <h3>Gratta e Vinci</h3>
            <p>Apri un biglietto virtuale e scopri se hai vinto.</p>
            <div class="panel-footer">
              <span class="pill">Vai al gratta e vinci</span>
              <button class="primary" type="button">Gioca ora</button>
            </div>
          </div>
        </div>

        <div class="game-panel" data-target="slots">
          <img src="slot_machines.jpg" alt="Slot Machine">
          <div class="panel-body">
            <h3>Slot Machine</h3>
            <p>Premi spin, guarda i rulli illuminarsi e prova il jackpot.</p>
            <div class="panel-footer">
              <span class="pill">Vai alle slot</span>
              <button class="primary" type="button">Gioca ora</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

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

      <div id="resultMsg" style="margin-top:14px;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid var(--line);min-height:52px;color:#fff;">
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
        <p class="muted">Clicca su "Nuovo biglietto", poi trascina sopra l'area per grattare.</p>
        <div class="scratch-area" id="scratchArea">
          <div class="scratch-bg" id="scratchPrize">?</div>
          <canvas id="scratchCanvas"></canvas>
        </div>
        <div class="buttons">
          <button class="primary" id="newTicketBtn">Nuovo biglietto</button>
        </div>
        <div id="scratchMsg" style="margin-top:10px;color:#d8cec0;min-height:24px;">Premi "Nuovo biglietto" per iniziare.</div>
      </div>
    </div>
  </section>

  <section id="section-slots" class="section">
    <div class="card">
      <div class="slot-wrap">
        <div class="slot-header">MEGA SLOTS</div>
        <div class="slot-lights">
          <div class="lamp"></div><div class="lamp"></div><div class="lamp"></div><div class="lamp"></div><div class="lamp"></div>
          <div class="lamp"></div><div class="lamp"></div><div class="lamp"></div><div class="lamp"></div><div class="lamp"></div>
        </div>
        <div class="slot-machine">
          <div class="slot-screen">
            <div class="slot-badge">JACKPOT • 3 simboli uguali = vincita</div>
            <div class="saldo" style="margin-top:12px">
              <div>
                <div class="muted small">Crediti disponibili</div>
                <div class="big" id="balanceSlots">1000</div>
              </div>
              <div class="muted small">Moneta: crediti demo</div>
            </div>

            <div class="slot-controls">
              <div class="small-grid">
                <div>
                  <label for="slotBet">Puntata</label>
                  <input id="slotBet" type="number" min="10" value="50" />
                </div>
                <div>
                  <label for="slotSpeed">Velocità rulli</label>
                  <select id="slotSpeed">
                    <option value="fast">Veloce</option>
                    <option value="normal" selected>Normale</option>
                    <option value="slow">Lenta</option>
                  </select>
                </div>
              </div>

              <div class="buttons">
                <button class="primary" id="slotSpinBtn">SPIN</button>
                <button class="secondary" id="slotResetBtn">Reset saldo</button>
              </div>

              <div class="slot-reels">
                <div class="slot-reel" id="reel1">7</div>
                <div class="slot-reel" id="reel2">BAR</div>
                <div class="slot-reel" id="reel3">🍒</div>
              </div>

              <div class="slot-prize" id="slotMsg">Seleziona la puntata e premi SPIN.</div>
              <div class="slot-jackpot">JACKPOT</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="footer">Solo per intrattenimento. Nessun denaro reale, nessuna vincita reale.</div>
</div>

<div class="overlay" id="overlay">
  <div class="modal">
    <h2 id="modalTitle"></h2>
    <p id="modalText"></p>
    <button class="primary" id="retryBtn">Riprova</button>
  </div>
</div>
`;

document.body.innerHTML = page;

const slotSpinSound = new Audio('spin.mp3');
const slotWinSound = new Audio('win.mp3');
slotSpinSound.volume = 0.45;
slotWinSound.volume = 0.7;

const jsConfetti = new window.JSConfetti();

const userLine = document.getElementById('userLine');
const welcomeOverlay = document.getElementById('welcomeOverlay');
const enterSiteBtn = document.getElementById('enterSiteBtn');
const createAccountOpenBtn = document.getElementById('createAccountOpenBtn');
const accountBtn = document.getElementById('menuAccountBtn');
const accountOverlay = document.getElementById('accountOverlay');
const nickInput = document.getElementById('nickInput');
const saveAccountBtn = document.getElementById('saveAccountBtn');
const cancelAccountBtn = document.getElementById('cancelAccountBtn');

const menuToggleBtn = document.getElementById('menuToggleBtn');
const menuCloseBtn = document.getElementById('menuCloseBtn');
const sideMenu = document.getElementById('sideMenu');
const scrim = document.getElementById('scrim');
const menuSectionButtons = document.querySelectorAll('.section-link[data-target]');
const menuAccountBtn = document.getElementById('menuAccountBtn');

let balance = Number(localStorage.getItem('casino_balance')) || 1000;
let nickname = localStorage.getItem('casino_nickname') || '';

const balanceHome = document.getElementById('balanceHome');
const balanceRoulette = document.getElementById('balanceRoulette');
const balanceScratch = document.getElementById('balanceScratch');
const balanceSlots = document.getElementById('balanceSlots');

function updateUserLine(){
  userLine.textContent = nickname ? `Benvenuto, ${nickname}.` : 'Gioco in modalità ospite.';
}

function updateBalances(){
  balanceHome.textContent = balance;
  balanceRoulette.textContent = balance;
  balanceScratch.textContent = balance;
  balanceSlots.textContent = balance;
  localStorage.setItem('casino_balance', String(balance));
  updateUserLine();
}
updateBalances();

function openWelcome(){ welcomeOverlay.style.display = 'flex'; }
function closeWelcome(){ welcomeOverlay.style.display = 'none'; }
function openAccount(){ accountOverlay.style.display = 'flex'; }
function closeAccount(){ accountOverlay.style.display = 'none'; }

function openMenu(){
  sideMenu.classList.add('open');
  scrim.classList.add('show');
  sideMenu.setAttribute('aria-hidden', 'false');
}
function closeMenu(){
  sideMenu.classList.remove('open');
  scrim.classList.remove('show');
  sideMenu.setAttribute('aria-hidden', 'true');
}

enterSiteBtn.addEventListener('click', closeWelcome);
createAccountOpenBtn.addEventListener('click', openAccount);
accountBtn.addEventListener('click', openAccount);
menuAccountBtn.addEventListener('click', () => { closeMenu(); openAccount(); });
cancelAccountBtn.addEventListener('click', closeAccount);
saveAccountBtn.addEventListener('click', () => {
  const n = nickInput.value.trim();
  if(n){
    nickname = n;
    localStorage.setItem('casino_nickname', nickname);
    updateUserLine();
  }
  closeAccount();
  closeWelcome();
});

menuToggleBtn.addEventListener('click', openMenu);
menuCloseBtn.addEventListener('click', closeMenu);
scrim.addEventListener('click', closeMenu);
document.addEventListener('keydown', (e) => { if(e.key === 'Escape') { closeMenu(); } });

if(nickname) updateUserLine();

const sections = {
  home: document.getElementById('section-home'),
  roulette: document.getElementById('section-roulette'),
  scratch: document.getElementById('section-scratch'),
  slots: document.getElementById('section-slots'),
};

function setSection(name){
  Object.keys(sections).forEach(key => sections[key].classList.toggle('active', key === name));
  menuSectionButtons.forEach(b => b.classList.toggle('active', b.dataset.target === name));
  closeMenu();
}

menuSectionButtons.forEach(btn => {
  btn.addEventListener('click', () => setSection(btn.dataset.target));
});

document.querySelectorAll('.game-panel').forEach(panel => {
  panel.addEventListener('pointerleave', () => {
    panel.style.setProperty('--x', '50%');
    panel.style.setProperty('--y', '50%');
  });
  panel.addEventListener('click', () => {
    setSection(panel.dataset.target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  panel.querySelector('button').addEventListener('click', (e) => {
    e.stopPropagation();
    setSection(panel.dataset.target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

const resultMsg = document.getElementById('resultMsg');
const spinBtn = document.getElementById('spinBtn');
const resetRouletteBtn = document.getElementById('resetRouletteBtn');
const betType = document.getElementById('betType');
const betNumber = document.getElementById('betNumber');
const betAmount = document.getElementById('betAmount');
const wheel = document.getElementById('wheel');
const wheelNumber = document.getElementById('wheelNumber');
const historyEl = document.getElementById('history');
const chips = document.querySelectorAll('.chip');
const overlay = document.getElementById('overlay');
const modalTitle = document.getElementById('modalTitle');
const modalText = document.getElementById('modalText');
const retryBtn = document.getElementById('retryBtn');

let rotation = 0;
const redNumbers = new Set([1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36]);

function colorOf(n){ return n === 0 ? 'green' : redNumbers.has(n) ? 'red' : 'black'; }
function addHistory(n){
  const b = document.createElement('div');
  b.className = 'ball ' + colorOf(n);
  b.textContent = n;
  historyEl.prepend(b);
  while(historyEl.children.length > 8) historyEl.removeChild(historyEl.lastChild);
}
function showOverlay(isWin, text1){
  modalTitle.className = isWin ? 'win-title' : 'lose-title';
  modalTitle.textContent = isWin ? 'Hai vinto!' : 'Hai perso';
  modalText.textContent = text1;
  overlay.classList.add('show');
}
function hideOverlay(){ overlay.classList.remove('show'); }

function spin(){
  const amount = Number(betAmount.value);
  const type = betType.value;
  const numberBet = Number(betNumber.value);

  if(!Number.isFinite(amount) || amount <= 0){
    resultMsg.textContent = 'Inserisci una puntata valida.';
    return;
  }
  if(amount > balance){
    resultMsg.textContent = 'Saldo insufficiente.';
    return;
  }

  resultMsg.textContent = 'La ruota gira...';

  const number = Math.floor(Math.random() * 37);
  const isRed = redNumbers.has(number);
  const isBlack = number !== 0 && !isRed;
  let win = 0;

  rotation += 720 + (number * 10);
  wheel.style.transform = `rotate(${rotation}deg)`;
  wheelNumber.textContent = number;
  addHistory(number);

  setTimeout(() => {
    if(type === 'red' && isRed) win = amount * 2;
    else if(type === 'black' && isBlack) win = amount * 2;
    else if(type === 'even' && number !== 0 && number % 2 === 0) win = amount * 2;
    else if(type === 'odd' && number % 2 === 1) win = amount * 2;
    else if(type === 'number' && numberBet === number) win = amount * 36;

    balance -= amount;
    if(win > 0){
      balance += win;
      const profit = win - amount;
      resultMsg.textContent = `Hai vinto ${profit} crediti.`;
      jsConfetti.addConfetti({ confettiNumber: 150, confettiColors: ['#ffffff','#ffd6d6','#ffe6a8'] });
      showOverlay(true, `Hai vinto ${profit} crediti.`);
    } else {
      resultMsg.textContent = `Hai perso ${amount} crediti.`;
      showOverlay(false, `Hai perso ${amount} crediti.`);
    }
    updateBalances();
  }, 1600);
}

function resetRoulette(){
  balance = 1000;
  updateBalances();
  historyEl.innerHTML = '';
  wheelNumber.textContent = '?';
  resultMsg.textContent = 'Saldo resettato. Pronto per giocare.';
  hideOverlay();
}

spinBtn.addEventListener('click', spin);
resetRouletteBtn.addEventListener('click', resetRoulette);
retryBtn.addEventListener('click', hideOverlay);

chips.forEach(chip => {
  chip.addEventListener('click', () => {
    chips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    const type = chip.dataset.type;
    if(type === 'zero'){
      betType.value = 'number';
      betNumber.value = 0;
    } else {
      betType.value = type;
    }
  });
});

const scratchPrizeEl = document.getElementById('scratchPrize');
const scratchCanvas = document.getElementById('scratchCanvas');
const scratchArea = document.getElementById('scratchArea');
const scratchMsg = document.getElementById('scratchMsg');
const newTicketBtn = document.getElementById('newTicketBtn');

let scratchCtx = scratchCanvas.getContext('2d');
let scratchPrize = 0;
let scratchDone = false;
let scratching = false;
let lastX = 0;
let lastY = 0;

function resizeScratchCanvas(){
  const rect = scratchArea.getBoundingClientRect();
  scratchCanvas.width = rect.width;
  scratchCanvas.height = rect.height;
  scratchCtx = scratchCanvas.getContext('2d');
  scratchCtx.fillStyle = '#6b4a2b';
  scratchCtx.fillRect(0, 0, scratchCanvas.width, scratchCanvas.height);
  scratchCtx.globalCompositeOperation = 'source-over';
  scratchCtx.fillStyle = '#8b623a';
  for(let i = 0; i < 120; i++){
    scratchCtx.beginPath();
    scratchCtx.arc(Math.random() * scratchCanvas.width, Math.random() * scratchCanvas.height, Math.random() * 1.8 + 0.6, 0, Math.PI * 2);
    scratchCtx.fill();
  }
}

function drawScratch(x1, y1, x2, y2){
  scratchCtx.globalCompositeOperation = 'destination-out';
  scratchCtx.lineCap = 'round';
  scratchCtx.lineJoin = 'round';
  scratchCtx.beginPath();
  scratchCtx.moveTo(x1, y1);
  scratchCtx.lineTo(x2, y2);
  scratchCtx.lineWidth = 30;
  scratchCtx.stroke();
  scratchCtx.beginPath();
  scratchCtx.arc(x2, y2, 18, 0, Math.PI * 2);
  scratchCtx.fill();
}

function getPrize(){
  const r = Math.random();
  if(r < 0.10) return 500;
  if(r < 0.40) return 100;
  return 0;
}

function generateTicket(){
  scratchPrize = getPrize();
  scratchDone = false;
  scratchCanvas.style.pointerEvents = 'auto';
  scratchPrizeEl.textContent = scratchPrize > 0 ? `€ ${scratchPrize}` : '€ 0';
  scratchMsg.textContent = "Gratta l'area scura per scoprire il premio.";
  resizeScratchCanvas();
}

function checkScratchCompletion(){
  const data = scratchCtx.getImageData(0, 0, scratchCanvas.width, scratchCanvas.height).data;
  let transparent = 0;
  for(let i = 3; i < data.length; i += 4){
    if(data[i] === 0) transparent++;
  }
  const percent = transparent / (data.length / 4);
  if(percent > 0.45 && !scratchDone){
    scratchDone = true;
    scratchCanvas.style.pointerEvents = 'none';
    if(scratchPrize > 0){
      balance += scratchPrize;
      updateBalances();
      scratchMsg.textContent = `Hai vinto ${scratchPrize} crediti!`;
      jsConfetti.addConfetti({ confettiNumber: 120, confettiColors: ['#ffffff','#ffd6d6','#ffe6a8'] });
    } else {
      scratchMsg.textContent = 'Biglietto non vincente. Riprova!';
    }
  }
}

scratchCanvas.addEventListener('pointerdown', (e) => {
  scratching = true;
  scratchCanvas.setPointerCapture(e.pointerId);
  const rect = scratchCanvas.getBoundingClientRect();
  lastX = e.clientX - rect.left;
  lastY = e.clientY - rect.top;
});
scratchCanvas.addEventListener('pointermove', (e) => {
  if(!scratching) return;
  const rect = scratchCanvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  drawScratch(lastX, lastY, x, y);
  lastX = x;
  lastY = y;
  checkScratchCompletion();
});
function endScratch(){ scratching = false; }
scratchCanvas.addEventListener('pointerup', endScratch);
scratchCanvas.addEventListener('pointercancel', endScratch);
scratchCanvas.addEventListener('pointerleave', endScratch);

newTicketBtn.addEventListener('click', generateTicket);
window.addEventListener('resize', resizeScratchCanvas);
generateTicket();

const slotBetInput = document.getElementById('slotBet');
const slotSpinBtn = document.getElementById('slotSpinBtn');
const slotResetBtn = document.getElementById('slotResetBtn');
const reel1 = document.getElementById('reel1');
const reel2 = document.getElementById('reel2');
const reel3 = document.getElementById('reel3');
const slotMsg = document.getElementById('slotMsg');
const slotSpeed = document.getElementById('slotSpeed');
const slotSymbols = ['7','BAR','🍒','🍋','⭐','🍇'];

function randomSymbol(){ return slotSymbols[Math.floor(Math.random() * slotSymbols.length)]; }
function evaluateSlot(s1,s2,s3,bet){
  if(s1 === '7' && s2 === '7' && s3 === '7') return bet * 20;
  if(s1 === s2 && s2 === s3) return bet * 10;
  if(s1 === s2 || s1 === s3 || s2 === s3) return bet * 2;
  return 0;
}

function slotSpin(){
  const bet = Number(slotBetInput.value);
  if(!Number.isFinite(bet) || bet <= 0){
    slotMsg.textContent = 'Inserisci una puntata valida.';
    return;
  }
  if(bet > balance){
    slotMsg.textContent = 'Saldo insufficiente.';
    return;
  }

  slotMsg.textContent = 'Rotazione in corso...';
  try{ slotSpinSound.currentTime = 0; slotSpinSound.play(); } catch(e) {}

  const intervalTime = slotSpeed.value === 'fast' ? 68 : slotSpeed.value === 'slow' ? 150 : 105;
  let spins = slotSpeed.value === 'slow' ? 16 : slotSpeed.value === 'fast' ? 9 : 11;

  const spinInterval = setInterval(() => {
    reel1.textContent = randomSymbol();
    reel2.textContent = randomSymbol();
    reel3.textContent = randomSymbol();
    reel1.style.transform = `translateY(${Math.random()*2-1}px)`;
    reel2.style.transform = `translateY(${Math.random()*2-1}px)`;
    reel3.style.transform = `translateY(${Math.random()*2-1}px)`;

    spins--;
    if(spins <= 0){
      clearInterval(spinInterval);
      const final1 = randomSymbol();
      const final2 = randomSymbol();
      const final3 = randomSymbol();
      reel1.textContent = final1;
      reel2.textContent = final2;
      reel3.textContent = final3;
      reel1.style.transform = reel2.style.transform = reel3.style.transform = 'translateY(0)';

      const win = evaluateSlot(final1, final2, final3, bet);
      balance -= bet;

      if(win > 0){
        const profit = win - bet;
        balance += win;
        slotMsg.textContent = `Hai vinto ${profit} crediti!`;
        try{ slotWinSound.currentTime = 0; slotWinSound.play(); } catch(e) {}
        jsConfetti.addConfetti({
          confettiNumber: final1 === '7' && final2 === '7' && final3 === '7' ? 260 : 130,
          confettiColors: ['#ffffff','#ffd6d6','#ffe6a8']
        });
      } else {
        slotMsg.textContent = 'Nessuna vincita. Riprova!';
      }
      updateBalances();
    }
  }, intervalTime);
}

function resetSlots(){
  balance = 1000;
  updateBalances();
  slotBetInput.value = 50;
  reel1.textContent = '7';
  reel2.textContent = 'BAR';
  reel3.textContent = '🍒';
  slotMsg.textContent = 'Saldo resettato. Premi SPIN.';
  hideOverlay();
}

slotSpinBtn.addEventListener('click', slotSpin);
slotResetBtn.addEventListener('click', resetSlots);

openWelcome();