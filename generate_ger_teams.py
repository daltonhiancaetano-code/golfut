import re
import json
import random

# Real Teams
bundesliga = ["Bayer Leverkusen", "VfB Stuttgart", "Bayern Munich", "RB Leipzig", "Borussia Dortmund", "Eintracht Frankfurt", "TSG Hoffenheim", "Heidenheim", "Werder Bremen", "SC Freiburg", "FC Augsburg", "VfL Wolfsburg", "Mainz 05", "Borussia Mönchengladbach", "Union Berlin", "VfL Bochum", "FC St. Pauli", "Holstein Kiel", "FC Köln", "Darmstadt 98"]
bundesliga_2 = ["Schalke 04", "Hamburger SV", "Hertha BSC", "Fortuna Düsseldorf", "Hannover 96", "Karlsruher SC", "Greuther Fürth", "SC Paderborn", "SV Elversberg", "FC Nürnberg", "Kaiserslautern", "1. FC Magdeburg", "Eintracht Braunschweig", "Hansa Rostock", "Wehen Wiesbaden", "VfL Osnabrück", "Preußen Münster", "Jahn Regensburg", "Arminia Bielefeld", "1860 Munich"]

positions = ["goleiro", "lateral", "lateral", "zagueiro", "zagueiro", "volante", "meio campista", "meio campista", "ponta esquerda", "ponta direita", "centro avante"]

def generate_players(team_id, division):
    players = []
    base_strength = {"A": 80, "B": 71}[division]
    for i, pos in enumerate(positions):
        strength_var = random.randint(-4, 5)
        strength = base_strength + strength_var
        age = random.randint(18, 35)
        value = (strength ** 2) * 150 * {"A": 18, "B": 4}[division]
        
        players.append({
            "id": f"{team_id}_{i+1}",
            "name": f"Spieler {i+1}",
            "position": pos,
            "strength": strength,
            "age": age,
            "value": value,
            "height": round(random.uniform(1.70, 1.95), 2),
            "class": "estrela" if strength > 85 else "normal",
            "status": "main"
        })
    return players

def build_teams_json():
    teams = []
    t_idx = 1
    
    divisions = [("A", bundesliga), ("B", bundesliga_2)]
    
    for div, team_list in divisions:
        budget_base = {"A": 160000000, "B": 28000000}[div]
        for name in team_list:
            team_id = f"t_de_{t_idx}"
            budget = budget_base + random.randint(0, int(budget_base*0.5))
            strength = {"A": 83, "B": 72}[div] + random.randint(-4, 4)
            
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

    start_marker = '            id: "de",\n            name: "Alemanha",\n            teams: ['
    start_idx = content.find(start_marker)
    if start_idx == -1:
        print("Could not find start marker for Germany")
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
        
    print("data.js successfully updated with 40 German teams!")

if __name__ == "__main__":
    main()
