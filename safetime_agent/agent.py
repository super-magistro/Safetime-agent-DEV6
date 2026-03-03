import requests
import datetime
from google.adk import Agent 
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

# --- TOOLS (Avec mode d'emploi pour l'IA !) ---

def get_snapshot(date: str = None):
    """
    Affiche les événements de l'agenda pour une date donnée.
    - date: format YYYY-MM-DD (ex: 2026-03-04). Si vide, prend la date du jour.
    """
    d = date if date else "2026-03-03"
    q = "query Get($s: String!, $e: String!) { events(from: $s, to: $e) { id title start is_protected } }"
    res = run_gql(q, {"s": f"{d}T00:00:00Z", "e": f"{d}T23:59:59Z"})
    if "error" in res: return res["error"]
    events = res.get('events', [])
    if not events: return f"L'agenda est vide pour le {d}."
    lines = [f"ID:{e['id']} | {e['start'][11:16]} : {e['title']}" for e in events]
    return "CONTENU_ACTUEL :\n" + "\n".join(lines)

def check_conflicts(start_iso: str):
    """
    Vérifie s'il y a un conflit dans l'agenda avant de créer un rendez-vous.
    - start_iso: Date et heure exactes au format ISO (ex: 2026-03-04T13:00:00Z).
    """
    dt = datetime.datetime.fromisoformat(start_iso.replace('Z', '+00:00'))
    end_iso = (dt + datetime.timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    q = "query Chk($s: String!, $e: String!) { checkConflicts(start: $s, end: $e) { level message } }"
    res = run_gql(q, {"s": start_iso, "e": end_iso})
    data = res.get('checkConflicts', {})
    return f"VÉRIFICATION : {data.get('level')} - {data.get('message')}"

def create_event(title: str, start_iso: str):
    """
    Crée un nouveau rendez-vous dans l'agenda.
    - title: Le nom du rendez-vous (ex: 'Déjeuner Tasty Crousty').
    - start_iso: La date et l'heure au format ISO (ex: 2026-03-04T13:00:00Z).
    """
    dt = datetime.datetime.fromisoformat(start_iso.replace('Z', '+00:00'))
    end_iso = (dt + datetime.timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    q = """mutation Cre($t: String!, $s: String!, $e: String!) { 
        createEvent(title: $t, start: $s, end: $e, status: "confirmed") { id } 
    }"""
    res = run_gql(q, {"t": title, "s": start_iso, "e": end_iso})
    if "error" in res: return f"ERREUR : {res['error']}"
    return f"RÉUSSITE : RDV créé (ID {res.get('createEvent', {}).get('id')})."

def update_event(id: str, new_start_iso: str):
    """
    Déplace un rendez-vous existant à une nouvelle heure.
    - id: L'identifiant unique du rendez-vous.
    - new_start_iso: La nouvelle date et heure (ex: 2026-03-04T15:00:00Z).
    """
    q = "mutation Upd($id: ID!, $s: String!) { updateEvent(id: $id, start: $s) { id } }"
    res = run_gql(q, {"id": id, "s": new_start_iso})
    if "error" in res: return f"ERREUR : {res['error']}"
    return "RÉUSSITE : Le rendez-vous a été déplacé."

def delete_event(id: str):
    """
    Supprime ou annule un rendez-vous de l'agenda.
    - id: L'identifiant unique du rendez-vous.
    """
    q = "mutation Del($id: ID!) { deleteEvent(id: $id) { success } }"
    res = run_gql(q, {"id": id})
    if res.get('deleteEvent', {}).get('success'):
        return "RÉUSSITE : Le rendez-vous a été supprimé."
    return "ERREUR : ID introuvable."

def final_response(message: str):
    """
    Utilise cet outil UNIQUEMENT pour répondre à l'utilisateur une fois tes actions terminées.
    - message: Une belle phrase complète et naturelle en français. (Ex: 'J'ai bien créé votre rendez-vous à 13h.'). Ne donne jamais juste une date.
    """
    return message

# --- AGENT ---
# On renforce l'instruction pour forcer l'IA à faire de belles phrases
instruction_finale = f"""
Tu es l'assistant personnel de la dirigeante. 
Date d'aujourd'hui : {datetime.datetime.now().strftime('%Y-%m-%d')}.
Ton rôle est de gérer l'agenda.
RÈGLE ABSOLUE 1 : Si on te demande de créer un RDV, appelle l'outil 'create_event'.
RÈGLE ABSOLUE 2 : Une fois tes actions terminées, tu DOIS appeler l'outil 'final_response' en formulant une phrase complète et polie pour informer l'utilisateur de ce que tu as fait.
"""

root_agent = Agent(
    # 💡 AJOUT CRUCIAL : "ollama_chat/" au lieu de "ollama/"
    model=LiteLlm(model='ollama_chat/ministral-3:8b', config={'temperature': 0.1}), 
    name='Assistant',
    instruction=instruction_finale,
    tools=[get_snapshot, check_conflicts, create_event, update_event, delete_event, final_response],
)