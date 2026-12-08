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

    if (screenId === 'tela-1') {
        refreshTela1();
    }
    
    // Focar no título da tela para o NVDA anunciar
    const title = targetScreen.querySelector('h1');
    if (title) {
        title.setAttribute('tabindex', '-1');
        title.focus();
    }
}

// ================= TELA 1 & 2 (Inicio e Carregar) =================
function refreshTela1() {
    const btnCarregar = document.getElementById('btn-carregar');
    const saveInfo = document.getElementById('save-info');
    const savedData = localStorage.getItem('gooolFutSave');
    if (savedData) {
        try {
            const parsedData = JSON.parse(savedData);
            if (parsedData && parsedData.team) {
                btnCarregar.classList.remove('hidden');
                saveInfo.classList.remove('hidden');
                document.getElementById('save-coach-name').textContent = parsedData.coachName || 'Técnico';
                const saveDateEl = document.getElementById('save-date');
                if (saveDateEl) {
                    saveDateEl.textContent = parsedData.lastSavedDate || new Date().toLocaleDateString('pt-BR');
                }
                document.getElementById('save-team-name').textContent = parsedData.team.name || 'Time';
                return;
            }
        } catch (e) {
            console.error('Erro ao ler save:', e);
        }
    }
    btnCarregar.classList.add('hidden');
    saveInfo.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
    refreshTela1();
    
    document.getElementById('btn-novo').addEventListener('click', () => {
        initTela3();
        navigateTo('tela-3');
    });

    document.getElementById('btn-carregar').addEventListener('click', () => {
        const savedData = localStorage.getItem('gooolFutSave');
        if (!savedData) {
            alert('Nenhuma equipe salva encontrada.');
            return;
        }
        try {
            const parsedData = JSON.parse(savedData);
            if (!parsedData || !parsedData.team) {
                throw new Error('Save inválido');
            }
            Object.assign(gameState, {
                confidence: 100,
                budget: 0,
                mainRoster: [],
                baseRoster: [],
                tablePosition: 1,
                formation: '4-4-2'
            }, parsedData);
        } catch (e) {
            console.error('Erro ao carregar save:', e);
            alert('Não foi possível carregar a equipe salva.');
            return;
        }
        initTela5();
        navigateTo('tela-5');
    });

    // Botões de navegação (Voltar e Menu Inicial)
    document.getElementById('btn-back-t3-menu').addEventListener('click', () => navigateTo('tela-1'));
    document.getElementById('btn-back-t4-t3').addEventListener('click', () => navigateTo('tela-3'));
    document.getElementById('btn-back-t4-menu').addEventListener('click', () => navigateTo('tela-1'));
    document.getElementById('btn-back-t5-menu').addEventListener('click', () => navigateTo('tela-1'));
    document.getElementById('btn-back-t6-t5').addEventListener('click', () => navigateTo('tela-5'));
    document.getElementById('btn-back-t6-menu').addEventListener('click', () => navigateTo('tela-1'));
    document.getElementById('btn-back-teams').addEventListener('click', () => {
        document.getElementById('team-roster-preview').classList.add('hidden');
        document.getElementById('team-list').classList.remove('hidden');
        if (gameState.country && gameState.country.name === 'Brasil') {
            document.getElementById('division-filters').classList.remove('hidden');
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
        
        // Find unique divisions (apenas A, B e C)
        const divisions = [...new Set(gameState.country.teams.map(t => t.division).filter(d => d && d !== 'D'))].sort();
        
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
    
    [...teams].sort((a, b) => (b.strength || 70) - (a.strength || 70)).slice(0, 20).forEach((team, idx) => {
        const btn = document.createElement('button');
        btn.textContent = `${idx + 1}º ${team.name} (Força: ${team.strength})`;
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
    
    initCompetitions();
    updateTablePositionDisplay();
    renderSquadList();
    renderBaseList();
    renderMarketList();
    
    setupTabs();
    
    document.getElementById('btn-play-match').onclick = () => {
        initTela6();
        navigateTo('tela-6');
    };

    const btnProposals = document.getElementById('btn-proposals');
    if (btnProposals) {
        btnProposals.onclick = openProposalsModal;
    }
}

function renderSquadList() {
    const list = document.getElementById('squad-list');
    list.innerHTML = '';
    gameState.mainRoster.forEach(p => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'list-item';
        btn.textContent = `${p.position} - ${p.name} (Força: ${p.strength}) | Idade: ${p.age}`;
        btn.onclick = () => openPlayerModal(p);
        list.appendChild(btn);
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
    document.getElementById('menu-table').onclick = () => {
        showPanel('panel-table');
        const activeTab = document.querySelector('.comp-tab.active');
        renderCompetition(activeTab ? activeTab.dataset.comp : 'serie-a');
    };

    document.querySelectorAll('.comp-tab').forEach(tab => {
        tab.onclick = () => {
            document.querySelectorAll('.comp-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderCompetition(tab.dataset.comp);
        };
    });
    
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
    const countriesList = gameDatabase.countries || [];
    const brasil = countriesList.find(c => c.name === "Brasil");
    const serieA2026 = (brasil ? brasil.teams.filter(t => t.division === 'A') : [])
        .sort((a, b) => (b.strength || 70) - (a.strength || 70))
        .slice(0, 20)
        .map((t, idx) => ({ ...t, rank: idx + 1 }));

    const brOpponents = serieA2026.filter(t => !gameState.team || t.name !== gameState.team.name);
    const opponent = brOpponents.length > 0
        ? brOpponents[Math.floor(Math.random() * brOpponents.length)]
        : { name: "Flamengo", strength: 81, rank: 1 };
    gameState.currentOpponent = opponent;
    document.getElementById('t6-opponent').textContent = `${opponent.rank}º ${opponent.name} (Série A 2026 | Força: ${opponent.strength || 75})`;

    const formations = ['4-4-2', '4-3-3', '3-5-2', '4-2-3-1', '5-3-2'];
    const formationSlots = {
        '4-4-2': [
            { label: 'Goleiro', pos: 'goleiro', count: 1 },
            { label: 'Laterais', pos: 'lateral', count: 2 },
            { label: 'Zagueiros', pos: 'zagueiro', count: 2 },
            { label: 'Volantes', pos: 'volante', count: 2 },
            { label: 'Meio-Campistas', pos: 'meia', count: 2 },
            { label: 'Atacantes', pos: 'atacante', count: 2 }
        ],
        '4-3-3': [
            { label: 'Goleiro', pos: 'goleiro', count: 1 },
            { label: 'Laterais', pos: 'lateral', count: 2 },
            { label: 'Zagueiros', pos: 'zagueiro', count: 2 },
            { label: 'Volantes', pos: 'volante', count: 1 },
            { label: 'Meio-Campistas', pos: 'meia', count: 2 },
            { label: 'Atacantes', pos: 'atacante', count: 3 }
        ],
        '3-5-2': [
            { label: 'Goleiro', pos: 'goleiro', count: 1 },
            { label: 'Zagueiros', pos: 'zagueiro', count: 3 },
            { label: 'Laterais', pos: 'lateral', count: 2 },
            { label: 'Volantes', pos: 'volante', count: 1 },
            { label: 'Meio-Campistas', pos: 'meia', count: 2 },
            { label: 'Atacantes', pos: 'atacante', count: 2 }
        ],
        '4-2-3-1': [
            { label: 'Goleiro', pos: 'goleiro', count: 1 },
            { label: 'Laterais', pos: 'lateral', count: 2 },
            { label: 'Zagueiros', pos: 'zagueiro', count: 2 },
            { label: 'Volantes', pos: 'volante', count: 2 },
            { label: 'Meio-Campistas', pos: 'meia', count: 3 },
            { label: 'Atacantes', pos: 'atacante', count: 1 }
        ],
        '5-3-2': [
            { label: 'Goleiro', pos: 'goleiro', count: 1 },
            { label: 'Laterais', pos: 'lateral', count: 2 },
            { label: 'Zagueiros', pos: 'zagueiro', count: 3 },
            { label: 'Volantes', pos: 'volante', count: 1 },
            { label: 'Meio-Campistas', pos: 'meia', count: 2 },
            { label: 'Atacantes', pos: 'atacante', count: 2 }
        ]
    };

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

        const roster = [...(gameState.mainRoster || [])];
        const usedIds = new Set();
        const slots = formationSlots[gameState.formation] || formationSlots['4-4-2'];

        slots.forEach(slot => {
            const header = document.createElement('h4');
            header.textContent = `${slot.label} (${slot.count})`;
            header.style.margin = '8px 0 4px 0';
            header.style.color = 'var(--primary-color)';
            pitchList.appendChild(header);

            const picked = [];
            for (const p of roster) {
                if (picked.length >= slot.count) break;
                if (!usedIds.has(p.id) && p.position === slot.pos) {
                    picked.push(p);
                    usedIds.add(p.id);
                }
            }
            for (const p of roster) {
                if (picked.length >= slot.count) break;
                if (!usedIds.has(p.id)) {
                    picked.push(p);
                    usedIds.add(p.id);
                }
            }

            picked.forEach(player => {
                const item = document.createElement('div');
                item.className = 'list-item';
                item.textContent = `${player.name} (${player.position}) - Força: ${player.strength || 70}`;
                pitchList.appendChild(item);
            });
        });

        const reserves = roster.filter(p => !usedIds.has(p.id));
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
            renderSquadSplit();
        };
    }

    document.getElementById('btn-start-match').onclick = simulateMatch;
}

function simulateMatch() {
    const dialog = document.getElementById('match-simulation');
    dialog.showModal();
    
    const events = document.getElementById('sim-events');
    events.innerHTML = '<p>A partida vai começar!</p>';
    initCompetitions();
    if (gameState.competitions) {
        const cb = gameState.competitions['copa-brasil'];
        const lib = gameState.competitions['libertadores'];
        if (cb) events.innerHTML += `<p>🏆 <strong>Copa do Brasil:</strong> ${cb.phase} em andamento.</p>`;
        if (lib) events.innerHTML += `<p>🌎 <strong>Libertadores:</strong> ${lib.phase} em andamento.</p>`;
    }
    
    document.getElementById('sim-team-home').textContent = gameState.team.name;
    document.getElementById('sim-team-away').textContent = "Fluminense";
    document.getElementById('sim-score-home').textContent = "0";
    document.getElementById('sim-score-away').textContent = "0";
    document.getElementById('sim-time').textContent = "0'";
    
    document.getElementById('btn-resume-match').classList.add('hidden');
    document.getElementById('btn-change-tactic').classList.add('hidden');
    document.getElementById('btn-end-match').classList.add('hidden');
    const halftimeBox = document.getElementById('halftime-feedback');
    const halftimeText = document.getElementById('halftime-feedback-text');
    if (halftimeBox) halftimeBox.classList.add('hidden');

    let subsRemaining = 6;
    let selectedPitchIdx = null;
    let selectedBenchIdx = null;
    const subCountEl = document.getElementById('halftime-sub-count');
    if (subCountEl) subCountEl.textContent = subsRemaining;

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
    
    const renderHalftimeSquad = () => {
        const pitchList = document.getElementById('halftime-pitch-list');
        const benchList = document.getElementById('halftime-bench-list');
        if (!pitchList || !benchList) return;

        pitchList.innerHTML = '';
        benchList.innerHTML = '';

        const trySwap = () => {
            if (selectedPitchIdx !== null && selectedBenchIdx !== null && subsRemaining > 0) {
                const outPlayer = gameState.mainRoster[selectedPitchIdx];
                const inPlayer = gameState.mainRoster[selectedBenchIdx];
                gameState.mainRoster[selectedPitchIdx] = inPlayer;
                gameState.mainRoster[selectedBenchIdx] = outPlayer;
                subsRemaining--;
                if (subCountEl) subCountEl.textContent = subsRemaining;
                addEvent(`🔄 Substituição: Sai ${outPlayer.name} / Entra ${inPlayer.name}`);
                selectedPitchIdx = null;
                selectedBenchIdx = null;
                renderHalftimeSquad();
            }
        };

        const formationSlotsMap = {
            '4-4-2': [
                { label: 'Goleiro', pos: 'goleiro', count: 1 },
                { label: 'Laterais', pos: 'lateral', count: 2 },
                { label: 'Zagueiros', pos: 'zagueiro', count: 2 },
                { label: 'Volantes', pos: 'volante', count: 2 },
                { label: 'Meio-Campistas', pos: 'meia', count: 2 },
                { label: 'Atacantes', pos: 'atacante', count: 2 }
            ],
            '4-3-3': [
                { label: 'Goleiro', pos: 'goleiro', count: 1 },
                { label: 'Laterais', pos: 'lateral', count: 2 },
                { label: 'Zagueiros', pos: 'zagueiro', count: 2 },
                { label: 'Volantes', pos: 'volante', count: 1 },
                { label: 'Meio-Campistas', pos: 'meia', count: 2 },
                { label: 'Atacantes', pos: 'atacante', count: 3 }
            ],
            '3-5-2': [
                { label: 'Goleiro', pos: 'goleiro', count: 1 },
                { label: 'Zagueiros', pos: 'zagueiro', count: 3 },
                { label: 'Laterais', pos: 'lateral', count: 2 },
                { label: 'Volantes', pos: 'volante', count: 1 },
                { label: 'Meio-Campistas', pos: 'meia', count: 2 },
                { label: 'Atacantes', pos: 'atacante', count: 2 }
            ],
            '4-2-3-1': [
                { label: 'Goleiro', pos: 'goleiro', count: 1 },
                { label: 'Laterais', pos: 'lateral', count: 2 },
                { label: 'Zagueiros', pos: 'zagueiro', count: 2 },
                { label: 'Volantes', pos: 'volante', count: 2 },
                { label: 'Meio-Campistas', pos: 'meia', count: 3 },
                { label: 'Atacantes', pos: 'atacante', count: 1 }
            ],
            '5-3-2': [
                { label: 'Goleiro', pos: 'goleiro', count: 1 },
                { label: 'Laterais', pos: 'lateral', count: 2 },
                { label: 'Zagueiros', pos: 'zagueiro', count: 3 },
                { label: 'Volantes', pos: 'volante', count: 1 },
                { label: 'Meio-Campistas', pos: 'meia', count: 2 },
                { label: 'Atacantes', pos: 'atacante', count: 2 }
            ]
        };

        const slots = formationSlotsMap[gameState.formation || '4-4-2'] || formationSlotsMap['4-4-2'];
        const usedIndices = new Set();

        slots.forEach(slot => {
            const header = document.createElement('h4');
            header.textContent = `${slot.label} (${slot.count})`;
            header.style.margin = '6px 0 3px 0';
            header.style.color = 'var(--primary-color)';
            pitchList.appendChild(header);

            const pickedIndices = [];
            gameState.mainRoster.forEach((p, idx) => {
                if (pickedIndices.length < slot.count && !usedIndices.has(idx) && p.position === slot.pos) {
                    pickedIndices.push(idx);
                    usedIndices.add(idx);
                }
            });
            gameState.mainRoster.forEach((p, idx) => {
                if (pickedIndices.length < slot.count && !usedIndices.has(idx)) {
                    pickedIndices.push(idx);
                    usedIndices.add(idx);
                }
            });

            pickedIndices.forEach(idx => {
                const p = gameState.mainRoster[idx];
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'list-item' + (selectedPitchIdx === idx ? ' selected-sub' : '');
                btn.textContent = `${p.name} (${p.position} - ${p.overall || p.strength || 70})`;
                btn.disabled = subsRemaining <= 0;
                btn.onclick = () => {
                    selectedPitchIdx = selectedPitchIdx === idx ? null : idx;
                    trySwap();
                    if (selectedPitchIdx !== null || selectedBenchIdx === null) renderHalftimeSquad();
                };
                pitchList.appendChild(btn);
            });
        });

        const bench = gameState.mainRoster.slice(11);

        bench.forEach((p, offset) => {
            const idx = 11 + offset;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'list-item' + (selectedBenchIdx === idx ? ' selected-sub' : '');
            btn.textContent = `${p.name} (${p.position} - ${p.overall})`;
            btn.disabled = subsRemaining <= 0;
            btn.onclick = () => {
                selectedBenchIdx = selectedBenchIdx === idx ? null : idx;
                trySwap();
                if (selectedBenchIdx !== null || selectedPitchIdx === null) renderHalftimeSquad();
            };
            benchList.appendChild(btn);
        });
    };

    const getFieldPlayers = () => gameState.mainRoster.slice(0, 11).filter(p => p.position !== "goleiro");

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
            
            const fieldPlayers = getFieldPlayers();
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
                renderHalftimeSquad();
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
        
        updateCompetitionsAfterMatch(homeScore, awayScore);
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

function renderSeasonAwards(container) {
    if (!gameState.seasonAwards) {
        const countriesList = gameDatabase.countries || [];
        const brasil = countriesList.find(c => c.name === "Brasil") || countriesList[0];
        const teams = brasil ? brasil.teams.filter(t => t.division === 'A') : [];

        const allPlayers = [];
        teams.forEach(t => {
            (t.players || []).forEach(p => {
                if (!p.name.startsWith('Jogador ')) {
                    allPlayers.push({ ...p, teamName: t.name });
                }
            });
        });

        const forwards = allPlayers.filter(p => p.position === 'atacante').slice(0, 15);
        const artilheiros = (forwards.length ? forwards : [
            { name: 'Yuri Alberto', teamName: 'Corinthians', strength: 83 },
            { name: 'Pedro', teamName: 'Flamengo', strength: 85 },
            { name: 'Estêvão', teamName: 'Palmeiras', strength: 84 },
            { name: 'Hulk', teamName: 'Atlético-MG', strength: 83 },
            { name: 'Memphis Depay', teamName: 'Corinthians', strength: 85 }
        ]).map((p, i) => ({
            name: p.name,
            team: p.teamName,
            goals: Math.max(8, 22 - i * 2 + Math.floor(Math.random() * 3))
        })).sort((a, b) => b.goals - a.goals).slice(0, 5);

        const midfielders = allPlayers.filter(p => p.position === 'meia' || p.position === 'atacante').slice(0, 15);
        const assistentes = (midfielders.length ? midfielders : [
            { name: 'Rodrigo Garro', teamName: 'Corinthians', strength: 84 },
            { name: 'Arrascaeta', teamName: 'Flamengo', strength: 85 },
            { name: 'Raphael Veiga', teamName: 'Palmeiras', strength: 83 },
            { name: 'Gerson', teamName: 'Flamengo', strength: 82 },
            { name: 'Jesse Lingard', teamName: 'Corinthians', strength: 80 }
        ]).map((p, i) => {
            const assists = Math.max(5, 15 - i * 2 + Math.floor(Math.random() * 3));
            const goals = Math.max(3, 10 - i + Math.floor(Math.random() * 4));
            return {
                name: p.name,
                team: p.teamName,
                assists,
                goalInvolvements: assists + goals
            };
        }).sort((a, b) => b.assists - a.assists).slice(0, 5);

        const pickByPos = (pos, count) => allPlayers
            .filter(p => p.position === pos)
            .sort((a, b) => (b.strength || 70) - (a.strength || 70))
            .slice(0, count);

        const selecao = [
            ...pickByPos('goleiro', 1),
            ...pickByPos('lateral', 2),
            ...pickByPos('zagueiro', 2),
            ...pickByPos('volante', 1),
            ...pickByPos('meia', 2),
            ...pickByPos('atacante', 3)
        ];

        gameState.seasonAwards = { artilheiros, assistentes, selecao };
    }

    const { artilheiros, assistentes, selecao } = gameState.seasonAwards;

    const awardsDiv = document.createElement('div');
    awardsDiv.className = 'season-awards';
    awardsDiv.innerHTML = `
        <h3>Artilheiros</h3>
        <div class="awards-list">
            ${artilheiros.map((p, i) => `<div class="list-item">${i + 1}º ${p.name} (${p.team}) — <strong>${p.goals} gols</strong></div>`).join('')}
        </div>

        <h3>Assistentes do Ano</h3>
        <div class="awards-list">
            ${assistentes.map((p, i) => `<div class="list-item">${i + 1}º ${p.name} (${p.team}) — <strong>${p.assists} assistências</strong> | ${p.goalInvolvements} participações em gol</div>`).join('')}
        </div>

        <h3>Seleção do Campeonato</h3>
        <div class="awards-list">
            ${selecao.map(p => `<div class="list-item">${p.position.toUpperCase()}: <strong>${p.name}</strong> (${p.teamName})</div>`).join('')}
        </div>
    `;
    container.appendChild(awardsDiv);

    const btnEndSeason = document.createElement('button');
    btnEndSeason.textContent = 'Encerrar Temporada e Ver Balanço';
    btnEndSeason.style.marginTop = '12px';
    btnEndSeason.onclick = openSeasonSummaryModal;
    container.appendChild(btnEndSeason);
}

// ================= COMPETIÇÕES (Brasileirão A/B/C, Copa do Brasil, Sul-Americana, Libertadores) =================
function initCompetitions() {
    if (gameState.competitions) return;

    const countriesList = gameDatabase.countries || (gameDatabase.data && gameDatabase.data[gameState.edition || '2026']?.countries) || [];
    const brasil = countriesList.find(c => c.name === "Brasil") || null;
    const brTeams = brasil ? brasil.teams : [];

    const makeTable = (div) => brTeams
        .filter(t => t.division === div)
        .map(t => ({
            name: t.name,
            strength: t.strength || 70,
            played: 0,
            wins: 0,
            draws: 0,
            losses: 0,
            gf: 0,
            ga: 0,
            pts: 0
        }));

    const serieA = makeTable('A');
    const serieB = makeTable('B');
    const serieC = makeTable('C');

    const southAmericanRivals = [
        "Boca Juniors", "River Plate", "Racing", "Independiente",
        "Peñarol", "Nacional", "Olimpia", "Cerro Porteño",
        "Colo-Colo", "Atlético Nacional", "LDU Quito", "Independiente del Valle"
    ];

    const buildCupBracket = (title, pool) => {
        const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 16);
        const matches = [];
        for (let i = 0; i < shuffled.length; i += 2) {
            if (shuffled[i + 1]) {
                matches.push({ home: shuffled[i], away: shuffled[i + 1], score: null });
            }
        }
        return { title, phase: "Oitavas de Final", matches, champion: null };
    };

    const copaPool = brTeams.slice(0, 16).map(t => t.name);
    if (gameState.team && !copaPool.includes(gameState.team.name)) {
        copaPool[0] = gameState.team.name;
    }

    const libPool = [
        ...brTeams.filter(t => t.division === 'A').slice(0, 6).map(t => t.name),
        ...southAmericanRivals.slice(0, 10)
    ];
    const sulaPool = [
        ...brTeams.filter(t => t.division === 'A').slice(6, 12).map(t => t.name),
        ...southAmericanRivals.slice(2, 12)
    ];

    const copaBrasil = buildCupBracket("Copa do Brasil", copaPool);
    copaBrasil.phase = "Oitavas de Final";
    const libertadores = buildCupBracket("Libertadores da América", libPool);
    libertadores.phase = "1ª Fase";

    gameState.competitions = {
        'serie-a': serieA,
        'serie-b': serieB,
        'serie-c': serieC,
        'copa-brasil': copaBrasil,
        'sul-americana': buildCupBracket("Copa Sul-Americana", sulaPool),
        'libertadores': libertadores
    };
}

function sortStandings(table) {
    return [...table].sort((a, b) => {
        if (b.pts !== a.pts) return b.pts - a.pts;
        const gdA = a.gf - a.ga;
        const gdB = b.gf - b.ga;
        if (gdB !== gdA) return gdB - gdA;
        return b.wins - a.wins;
    });
}

function updateTablePositionDisplay() {
    if (!gameState.competitions || !gameState.team) return;
    const div = (gameState.team.division || 'A').toLowerCase();
    const key = `serie-${div}`;
    const table = gameState.competitions[key] || gameState.competitions['serie-a'];
    const sorted = sortStandings(table);
    const idx = sorted.findIndex(t => t.name === gameState.team.name);
    const posEl = document.getElementById('t5-table-pos');
    if (posEl) {
        posEl.textContent = idx >= 0 ? `${idx + 1}º` : '1º';
    }
}

function renderCompetition(compKey) {
    initCompetitions();
    const container = document.getElementById('competition-content');
    if (!container) return;
    container.innerHTML = '';

    const data = gameState.competitions[compKey];
    if (!data) {
        container.innerHTML = '<p>Competição indisponível.</p>';
        return;
    }

    if (Array.isArray(data)) {
        const sorted = sortStandings(data);
        if (sorted.length === 0) {
            container.innerHTML = '<p>Nenhum time cadastrado nesta divisão.</p>';
            return;
        }
        const table = document.createElement('table');
        table.className = 'standings-table';
        table.innerHTML = `
            <thead>
                <tr>
                    <th>#</th><th>Time</th><th>J</th><th>V</th><th>E</th><th>D</th><th>SG</th><th>Pts</th>
                </tr>
            </thead>
            <tbody></tbody>
        `;
        const tbody = table.querySelector('tbody');
        sorted.forEach((team, idx) => {
            const tr = document.createElement('tr');
            if (gameState.team && team.name === gameState.team.name) {
                tr.className = 'user-team-row';
            }
            const gd = team.gf - team.ga;
            tr.innerHTML = `
                <td>${idx + 1}º</td>
                <td>${team.name}</td>
                <td>${team.played}</td>
                <td>${team.wins}</td>
                <td>${team.draws}</td>
                <td>${team.losses}</td>
                <td>${gd >= 0 ? '+' + gd : gd}</td>
                <td><strong>${team.pts}</strong></td>
            `;
            tbody.appendChild(tr);
        });
        container.appendChild(table);
        renderSeasonAwards(container);
    } else {
        const header = document.createElement('h3');
        header.textContent = `${data.title} - ${data.phase}`;
        container.appendChild(header);

        if (data.champion) {
            const champ = document.createElement('p');
            champ.innerHTML = `🏆 Campeão: <strong>${data.champion}</strong>`;
            container.appendChild(champ);
        }

        const list = document.createElement('div');
        list.className = 'cup-matches';
        data.matches.forEach(m => {
            const div = document.createElement('div');
            div.className = 'list-item';
            div.textContent = m.score
                ? `${m.home} ${m.score} ${m.away}`
                : `${m.home} x ${m.away}`;
            list.appendChild(div);
        });
        container.appendChild(list);
    }
}

function updateCompetitionsAfterMatch(homeScore, awayScore) {
    initCompetitions();
    const div = (gameState.team.division || 'A').toLowerCase();
    const key = `serie-${div}`;
    const table = gameState.competitions[key] || gameState.competitions['serie-a'];
    if (!table || table.length === 0) return;

    const userRow = table.find(t => t.name === gameState.team.name);
    if (userRow) {
        userRow.played++;
        userRow.gf += homeScore;
        userRow.ga += awayScore;
        if (homeScore > awayScore) {
            userRow.wins++;
            userRow.pts += 3;
        } else if (homeScore === awayScore) {
            userRow.draws++;
            userRow.pts += 1;
        } else {
            userRow.losses++;
        }
    }

    // Simula rodada dos demais times da mesma divisão
    table.forEach(t => {
        if (gameState.team && t.name === gameState.team.name) return;
        const gf = Math.floor(Math.random() * 3);
        const ga = Math.floor(Math.random() * 3);
        t.played++;
        t.gf += gf;
        t.ga += ga;
        if (gf > ga) {
            t.wins++;
            t.pts += 3;
        } else if (gf === ga) {
            t.draws++;
            t.pts += 1;
        } else {
            t.losses++;
        }
    });

    updateTablePositionDisplay();
}

// ================= MODAL DE DETALHES DO JOGADOR =================
function ensurePlayerDetails(player) {
    if (!player.height) {
        const minH = (player.position === 'goleiro' || player.position === 'zagueiro') ? 1.80 : 1.68;
        player.height = (minH + Math.random() * 0.16).toFixed(2) + 'm';
    }
    if (!player.nationality) {
        const knownNationalities = {
            'Memphis Depay': 'Holanda', 'Jesse Lingard': 'Inglaterra', 'Rodrigo Garro': 'Argentina',
            'André Carrillo': 'Peru', 'Félix Torres': 'Equador', 'José Martínez': 'Venezuela',
            'Fabrizio Angileri': 'Argentina', 'Pedro Milans': 'Uruguai', 'Zakaria Labyad': 'Marrocos',
            'Gustavo Gómez': 'Paraguai', 'Joaquín Piquerez': 'Uruguai', 'Agustín Giay': 'Argentina',
            'Flaco López': 'Argentina', 'Ramón Sosa': 'Paraguai', 'Jhon Arias': 'Colômbia',
            'Emiliano Martínez': 'Uruguai', 'Alexander Barboza': 'Argentina', 'Christian Oliva': 'Uruguai',
            'Álvaro Barreal': 'Argentina', 'Gonzalo Escobar': 'Argentina'
        };
        if (knownNationalities[player.name]) {
            player.nationality = knownNationalities[player.name];
        } else {
            const clubCountry = (gameState.country && gameState.country.name) ? gameState.country.name : 'Brasil';
            const otherCountries = ['Brasil', 'Argentina', 'Uruguai', 'Colômbia', 'Portugal', 'Espanha', 'França', 'Inglaterra', 'Holanda', 'Itália', 'Alemanha', 'Paraguai', 'Chile', 'Equador'];
            player.nationality = Math.random() < 0.6
                ? clubCountry
                : otherCountries[Math.floor(Math.random() * otherCountries.length)];
        }
    }
    if (!player.foot) {
        const feet = ['Destro', 'Destro', 'Destro', 'Canhoto', 'Canhoto', 'Ambidestro'];
        player.foot = feet[Math.floor(Math.random() * feet.length)];
    }
    const str = player.strength || player.overall || 70;
    if (!player.salary) {
        player.salary = Math.round((str * 3200) / 1000) * 1000;
    }
    if (!player.marketValue) {
        const ageFactor = Math.max(0.6, 1.4 - ((player.age || 24) - 18) * 0.04);
        player.marketValue = Math.round((str * 120000 * ageFactor) / 10000) * 10000;
    }
    if (player.games === undefined) {
        player.games = Math.floor(Math.random() * 140) + 12;
    }
    if (player.goals === undefined) {
        player.goals = player.position === 'goleiro' ? 0 : Math.floor(Math.random() * 45);
    }
    if (!player.awards) {
        const possibleAwards = [
            'Bola de Prata',
            'Seleção do Campeonato',
            'Artilheiro da Temporada',
            'Revelação do Ano',
            'Melhor em Campo (3x)'
        ];
        player.awards = str >= 78
            ? [possibleAwards[Math.floor(Math.random() * possibleAwards.length)]]
            : ['Nenhuma premiação individual'];
    }
    if (!player.traits || player.traits.length < 5) {
        const gkTraits = ['Reflexos Rápidos', 'Saída de Gol', 'Reposição Longa', 'Defesa de Pênaltis', 'Liderança', 'Posicionamento', 'Frieza'];
        const fieldTraits = ['Velocidade', 'Passe Preciso', 'Finalização', 'Visão de Jogo', 'Marcação', 'Drible Curto', 'Cabeceio', 'Resistência', 'Chute de Longa Distância', 'Liderança'];
        const pool = player.position === 'goleiro' ? gkTraits : fieldTraits;
        player.traits = [...pool].sort(() => Math.random() - 0.5).slice(0, 5);
    }
}

function openPlayerModal(player) {
    ensurePlayerDetails(player);
    const modal = document.getElementById('player-modal');
    if (!modal) return;

    const nationalityFlags = {
        'Brasil': '🇧🇷', 'Argentina': '🇦🇷', 'Uruguai': '🇺🇾', 'Colômbia': '🇨🇴',
        'Chile': '🇨🇱', 'Paraguai': '🇵🇾', 'Equador': '🇪🇨', 'Peru': '🇵🇪',
        'Venezuela': '🇻🇪', 'Holanda': '🇳🇱', 'Inglaterra': '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'Portugal': '🇵🇹',
        'Espanha': '🇪🇸', 'França': '🇫🇷', 'Alemanha': '🇩🇪', 'Itália': '🇮🇹',
        'Marrocos': '🇲🇦'
    };

    const teamName = (gameState.team && gameState.team.name) ? gameState.team.name : 'Sem Clube';
    const teamCountry = (gameState.country && gameState.country.name) ? gameState.country.name : 'Brasil';
    const teamFlag = nationalityFlags[teamCountry] || '🏳️';
    const playerFlag = nationalityFlags[player.nationality] || '🌍';

    document.getElementById('pm-name').textContent = player.name;
    document.getElementById('pm-team-flag').textContent = `${teamFlag} 🛡️ ${teamName}`;
    document.getElementById('pm-pos-ovr').textContent = `${player.position} | Força: ${player.strength || player.overall || 70}`;
    document.getElementById('pm-height').textContent = player.height;
    document.getElementById('pm-age').textContent = `${player.age} anos`;
    document.getElementById('pm-nationality').textContent = `${playerFlag} ${player.nationality}`;
    document.getElementById('pm-foot').textContent = player.foot;
    document.getElementById('pm-salary').textContent = `R$ ${player.salary.toLocaleString('pt-BR')}/mês`;
    document.getElementById('pm-market-value').textContent = `R$ ${player.marketValue.toLocaleString('pt-BR')}`;
    document.getElementById('pm-games').textContent = player.games;
    document.getElementById('pm-goals').textContent = player.goals;
    document.getElementById('pm-awards').textContent = Array.isArray(player.awards) ? player.awards.join(', ') : player.awards;

    const traitsList = document.getElementById('pm-traits');
    traitsList.innerHTML = '';
    player.traits.slice(0, 5).forEach(trait => {
        const li = document.createElement('li');
        li.textContent = trait;
        traitsList.appendChild(li);
    });

    document.getElementById('btn-close-player-modal').onclick = () => modal.close();
    modal.showModal();
}

// ================= CAIXA DE MENSAGENS E PROPOSTAS =================
function openProposalsModal() {
    const modal = document.getElementById('proposals-modal');
    const welcomeEl = document.getElementById('proposals-welcome');
    const listEl = document.getElementById('proposals-list');
    if (!modal || !welcomeEl || !listEl) return;

    const clubName = gameState.team ? gameState.team.name : 'seu clube';
    const coachName = gameState.coachName || 'Técnico';
    const todayStr = new Date().toLocaleDateString('pt-BR');
    welcomeEl.innerHTML = `
        <strong>📩 Mensagem da Diretoria do ${clubName} (${todayStr}):</strong><br>
        Bem-vindo(a), <strong>${coachName}</strong>! A diretoria do <strong>${clubName}</strong> confia no seu trabalho para liderar a equipe nesta temporada.
    `;

    listEl.innerHTML = '';

    // 1. Proposta por jogador do elenco
    if (gameState.mainRoster && gameState.mainRoster.length > 11) {
        const targetPlayer = gameState.mainRoster[Math.floor(Math.random() * gameState.mainRoster.length)];
        const offerValue = Math.round((targetPlayer.value || (targetPlayer.strength || 75) * 100000) * 1.15);
        const buyerClubs = ['Flamengo', 'Palmeiras', 'Atlético-MG', 'Porto', 'Benfica', 'Al-Hilal', 'Boca Juniors']
            .filter(name => name !== clubName);
        const buyer = buyerClubs[Math.floor(Math.random() * buyerClubs.length)];

        const playerOfferDiv = document.createElement('div');
        playerOfferDiv.className = 'list-item';
        playerOfferDiv.innerHTML = `
            <p><strong>💰 Proposta por Jogador (${todayStr}):</strong> O <strong>${buyer}</strong> ofereceu <strong>R$ ${offerValue.toLocaleString('pt-BR')}</strong> por <strong>${targetPlayer.name}</strong> (${targetPlayer.position}).</p>
        `;
        const btnAcceptPlayer = document.createElement('button');
        btnAcceptPlayer.textContent = 'Aceitar Venda';
        btnAcceptPlayer.onclick = () => {
            gameState.mainRoster = gameState.mainRoster.filter(p => p.id !== targetPlayer.id);
            gameState.budget = (gameState.budget || 0) + offerValue;
            saveGame();
            initTela5();
            playerOfferDiv.innerHTML = `<p>✅ <strong>${targetPlayer.name}</strong> vendido ao ${buyer} por R$ ${offerValue.toLocaleString('pt-BR')}!</p>`;
        };
        const btnRejectPlayer = document.createElement('button');
        btnRejectPlayer.textContent = 'Recusar';
        btnRejectPlayer.onclick = () => {
            playerOfferDiv.innerHTML = `<p>❌ Proposta por <strong>${targetPlayer.name}</strong> recusada.</p>`;
        };
        playerOfferDiv.appendChild(btnAcceptPlayer);
        playerOfferDiv.appendChild(btnRejectPlayer);
        listEl.appendChild(playerOfferDiv);
    }

    // 2. Proposta para ser treinador de outra equipe
    const countriesList = gameDatabase.countries || [];
    const brasil = countriesList.find(c => c.name === 'Brasil');
    const otherClubs = brasil ? brasil.teams.filter(t => t.name !== clubName) : [];
    if (otherClubs.length > 0) {
        const invitingClub = otherClubs[Math.floor(Math.random() * otherClubs.length)];
        const coachOfferDiv = document.createElement('div');
        coachOfferDiv.className = 'list-item';
        coachOfferDiv.innerHTML = `
            <p><strong>📋 Convite para Treinador (${todayStr}):</strong> A diretoria do <strong>${invitingClub.name}</strong> (Força: ${invitingClub.strength || 75}) convidou você para assumir o comando técnico da equipe!</p>
        `;
        const btnAcceptCoach = document.createElement('button');
        btnAcceptCoach.textContent = 'Aceitar Convite';
        btnAcceptCoach.onclick = () => {
            gameState.team = invitingClub;
            gameState.budget = invitingClub.budget || 50000000;
            gameState.mainRoster = (invitingClub.players || []).map(p => ({ ...p }));
            gameState.baseRoster = [];
            gameState.confidence = 100;
            saveGame();
            modal.close();
            initTela5();
            alert(`Você agora é o novo técnico do ${invitingClub.name}!`);
        };
        const btnRejectCoach = document.createElement('button');
        btnRejectCoach.textContent = 'Recusar';
        btnRejectCoach.onclick = () => {
            coachOfferDiv.innerHTML = `<p>❌ Convite do <strong>${invitingClub.name}</strong> recusado.</p>`;
        };
        coachOfferDiv.appendChild(btnAcceptCoach);
        coachOfferDiv.appendChild(btnRejectCoach);
        listEl.appendChild(coachOfferDiv);
    }

    document.getElementById('btn-close-proposals').onclick = () => modal.close();
    modal.showModal();
}

// ================= FIM DE TEMPORADA (Libertadores + Balanço Financeiro) =================
function openSeasonSummaryModal() {
    initCompetitions();
    const modal = document.getElementById('season-summary-modal');
    const qualEl = document.getElementById('season-qualification');
    const potEl = document.getElementById('season-libertadores-pot');
    const finEl = document.getElementById('season-finance-balance');
    if (!modal || !qualEl || !potEl || !finEl) return;

    const season = gameState.season || 1;
    const clubName = gameState.team ? gameState.team.name : 'Seu Clube';
    const countryName = (gameState.country && gameState.country.name) ? gameState.country.name : 'Brasil';
    const europeanCountries = ['Inglaterra', 'Espanha', 'Itália', 'Alemanha', 'França', 'Portugal', 'Holanda'];
    const isEuropean = europeanCountries.includes(countryName);

    const serieA = sortStandings(gameState.competitions['serie-a'] || []);
    const posIndex = serieA.findIndex(t => t.name === clubName);
    const position = posIndex >= 0 ? posIndex + 1 : 10;
    const wonLeague = position === 1;
    const cb = gameState.competitions['copa-brasil'];
    const wonCopa = cb && cb.champion === clubName;

    let qualificationText = '';
    let inTopContinental = false;
    if (isEuropean) {
        const startYear = 2025 + season;
        const seasonLabel = `${startYear}/${startYear + 1}`;
        if (wonLeague || wonCopa) {
            inTopContinental = true;
            qualificationText = `🏆 <strong>Classificado para a UEFA Champions League!</strong> (${wonLeague ? 'Campeão Nacional (1º lugar)' : 'Campeão da Copa Nacional'})`;
        } else if (position <= 6) {
            qualificationText = `🌍 <strong>Classificado para a UEFA Europa League</strong> (${position}º lugar na liga).`;
        } else {
            qualificationText = `📌 Você terminou em <strong>${position}º lugar</strong>. Na primeira temporada é preciso vencer a liga ou a copa para ir à Champions League.`;
        }
        qualEl.innerHTML = `<p><strong>Temporada Europeia ${seasonLabel} encerrada!</strong> (Virada no meio do ano — Julho)</p><p>${qualificationText}</p>`;

        const uclTeams = [
            ...(inTopContinental ? [clubName] : []),
            'Real Madrid', 'Barcelona', 'Manchester City', 'Arsenal', 'Liverpool',
            'Bayern de Munique', 'PSG', 'Inter de Milão', 'Milan', 'Juventus',
            'Atlético de Madrid', 'Borussia Dortmund', 'Bayer Leverkusen', 'Porto', 'Benfica'
        ];
        const uniqueUclTeams = [...new Set(uclTeams)].slice(0, 16);
        potEl.innerHTML = `
            <h3>🏆 Pote da UEFA Champions League (${startYear + 1}/${startYear + 2})</h3>
            <p>${uniqueUclTeams.map((t, i) => `${i + 1}. <strong>${t}</strong>`).join(' • ')}</p>
        `;
    } else {
        if (wonLeague || wonCopa) {
            inTopContinental = true;
            qualificationText = `🏆 <strong>Classificado para a Copa Libertadores!</strong> (${wonLeague ? 'Campeão Brasileiro (1º lugar)' : 'Campeão da Copa do Brasil'})`;
        } else if (position <= 6) {
            qualificationText = `🌎 <strong>Classificado para a Copa Sul-Americana</strong> (${position}º lugar no Brasileirão).`;
        } else {
            qualificationText = `📌 Você terminou em <strong>${position}º lugar</strong>. Na primeira temporada é preciso vencer o Brasileirão ou a Copa do Brasil para ir à Libertadores.`;
        }
        qualEl.innerHTML = `<p><strong>Temporada ${season} encerrada!</strong></p><p>${qualificationText}</p>`;

        // Pote da Copa Libertadores
        const libTeams = [
            ...(inTopContinental ? [clubName] : []),
            'Flamengo', 'Palmeiras', 'Botafogo', 'Atlético-MG', 'São Paulo', 'Corinthians',
            'River Plate', 'Boca Juniors', 'Peñarol', 'Nacional-URU', 'Colo-Colo', 'Olimpia', 'LDU Quito', 'Atlético Nacional'
        ];
        const uniqueLibTeams = [...new Set(libTeams)].slice(0, 16);
        potEl.innerHTML = `
            <h3>🏆 Pote da Copa Libertadores (Temporada ${season + 1})</h3>
            <p>${uniqueLibTeams.map((t, i) => `${i + 1}. <strong>${t}</strong>`).join(' • ')}</p>
        `;
    }

    // Balanço e Gastos da Equipe
    const monthlyPayroll = (gameState.mainRoster || []).reduce((sum, p) => {
        const str = p.strength || p.overall || 70;
        return sum + (p.salary || Math.round((str * 3200) / 1000) * 1000);
    }, 0);
    const annualSalaries = monthlyPayroll * 12;
    const transferSpent = gameState.transferSpent || 0;
    const stadiums = {
        'Corinthians': { name: 'Neo Química Arena', ticket: 85 },
        'Palmeiras': { name: 'Allianz Parque', ticket: 95 },
        'Flamengo': { name: 'Maracanã', ticket: 90 },
        'Fluminense': { name: 'Maracanã', ticket: 75 },
        'Santos': { name: 'Vila Belmiro', ticket: 70 }
    };
    const stadiumInfo = stadiums[clubName] || { name: `Estádio do ${clubName}`, ticket: 65 };
    const ticketRevenue = stadiumInfo.ticket * 25000 * 19;
    const balance = (gameState.budget || 0) + ticketRevenue - annualSalaries - transferSpent;

    finEl.innerHTML = `
        <h3>💰 Balanço Financeiro da Temporada</h3>
        <p><strong>Estádio:</strong> ${stadiumInfo.name} | <strong>Preço do Ingresso:</strong> R$ ${stadiumInfo.ticket},00</p>
        <p><strong>Receita Estimada de Bilheteria:</strong> R$ ${ticketRevenue.toLocaleString('pt-BR')}</p>
        <p><strong>Gastos com Salários (Anual):</strong> R$ ${annualSalaries.toLocaleString('pt-BR')}</p>
        <p><strong>Gastos com Contratações:</strong> R$ ${transferSpent.toLocaleString('pt-BR')}</p>
        <p><strong>Balanço Final:</strong> R$ ${balance.toLocaleString('pt-BR')}</p>
    `;

    document.getElementById('btn-next-season').onclick = () => {
        gameState.season = season + 1;
        gameState.transferSpent = 0;
        gameState.competitions = null;
        initCompetitions();
        saveGame();
        modal.close();
        initTela5();
        alert(`Bem-vindo à Temporada ${gameState.season}!`);
    };
    document.getElementById('btn-close-season-summary').onclick = () => modal.close();
    modal.showModal();
}
