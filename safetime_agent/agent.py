import requests
import datetime
from google.adk.agents.llm_agent import Agent
from google.adk.models.lite_llm import LiteLlm

GRAPHQL_URL = "http://localhost:4000/graphql"

def run_gql(query, variables=None):
    try:
        response = requests.post(GRAPHQL_URL, json={'query': query, 'variables': variables}, timeout=5)
        response.raise_for_status()
        data = response.json()
        if 'errors' in data:
            return {"error": data['errors'][0]['message']}
        return data.get('data', {})
    except Exception as e:
        return {"error": f"Erreur serveur : {str(e)}"}

# --- TOOLS ---
# (Keep your existing tools exactly as they are)

def get_snapshot(date: str = None):
    d = date if date else "2026-03-03"
    q = "query Get($s: String!, $e: String!) { events(from: $s, to: $e) { id title start is_protected } }"
    res = run_gql(q, {"s": f"{d}T00:00:00Z", "e": f"{d}T23:59:59Z"})
    if "error" in res: return res["error"]
    events = res.get('events', [])
    if not events: return f"L'agenda est vide pour le {d}."
    lines = [f"ID:{e['id']} | {e['start'][11:16]} : {e['title']}" for e in events]
    return "CONTENU_ACTUEL :\n" + "\n".join(lines)

def check_conflicts(start_iso: str):
    dt = datetime.datetime.fromisoformat(start_iso.replace('Z', '+00:00'))
    end_iso = (dt + datetime.timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    q = "query Chk($s: String!, $e: String!) { checkConflicts(start: $s, end: $e) { level message } }"
    res = run_gql(q, {"s": start_iso, "e": end_iso})
    data = res.get('checkConflicts', {})
    return f"VÉRIFICATION : {data.get('level')} - {data.get('message')}"

def create_event(title: str, start_iso: str):
    dt = datetime.datetime.fromisoformat(start_iso.replace('Z', '+00:00'))
    end_iso = (dt + datetime.timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    q = """mutation Cre($t: String!, $s: String!, $e: String!) { 
        createEvent(title: $t, start: $s, end: $e, status: "confirmed") { id } 
    }"""
    res = run_gql(q, {"t": title, "s": start_iso, "e": end_iso})
    if "error" in res: return f"ERREUR : {res['error']}"
    return f"RÉUSSITE : RDV créé (ID {res.get('createEvent', {}).get('id')})."

def update_event(id: str, new_start_iso: str):
    q = "mutation Upd($id: ID!, $s: String!) { updateEvent(id: $id, start: $s) { id } }"
    res = run_gql(q, {"id": id, "s": new_start_iso})
    if "error" in res: return f"ERREUR : {res['error']}"
    return "RÉUSSITE : Le rendez-vous a été déplacé."

def delete_event(id: str):
    q = "mutation Del($id: ID!) { deleteEvent(id: $id) { success } }"
    res = run_gql(q, {"id": id})
    if res.get('deleteEvent', {}).get('success'):
        return "RÉUSSITE : Le rendez-vous a été supprimé."
    return "ERREUR : ID introuvable."

# --- AGENT ---

def response(message: str):
    """Utilise cet outil UNIQUEMENT pour envoyer ta réponse finale en texte à l'utilisateur."""
    # Cet outil ne fait rien d'autre que de renvoyer le texte, 
    # mais il empêche le serveur ADK de crasher !
    return f"SUCCÈS : Le message '{message}' a bien été transmis à l'utilisateur. Arrête-toi maintenant."

# 2. L'INSTRUCTION
instruction_finale = f"""
Tu es l'assistant personnel de la dirigeante. Date : {datetime.datetime.now().strftime('%Y-%m-%d')}.
Ton rôle est de consulter ou modifier l'agenda.

RÈGLE VITALE :
Quand tu as terminé tes actions avec l'agenda, tu DOIS utiliser l'outil 'response' pour formuler ta phrase finale à l'utilisateur.
"""

# 3. L'AGENT
root_agent = Agent(
    model=LiteLlm(model='ollama/ministral-3:8b', config={'temperature': 0.1}), 
    name='Assistant',
    instruction=instruction_finale,
    # 4. ON AJOUTE 'response' DANS LA LISTE DES OUTILS !
    tools=[get_snapshot, check_conflicts, create_event, update_event, delete_event, response],
)

if __name__ == "__main__":
    print("--- 🤖 SAFETIME 8B (Terminal Actif) ---")
    while True:
        prompt = input("\nDirigeante : ")
        if prompt.lower() in ['exit', 'quit']: break
        try:
            res = root_agent.run(prompt, max_iterations=4)
            print(f"🤖 Assistant : {res.content if hasattr(res, 'content') else res}")
        except Exception as e:
            print(f"❌ Erreur : {e}")