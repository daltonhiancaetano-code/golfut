import re
import json
import random

# Real Teams
serie_a = ["Flamengo", "Palmeiras", "São Paulo", "Corinthians", "Vasco da Gama", "Fluminense", "Botafogo", "Grêmio", "Internacional", "Atlético-MG", "Cruzeiro", "Athletico-PR", "Bahia", "Vitória", "Fortaleza", "Criciúma", "Juventude", "Atlético-GO", "Cuiabá", "Red Bull Bragantino"]
serie_b = ["Santos", "Sport Recife", "América-MG", "Ceará", "Goiás", "Coritiba", "Vila Nova", "Novorizontino", "Mirassol", "Operário-PR", "Avaí", "Amazonas", "CRB", "Ponte Preta", "Botafogo-SP", "Paysandu", "Chapecoense", "Ituano", "Brusque", "Guarani"]
serie_c = ["Náutico", "Figueirense", "Volta Redonda", "São Bernardo", "Ypiranga", "Botafogo-PB", "Athletic", "Ferroviária", "Londrina", "Remo", "Tombense", "CSA", "Confiança", "ABC", "Floresta", "Caxias", "Aparecidense", "Ferroviário", "Sampaio Corrêa", "São José-RS"]
serie_d = ["Santa Cruz", "Campinense", "América-RN", "Treze", "Retrô", "Maringá", "Inter de Limeira", "Água Santa", "Brasil de Pelotas", "Cianorte", "Sergipe", "Itabaiana", "Sousa", "Moto Club", "Altos", "Manaus", "Tocantinópolis", "Porto Velho", "Iguatu", "Trem"]

positions = ["goleiro", "lateral", "lateral", "zagueiro", "zagueiro", "volante", "meio campista", "meio campista", "ponta esquerda", "ponta direita", "centro avante"]

def generate_players(team_id, division):
    players = []
    base_strength = {"A": 75, "B": 68, "C": 62, "D": 55}[division]
    for i, pos in enumerate(positions):
        strength_var = random.randint(-4, 5)
        strength = base_strength + strength_var
        age = random.randint(18, 35)
        value = (strength ** 2) * 100 * {"A": 10, "B": 5, "C": 2, "D": 1}[division]
        
        players.append({
            "id": f"{team_id}_{i+1}",
            "name": f"Jogador {i+1}",
            "position": pos,
            "strength": strength,
            "age": age,
            "value": value,
            "height": round(random.uniform(1.70, 1.95), 2),
            "class": "estrela" if strength > 82 else "normal",
            "status": "main"
        })
    return players

def build_teams_json():
    teams = []
    t_idx = 1
    
    divisions = [("A", serie_a), ("B", serie_b), ("C", serie_c), ("D", serie_d)]
    
    for div, team_list in divisions:
        budget_base = {"A": 80000000, "B": 20000000, "C": 5000000, "D": 1000000}[div]
        for name in team_list:
            team_id = f"t_br_{t_idx}"
            budget = budget_base + random.randint(0, int(budget_base*0.5))
            strength = {"A": 78, "B": 70, "C": 64, "D": 57}[div] + random.randint(-3, 3)
            
            team = {
                "id": team_id,
                "name": name,
                "strength": strength,
                "budget": budget,
                "division": div,
                "players": generate_players(team_id, div)
            }
            teams.append(team)
            t_idx += 1
            
    json_str = json.dumps(teams, ensure_ascii=False, indent=20)
    return json_str

def main():
    teams_json = build_teams_json()
    
    with open('data.js', 'r', encoding='utf-8') as f:
        content = f.read()

    start_marker = '            id: "br",\n            name: "Brasil",\n            teams: ['
    start_idx = content.find(start_marker)
    if start_idx == -1:
        print("Could not find start marker")
        return
        
    array_start_idx = start_idx + len(start_marker) - 1
    
    brace_count = 0
    end_idx = -1
    for i in range(array_start_idx, len(content)):
        if content[i] == '[':
            brace_count += 1
        elif content[i] == ']':
            brace_count -= 1
            if brace_count == 0:
                end_idx = i
                break
                
    if end_idx == -1:
        print("Could not find end of array")
        return

    new_content = content[:array_start_idx] + teams_json + content[end_idx+1:]
    
    with open('data.js', 'w', encoding='utf-8') as f:
        f.write(new_content)
        
    print("data.js successfully updated with 80 Brazilian teams!")

if __name__ == "__main__":
    main()
