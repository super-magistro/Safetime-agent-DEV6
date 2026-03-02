import requests
import json
import datetime
from google.adk.agents.llm_agent import Agent
from google.adk.models.lite_llm import LiteLlm

# 1. Configuration du Pont GraphQL
GRAPHQL_URL = "http://localhost:4000/"

def run_gql(query, variables=None):
    """Parle au serveur Apollo de manière sécurisée"""
    try:
        response = requests.post(GRAPHQL_URL, json={'query': query, 'variables': variables}, timeout=5)
        response.raise_for_status()
        data = response.json()
        if 'errors' in data:
            return {"error": data['errors'][0]['message']}
        return data.get('data', {})
    except Exception as e:
        return {"error": f"Connexion Apollo échouée : {str(e)}"}

# --- 2. DÉFINITION DES TOOLS (Version Robuste) ---

def get_snapshot(date: str = None):
    """Liste les RDV du jour (YYYY-MM-DD)."""
    d = date if date else "2026-02-24" # Date pivot pour tes tests
    q = """query Get($s: String!, $e: String!) { 
        events(from: $s, to: $e) { id title start is_protected } 
    }"""
    result = run_gql(q, {"s": f"{d}T00:00:00Z", "e": f"{d}T23:59:59Z"})
    
    if "error" in result: return result["error"]
    events = result.get('events', [])
    
    if not events: return f"Agenda vide pour le {d}."
    
    lines = [f"ID:{e['id']} | {e['start'][11:16]} : {e['title']} {'(🔒)' if e.get('is_protected') else ''}" for e in events]
    return f"ÉTAT_AGENDA ({d}) :\n" + "\n".join(lines)

def create_event(title: str, start_iso: str):
    """Crée un RDV. Format date: YYYY-MM-DDTHH:MM:SSZ"""
    # Calcul fin +1h
    dt = datetime.datetime.fromisoformat(start_iso.replace('Z', '+00:00'))
    end_iso = (dt + datetime.timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    
    q = """mutation Create($t: String!, $s: String!, $e: String!, $st: String!) { 
        createEvent(title: $t, start: $s, end: $e, status: $st) { id title } 
    }"""
    result = run_gql(q, {"t": title, "s": start_iso, "e": end_iso, "st": "confirmed"})
    
    if "error" in result: return f"Échec : {result['error']}"
    return f"SUCCÈS : Événement '{title}' créé (ID: {result.get('createEvent', {}).get('id')})."

def update_event(id: str, new_start_iso: str):
    """Déplace un RDV via son ID."""
    q = "mutation Upd($id: ID!, $s: String!) { updateEvent(id: $id, start: $s) { id title } }"
    result = run_gql(q, {"id": id, "s": new_start_iso})
    if "error" in result: return f"Erreur : {result['error']}"
    return f"SUCCÈS : RDV {id} déplacé."

def delete_event(id: str):
    """Supprime un RDV via son ID."""
    q = "mutation Del($id: ID!) { deleteEvent(id: $id) { success } }"
    result = run_gql(q, {"id": id})
    if result.get('deleteEvent', {}).get('success'):
        return f"SUCCÈS : RDV {id} supprimé."
    return "ERREUR : ID introuvable ou protégé."

# --- 3. CONFIGURATION DE L'AGENT ---

instruction_strict = f"""
Tu es un assistant personnel. Aujourd'hui : {datetime.datetime.now().strftime('%Y-%m-%d')}.

RÈGLES DE CONVERSATION :
1. Tu ne dois JAMAIS afficher le nom des fonctions ou du code GraphQL à l'utilisateur.
2. Une fois qu'une action (création, snapshot, etc.) est terminée, traduis le résultat technique en une phrase naturelle et amicale.
   - Exemple : Au lieu de "FAIT: ID 123 créé", dis "C'est noté, j'ai bien ajouté votre rendez-vous dans l'agenda."
3. Sois concis et professionnel.
"""

root_agent = Agent(
    model=LiteLlm(model='ollama/ministral-3:8b', config={'temperature': 0}), 
    name='safetime_agent',
    instruction=instruction_strict,
    tools=[get_snapshot, create_event, update_event, delete_event],
)

if __name__ == "__main__":
    print("--- 🤖 SAFETIME 8B (Snapshot, Check, Create, Update, Delete) ---")
    while True:
        prompt = input("\nDirigeante : ")
        if prompt.lower() in ['exit', 'quit']: break
        # Garder max_iterations=3 pour laisser l'IA vérifier avant d'agir
        res = root_agent.run(prompt, max_iterations=3)
        print(f"🤖 : {res.content if hasattr(res, 'content') else res}")