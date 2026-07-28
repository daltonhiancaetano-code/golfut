// app.js - Lógica principal do Gooooooollll Fut

// Estado Global do Jogo
const gameState = {
    edition: null,
    country: null,
    team: null,
    coachName: "",
    coachNationality: "",
    confidence: 100,
    budget: 0,
    mainRoster: [],
    baseRoster: []
};

// Navegação de Telas
function navigateTo(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
        screen.classList.remove('active');
    });
    const targetScreen = document.getElementById(screenId);
    targetScreen.classList.remove('hidden');
    targetScreen.classList.add('active');
    
    // Focar no título da tela para o NVDA anunciar
    const title = targetScreen.querySelector('h1');
    if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus();
    }
}

// ================= TELA 1 & 2 (Inicio e Carregar) =================
document.addEventListener('DOMContentLoaded', () => {
    const savedData = localStorage.getItem('gooolFutSave');
    if (savedData) {
        document.getElementById('btn-carregar').classList.remove('hidden');
        document.getElementById('save-info').classList.remove('hidden');
        const parsedData = JSON.parse(savedData);
        document.getElementById('save-coach-name').textContent = parsedData.coachName;
        document.getElementById('save-team-name').textContent = parsedData.team.name;
    }
    
    document.getElementById('btn-novo').addEventListener('click', () => {
        initTela3();
        navigateTo('tela-3');
    });

    document.getElementById('btn-carregar').addEventListener('click', () => {
        if(savedData) {
            Object.assign(gameState, JSON.parse(savedData));
            initTela5();
            navigateTo('tela-5');
        }
    });
});

// ================= TELA 3 (Banco de Dados / Edição / País) =================
function initTela3() {
    const editionList = document.getElementById('edition-list');
    editionList.innerHTML = '';
    
    gameDatabase.editions.forEach(ed => {
        const btn = document.createElement('button');
        btn.textContent = `Edição ${ed}`;
        btn.className = 'list-item';
        btn.onclick = () => selectEdition(ed);
        editionList.appendChild(btn);
    });

    document.getElementById('btn-search-edition').onclick = () => {
        const val = document.getElementById('input-custom-edition').value;
        if(val) selectEdition(val);
    };
}

function selectEdition(ed) {
    gameState.edition = ed;
    document.getElementById('country-selection').classList.remove('hidden');
    document.getElementById('coach-name').focus(); // Mover foco
    
    // Preencher Países
    const countryList = document.getElementById('country-list');
    const nationalitySelect = document.getElementById('coach-nationality');
    countryList.innerHTML = '';
    nationalitySelect.innerHTML = '';
    
    gameDatabase.countries.forEach(country => {
        // Option
        const opt = document.createElement('option');
        opt.value = country.id;
        opt.textContent = country.name;
        nationalitySelect.appendChild(opt);
        
        // Button
        const btn = document.createElement('button');
        btn.textContent = country.name;
        btn.className = 'list-item';
        btn.onclick = () => {
            gameState.country = country;
            gameState.coachName = document.getElementById('coach-name').value || "Técnico Desconhecido";
            gameState.coachNationality = nationalitySelect.options[nationalitySelect.selectedIndex].text;
            initTela4();
            navigateTo('tela-4');
        };
        countryList.appendChild(btn);
    });
}

// ================= TELA 4 (Times e Elenco Preview) =================
function initTela4() {
    const teamList = document.getElementById('team-list');
    teamList.innerHTML = '';
    
    gameState.country.teams.sort((a,b) => b.strength - a.strength).forEach(team => {
        const btn = document.createElement('button');
        btn.textContent = `${team.name} (Força: ${team.strength})`;
        btn.className = 'list-item';
        btn.onclick = () => showTeamPreview(team);
        teamList.appendChild(btn);
    });
}

function showTeamPreview(team) {
    gameState.team = team;
    document.getElementById('team-roster-preview').classList.remove('hidden');
    
    const rosterList = document.getElementById('preview-roster-list');
    rosterList.innerHTML = '';
    team.players.forEach(p => {
        const div = document.createElement('div');
        div.textContent = `${p.position.toUpperCase()} - ${p.name} (Força: ${p.strength})`;
        div.className = 'list-item';
        div.tabIndex = 0; // foca via tab
        rosterList.appendChild(div);
    });
    
    document.getElementById('btn-confirm-team').onclick = () => {
        gameState.budget = team.budget;
        gameState.mainRoster = team.players.filter(p => p.status === 'main');
        gameState.baseRoster = team.players.filter(p => p.status === 'base');
        saveGame();
        initTela5();
        navigateTo('tela-5');
    };
    
    document.getElementById('btn-confirm-team').focus();
}

function saveGame() {
    localStorage.setItem('gooolFutSave', JSON.stringify(gameState));
}

// ================= TELA 5 (Gestão) =================
function initTela5() {
    document.getElementById('t5-team-name').textContent = gameState.team.name;
    document.getElementById('t5-budget').textContent = gameState.budget.toLocaleString('pt-BR');
    document.getElementById('t5-roster-count').textContent = gameState.mainRoster.length;
    document.getElementById('t5-coach-name').textContent = gameState.coachName;
    document.getElementById('t5-confidence').value = gameState.confidence;
    
    renderSquadList();
    
    document.getElementById('btn-play-match').onclick = () => {
        initTela6();
        navigateTo('tela-6');
    };
}

function renderSquadList() {
    const list = document.getElementById('squad-list');
    list.innerHTML = '';
    gameState.mainRoster.forEach(p => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.tabIndex = 0;
        div.textContent = `${p.position} - ${p.name} (Força: ${p.strength}) | Idade: ${p.age}`;
        list.appendChild(div);
    });
}

// ================= TELA 6 (Partida) =================
function initTela6() {
    document.getElementById('t6-opponent').textContent = "Adversário Aleatório FC";
    document.getElementById('btn-start-match').onclick = simulateMatch;
}

function simulateMatch() {
    const dialog = document.getElementById('match-simulation');
    dialog.showModal();
    
    const events = document.getElementById('sim-events');
    events.innerHTML = '<p>A partida começou...</p>';
    
    // Simples simulação para testes
    setTimeout(() => {
        events.innerHTML += `<p>Gol do ${gameState.team.name}! (1x0)</p>`;
        gameState.confidence = Math.min(100, gameState.confidence + 5);
        saveGame();
    }, 2000);
    
    document.getElementById('btn-end-match').onclick = () => {
        dialog.close();
        initTela5(); // atualizar header
        navigateTo('tela-5');
    };
}
