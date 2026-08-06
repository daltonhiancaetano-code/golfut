import re
import json
import random

# Real Teams - Argentina
arg_serie_a = ["Boca Juniors", "River Plate", "Racing", "Independiente", "San Lorenzo", "Estudiantes", "Vélez Sarsfield", "Rosario Central", "Newell's Old Boys", "Talleres", "Lanús", "Argentinos Juniors", "Huracán", "Gimnasia", "Banfield", "Defensa y Justicia", "Godoy Cruz", "Belgrano", "Unión", "Platense"]
arg_serie_b = ["San Martín (T)", "San Martín (SJ)", "Quilmes", "Ferro Carril Oeste", "Chacarita Juniors", "Nueva Chicago", "All Boys", "Patronato", "Arsenal de Sarandí", "Colón", "Aldosivi", "Atlético Rafaela", "San Telmo", "Defensores de Belgrano", "Deportivo Morón", "Temperley", "Almirante Brown", "Atlanta", "Estudiantes (BA)", "Chaco For Ever"]

# Real Teams - Portugal
por_serie_a = ["Benfica", "Porto", "Sporting", "Braga", "Vitória de Guimarães", "Boavista", "Famalicão", "Arouca", "Casa Pia", "Gil Vicente", "Estoril", "Rio Ave", "Farense", "Portimonense", "Estrela da Amadora", "Moreirense", "Chaves", "Vizela", "Nacional", "Santa Clara"]
por_serie_b = ["Marítimo", "Paços de Ferreira", "Penafiel", "Tondela", "Mafra", "Académico de Viseu", "Leiria", "Torreense", "Feirense", "Oliveirense", "Leixões", "Porto B", "Benfica B", "Belenenses", "Alverca", "Felgueiras", "Varzim", "Académica", "Vitória Setúbal", "Salgueiros"]


positions = ["goleiro", "lateral", "lateral", "zagueiro", "zagueiro", "volante", "meio campista", "meio campista", "ponta esquerda", "ponta direita", "centro avante"]

def generate_players(team_id, division, country):
    players = []
    
    if country == "ar":
        base_strength = {"A": 76, "B": 66}[division]
        val_mult = {"A": 10, "B": 2}[division]
    else:
        base_strength = {"A": 77, "B": 67}[division]
        val_mult = {"A": 11, "B": 3}[division]

    for i, pos in enumerate(positions):
        strength_var = random.randint(-4, 5)
        strength = base_strength + strength_var
        age = random.randint(18, 35)
        value = (strength ** 2) * 100 * val_mult
        
        players.append({
            "id": f"{team_id}_{i+1}",
            "name": f"Jogador {i+1}" if country == "por" else f"Jugador {i+1}",
            "position": pos,
            "strength": strength,
            "age": age,
            "value": value,
            "height": round(random.uniform(1.70, 1.95), 2),
            "class": "estrela" if strength > 82 else "normal",
            "status": "main"
        })
    return players

def build_teams_json(country):
    teams = []
    t_idx = 1
    
    if country == "ar":
        divisions = [("A", arg_serie_a), ("B", arg_serie_b)]
        budget_a = 60000000
        budget_b = 8000000
        str_a = 77
        str_b = 68
    else:
        divisions = [("A", por_serie_a), ("B", por_serie_b)]
        budget_a = 65000000
        budget_b = 9000000
        str_a = 78
        str_b = 69
    
    for div, team_list in divisions:
        budget_base = budget_a if div == "A" else budget_b
        for name in team_list:
            team_id = f"t_{country}_{t_idx}"
            budget = budget_base + random.randint(0, int(budget_base*0.5))
            strength = (str_a if div == "A" else str_b) + random.randint(-4, 4)
            
            team = {
                "id": team_id,
                "name": name,
                "strength": strength,
                "budget": budget,
                "division": div,
                "players": generate_players(team_id, div, country)
            }
            teams.append(team)
            t_idx += 1
            
    json_str = json.dumps(teams, ensure_ascii=False, indent=20)
    return json_str

def replace_in_content(content, country_id, teams_json):
    if country_id == "ar":
        start_marker = '            id: "ar",\n            name: "Argentina",\n            teams: ['
    else:
        start_marker = '            id: "pt",\n            name: "Portugal",\n            teams: ['
        
    start_idx = content.find(start_marker)
    if start_idx == -1:
        print(f"Could not find start marker for {country_id}")
        return content
        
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
        print(f"Could not find end of array for {country_id}")
        return content

    new_content = content[:array_start_idx] + teams_json + content[end_idx+1:]
    return new_content

def main():
    with open('data.js', 'r', encoding='utf-8') as f:
        content = f.read()

    # Argentina
    content = replace_in_content(content, "ar", build_teams_json("ar"))
    # Portugal
    content = replace_in_content(content, "pt", build_teams_json("pt"))
    
    with open('data.js', 'w', encoding='utf-8') as f:
        f.write(content)
        
    print("data.js successfully updated with Argentina and Portugal teams!")

if __name__ == "__main__":
    main()
