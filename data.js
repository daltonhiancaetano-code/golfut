// data.js - Banco de Dados Mockado para Gooooooollll Fut

const gameDatabase = {
    editions: ["2026", "2025", "2024", "2023"],
    countries: [
        {
            id: "br",
            name: "Brasil",
            teams: [
                {
                    id: "t_fla", name: "Flamengo", strength: 85, budget: 150000000,
                    players: [
                        { id: "p1", name: "Goleiro A", position: "goleiro", strength: 80, age: 28, value: 5000000, height: 1.90, class: "normal", status: "main" },
                        { id: "p2", name: "Lateral D A", position: "lateral", strength: 78, age: 25, value: 3000000, height: 1.75, class: "normal", status: "main" },
                        { id: "p3", name: "Lateral E A", position: "lateral", strength: 77, age: 24, value: 2500000, height: 1.76, class: "normal", status: "main" },
                        { id: "p4", name: "Zagueiro A", position: "zagueiro", strength: 82, age: 30, value: 4000000, height: 1.88, class: "normal", status: "main" },
                        { id: "p5", name: "Zagueiro B", position: "zagueiro", strength: 81, age: 29, value: 3800000, height: 1.92, class: "normal", status: "main" },
                        { id: "p6", name: "Volante A", position: "volante", strength: 79, age: 22, value: 6000000, height: 1.80, class: "normal", status: "main" },
                        { id: "p7", name: "Meio Campista A", position: "meio campista", strength: 85, age: 27, value: 12000000, height: 1.75, class: "estrela", status: "main" },
                        { id: "p8", name: "Meio Campista B", position: "meio campista", strength: 83, age: 26, value: 9000000, height: 1.78, class: "normal", status: "main" },
                        { id: "p9", name: "Ponta Esquerda A", position: "ponta esquerda", strength: 84, age: 23, value: 15000000, height: 1.74, class: "estrela", status: "main" },
                        { id: "p10", name: "Ponta Direita A", position: "ponta direita", strength: 82, age: 24, value: 11000000, height: 1.77, class: "normal", status: "main" },
                        { id: "p11", name: "Centro Avante A", position: "centro avante", strength: 86, age: 28, value: 20000000, height: 1.85, class: "estrela", status: "main" },
                        { id: "p12", name: "Goleiro Base", position: "goleiro", strength: 60, age: 18, value: 500000, height: 1.88, class: "normal", status: "base" }
                    ]
                },
                {
                    id: "t_pal", name: "Palmeiras", strength: 84, budget: 140000000,
                    players: [
                        { id: "p13", name: "Goleiro P", position: "goleiro", strength: 83, age: 32, value: 4000000, height: 1.92, class: "normal", status: "main" }
                        // Adicionar mais depois...
                    ]
                }
            ]
        },
        {
            id: "ar",
            name: "Argentina",
            teams: [
                {
                    id: "t_boc", name: "Boca Juniors", strength: 80, budget: 80000000,
                    players: []
                }
            ]
        }
    ],
    market: [
        { id: "m1", name: "Atacante Livre", position: "centro avante", strength: 75, age: 30, value: 2000000, height: 1.83, class: "normal", nationality: "Brasil", status: "venda" },
        { id: "m2", name: "Meia Jovem", position: "meio campista", strength: 70, age: 19, value: 1500000, height: 1.75, class: "normal", nationality: "Argentina", status: "emprestimo" },
        { id: "m3", name: "Craque Mundial", position: "ponta esquerda", strength: 92, age: 27, value: 50000000, height: 1.76, class: "estrela", nationality: "França", status: "venda" }
    ]
};
