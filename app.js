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
    const divFilters = document.getElementById('division-filters');
    const hasDivisions = gameState.country.teams.some(t => t.division);
    
    if (hasDivisions && divFilters) {
        divFilters.classList.remove('hidden');
        divFilters.innerHTML = ''; // Clear old buttons
        
        // Find unique divisions
        const divisions = [...new Set(gameState.country.teams.map(t => t.division).filter(Boolean))].sort();
        
        divisions.forEach(div => {
            const btn = document.createElement('button');
            btn.textContent = `Divisão ${div}`;
            if (div === 'A') btn.classList.add('active');
            btn.onclick = () => {
                // Update active class
                divFilters.querySelectorAll('button').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderTeamsByDivision(div);
            };
            divFilters.appendChild(btn);
        });
        
        renderTeamsByDivision('A'); // Default
    } else {
        if(divFilters) divFilters.classList.add('hidden');
        renderTeamsList(gameState.country.teams);
    }
}

function renderTeamsByDivision(div) {
    const teams = gameState.country.teams.filter(t => t.division === div);
    renderTeamsList(teams);
}

function renderTeamsList(teams) {
    const teamList = document.getElementById('team-list');
    teamList.innerHTML = '';
    
    teams.sort((a,b) => b.strength - a.strength).forEach(team => {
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
    renderBaseList();
    renderMarketList();
    
    setupTabs();
    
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

function setupTabs() {
    const panels = document.querySelectorAll('.panel');
    const showPanel = (panelId) => {
        panels.forEach(p => p.classList.add('hidden'));
        document.getElementById(panelId).classList.remove('hidden');
    };

    document.getElementById('menu-base').onclick = () => showPanel('panel-base');
    document.getElementById('menu-market').onclick = () => showPanel('panel-market');
    
    document.querySelectorAll('.btn-back').forEach(btn => {
        btn.onclick = () => showPanel('panel-squad');
    });

    // Base Generator System
    const btnCreatePlayer = document.getElementById('btn-create-player');
    const newBtn = btnCreatePlayer.cloneNode(true);
    btnCreatePlayer.parentNode.replaceChild(newBtn, btnCreatePlayer);
    
    newBtn.onclick = () => {
        if (gameState.budget >= 1000000) {
            gameState.budget -= 1000000;
            const positions = ["goleiro", "zagueiro", "lateral", "volante", "meio campista", "centro avante", "ponta esquerda", "ponta direita"];
            const p = positions[Math.floor(Math.random() * positions.length)];
            const randomAge = Math.floor(Math.random() * 4) + 16; // 16 a 19 anos
            const randomStr = Math.floor(Math.random() * 15) + 60; // 60 a 74 de força
            const newPlayer = {
                id: "b_" + Date.now(),
                name: "Jovem Promessa " + Math.floor(Math.random() * 1000),
                position: p,
                strength: randomStr,
                age: randomAge,
                value: randomStr * 100000,
                height: 1.70 + Math.random() * 0.20,
                class: "normal",
                status: "base"
            };
            gameState.baseRoster.push(newPlayer);
            saveGame();
            renderBaseList();
            document.getElementById('t5-budget').textContent = gameState.budget.toLocaleString('pt-BR');
            alert(`Você garimpou um ${p} de ${randomAge} anos com força ${randomStr}! (Custo: R$ 1.000.000)`);
        } else {
            alert("Orçamento insuficiente para investir na base! (Requer R$ 1.000.000)");
        }
    };
}

function renderBaseList() {
    const list = document.getElementById('base-list');
    list.innerHTML = '';
    gameState.baseRoster.forEach(p => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.textContent = `${p.position} - ${p.name} (Força: ${p.strength}) | Idade: ${p.age}`;
        
        const btnPromote = document.createElement('button');
        btnPromote.textContent = 'Promover ao Profissional';
        btnPromote.onclick = () => {
            p.status = 'main';
            gameState.mainRoster.push(p);
            gameState.baseRoster = gameState.baseRoster.filter(bp => bp.id !== p.id);
            saveGame();
            renderBaseList();
            renderSquadList();
            document.getElementById('t5-roster-count').textContent = gameState.mainRoster.length;
            alert(`${p.name} promovido ao elenco principal!`);
        };
        div.appendChild(btnPromote);
        list.appendChild(div);
    });
}

function renderMarketList() {
    const list = document.getElementById('market-list');
    if (!list) return;
    list.innerHTML = '';
    gameDatabase.market.forEach(p => {
        const div = document.createElement('div');
        div.className = 'list-item';
        div.textContent = `${p.position} - ${p.name} (Força: ${p.strength}) | Idade: ${p.age} | R$ ${p.value.toLocaleString('pt-BR')}`;
        
        const btnBuy = document.createElement('button');
        btnBuy.textContent = 'Comprar';
        btnBuy.onclick = () => {
            if(gameState.budget >= p.value) {
                gameState.budget -= p.value;
                p.status = 'main';
                gameState.mainRoster.push(p);
                // Remover do mercado
                gameDatabase.market = gameDatabase.market.filter(mp => mp.id !== p.id);
                saveGame();
                renderMarketList();
                renderSquadList();
                document.getElementById('t5-budget').textContent = gameState.budget.toLocaleString('pt-BR');
                document.getElementById('t5-roster-count').textContent = gameState.mainRoster.length;
                alert(`${p.name} foi contratado com sucesso!`);
            } else {
                alert("Orçamento insuficiente! Você precisa de R$ " + p.value.toLocaleString('pt-BR'));
            }
        };
        div.appendChild(btnBuy);
        list.appendChild(div);
    });
}

// ================= TELA 6 (Partida) =================
function initTela6() {
    document.getElementById('t6-opponent').textContent = "Adversário Aleatório FC";
    const formations = ['4-4-2', '4-3-3', '3-5-2', '4-2-3-1', '5-3-2'];
    if (!gameState.formation) {
        gameState.formation = '4-4-2';
    }

    const formationLabel = document.getElementById('t6-formation');
    if (formationLabel) {
        formationLabel.textContent = gameState.formation;
    }

    const renderSquadSplit = () => {
        const pitchList = document.getElementById('pitch-list');
        const benchList = document.getElementById('bench-list');
        if (!pitchList || !benchList) return;

        pitchList.innerHTML = '';
        benchList.innerHTML = '';

        const roster = gameState.mainRoster || [];
        const starters = roster.slice(0, 11);
        const reserves = roster.slice(11);

        starters.forEach((player) => {
            const item = document.createElement('div');
            item.className = 'list-item';
            item.textContent = `${player.name} (${player.position}) - Força: ${player.strength || 70}`;
            pitchList.appendChild(item);
        });

        reserves.forEach((player) => {
            const item = document.createElement('div');
            item.className = 'list-item';
            item.textContent = `${player.name} (${player.position}) - Força: ${player.strength || 70}`;
            benchList.appendChild(item);
        });
    };

    renderSquadSplit();

    const btnFormations = document.getElementById('btn-formations');
    if (btnFormations) {
        btnFormations.onclick = () => {
            const nextIndex = (formations.indexOf(gameState.formation) + 1) % formations.length;
            gameState.formation = formations[nextIndex];
            if (formationLabel) {
                formationLabel.textContent = gameState.formation;
            }
        };
    }

    document.getElementById('btn-start-match').onclick = simulateMatch;
}

function simulateMatch() {
    const dialog = document.getElementById('match-simulation');
    dialog.showModal();
    
    const events = document.getElementById('sim-events');
    events.innerHTML = '<p>A partida vai começar!</p>';
    
    document.getElementById('sim-team-home').textContent = gameState.team.name;
    document.getElementById('sim-team-away').textContent = "Adversário Aleatório";
    document.getElementById('sim-score-home').textContent = "0";
    document.getElementById('sim-score-away').textContent = "0";
    document.getElementById('sim-time').textContent = "0'";
    
    document.getElementById('btn-resume-match').classList.add('hidden');
    document.getElementById('btn-change-tactic').classList.add('hidden');
    document.getElementById('btn-end-match').classList.add('hidden');
    const halftimeBox = document.getElementById('halftime-feedback');
    const halftimeText = document.getElementById('halftime-feedback-text');
    if (halftimeBox) halftimeBox.classList.add('hidden');

    let minute = 0;
    let homeScore = 0;
    let awayScore = 0;
    let homeShots = 0;
    let awayShots = 0;
    let homePossessionTicks = 0;
    let isHalfTime = false;
    let matchInterval;

    const homeTactic = gameState.formation || '4-4-2';
    const awayTactics = ['4-4-2', '4-3-3', '3-5-2', '4-2-3-1'];
    const awayTactic = awayTactics[Math.floor(Math.random() * awayTactics.length)];

    document.getElementById('stat-tactic-home').textContent = homeTactic;
    document.getElementById('stat-tactic-away').textContent = awayTactic;
    document.getElementById('stat-shots-home').textContent = '0';
    document.getElementById('stat-shots-away').textContent = '0';
    document.getElementById('stat-pos-home').textContent = '50%';
    document.getElementById('stat-pos-away').textContent = '50%';

    // Calcula as chances de gol (simplificado)
    const homeGoalChance = gameState.team.strength / 1200; // Ajuste para não ter placares absurdos
    const awayGoalChance = (gameState.team.strength - 10) / 1200;
    const homePossessionProb = Math.min(0.7, Math.max(0.3, 0.5 + (gameState.team.strength - 70) / 200));
    
    const addEvent = (text) => {
        const p = document.createElement('p');
        p.textContent = text;
        events.appendChild(p);
        events.scrollTop = events.scrollHeight;
    };
    
    const fieldPlayers = gameState.mainRoster.filter(p => p.position !== "goleiro");

    const playMinute = () => {
        if (isHalfTime) return;
        
        minute++;
        document.getElementById('sim-time').textContent = minute + "'";

        // Posse de bola e finalizações
        if (Math.random() < homePossessionProb) {
            homePossessionTicks++;
        }
        const homePosPct = Math.round((homePossessionTicks / minute) * 100);
        const awayPosPct = 100 - homePosPct;
        document.getElementById('stat-pos-home').textContent = `${homePosPct}%`;
        document.getElementById('stat-pos-away').textContent = `${awayPosPct}%`;

        if (Math.random() < homeGoalChance * 3.5) {
            homeShots++;
            document.getElementById('stat-shots-home').textContent = homeShots;
        }
        if (Math.random() < awayGoalChance * 3.5) {
            awayShots++;
            document.getElementById('stat-shots-away').textContent = awayShots;
        }
        
        // Chance de gol do time da casa
        if (Math.random() < homeGoalChance) {
            homeScore++;
            homeShots++;
            document.getElementById('stat-shots-home').textContent = homeShots;
            document.getElementById('sim-score-home').textContent = homeScore;
            
            const scorer = fieldPlayers.length > 0 
                ? fieldPlayers[Math.floor(Math.random() * fieldPlayers.length)].name 
                : "um jogador";
                
            addEvent(`⚽ ${minute}' - GOOOOOOOOL DO ${gameState.team.name.toUpperCase()}! Marcado por ${scorer}!`);
        }
        
        // Chance de gol do adversário
        if (Math.random() < awayGoalChance) {
            awayScore++;
            awayShots++;
            document.getElementById('stat-shots-away').textContent = awayShots;
            document.getElementById('sim-score-away').textContent = awayScore;
            addEvent(`⚽ ${minute}' - Gol do Adversário... A defesa falhou.`);
        }
        
        // Intervalo
        if (minute === 45) {
            isHalfTime = true;
            clearInterval(matchInterval);
            addEvent('Fim do Primeiro Tempo! Pausa para o intervalo.');
            if (halftimeBox && halftimeText) {
                const posAnalysis = homePosPct >= 55
                    ? 'Seu time domina a posse de bola.'
                    : homePosPct <= 45
                    ? 'O adversário está com mais posse de bola.'
                    : 'Posse de bola equilibrada no meio-campo.';
                const shotAnalysis = homeShots > awayShots
                    ? `Bom volume ofensivo (${homeShots} a ${awayShots} em finalizações).`
                    : `Pouca criação ofensiva (${homeShots} a ${awayShots} em finalizações).`;
                const tacticTip = homeScore < awayScore
                    ? `Considere avançar as linhas no ${homeTactic} para buscar o empate.`
                    : `Mantenha a consistência do ${homeTactic} contra o ${awayTactic} adversário.`;
                halftimeText.textContent = `${posAnalysis} ${shotAnalysis} ${tacticTip}`;
                halftimeBox.classList.remove('hidden');
            }
            document.getElementById('btn-resume-match').classList.remove('hidden');
            document.getElementById('btn-change-tactic').classList.remove('hidden');
        }
        
        // Fim de jogo
        if (minute >= 90) {
            clearInterval(matchInterval);
            endMatch(homeScore, awayScore);
        }
    };

    const formations = ['4-4-2', '4-3-3', '3-5-2', '4-2-3-1', '5-3-2'];
    document.getElementById('btn-change-tactic').onclick = () => {
        const current = gameState.formation || '4-4-2';
        const nextTactic = formations[(formations.indexOf(current) + 1) % formations.length];
        gameState.formation = nextTactic;
        document.getElementById('stat-tactic-home').textContent = nextTactic;
        const t6Formation = document.getElementById('t6-formation');
        if (t6Formation) t6Formation.textContent = nextTactic;
        addEvent(`🔄 Tática alterada para ${nextTactic}.`);
    };
    
    document.getElementById('btn-resume-match').onclick = () => {
        isHalfTime = false;
        if (halftimeBox) halftimeBox.classList.add('hidden');
        document.getElementById('btn-resume-match').classList.add('hidden');
        document.getElementById('btn-change-tactic').classList.add('hidden');
        addEvent('Apita o árbitro, começa o segundo tempo!');
        matchInterval = setInterval(playMinute, 200); // 1 minuto = 200ms
    };
    
    // Inicia o primeiro tempo
    matchInterval = setInterval(playMinute, 200);
    
    function endMatch(homeScore, awayScore) {
        addEvent('Fim de Papo! Termina a partida.');
        
        let resultText = "";
        if (homeScore > awayScore) {
            resultText = "Vitória!";
            gameState.confidence = Math.min(100, gameState.confidence + 5);
        } else if (homeScore === awayScore) {
            resultText = "Empate.";
            gameState.confidence = Math.min(100, gameState.confidence + 1);
        } else {
            resultText = "Derrota...";
            gameState.confidence = Math.max(0, gameState.confidence - 5);
        }
        
        addEvent(`Resultado Final: ${resultText}`);
        
        saveGame();
        document.getElementById('btn-end-match').classList.remove('hidden');
    }
    
    document.getElementById('btn-end-match').onclick = () => {
        clearInterval(matchInterval);
        dialog.close();
        initTela5();
        navigateTo('tela-5');
    };
}
