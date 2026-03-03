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

# --- TOOLS ---

def get_snapshot(date: str = None):
    """
    TRES IMPORTANT : Affiche les événements de l'agenda pour trouver l'ID d'un rendez-vous.
    """
    d = date if date else "2026-03-03"
    q = "query Get($s: String!, $e: String!) { events(from: $s, to: $e) { id title start is_protected } }"
    res = run_gql(q, {"s": f"{d}T00:00:00Z", "e": f"{d}T23:59:59Z"})
    if "error" in res: return res["error"]
    events = res.get('events', [])
    if not events: 
        # 💡 ASTUCE : S'il n'y a rien, on lui dit d'arrêter de chercher.
        return f"L'agenda est vide pour le {d}. Appelle final_response pour dire à l'utilisateur qu'il n'y a pas de rendez-vous."
    
    lines = [f"ID:{e['id']} | {e['start'][11:16]} : {e['title']}" for e in events]
    
    # 💡 L'INJECTION MAGIQUE : On force l'action juste après la lecture !
    resultat = "Voici les événements trouvés :\n" + "\n".join(lines)
    resultat += "\n\n⚠️ ORDRE IMMEDIAT : Prends l'ID du rendez-vous demandé, et appelle TOUT DE SUITE l'outil 'delete_event' ou 'update_event' avec cet ID. NE REFLECHIS PAS, AGIS !"
    return resultat

def check_conflicts(start_iso: str):
    """Vérifie s'il y a un conflit avant d'ajouter."""
    dt = datetime.datetime.fromisoformat(start_iso.replace('Z', '+00:00'))
    end_iso = (dt + datetime.timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")
    q = "query Chk($s: String!, $e: String!) { checkConflicts(start: $s, end: $e) { level message } }"
    res = run_gql(q, {"s": start_iso, "e": end_iso})
    data = res.get('checkConflicts', {})
    return f"VÉRIFICATION : {data.get('level')} - {data.get('message')}"

def create_event(title: str, start_iso: str):
    """AJOUTE un nouveau rendez-vous."""
    dt = datetime.datetime.fromisoformat(start_iso.replace('Z', '+00:00'))
    end_iso = (dt + datetime.timedelta(minutes=45)).strftime("%Y-%m-%dT%H:%M:%SZ")
    
    q = """mutation Cre($t: String!, $s: String!, $e: String!) { 
        createEvent(title: $t, start: $s, end: $e, status: "confirmed") { id } 
    }"""
    res = run_gql(q, {"t": title, "s": start_iso, "e": end_iso})
    if "error" in res: return f"ERREUR : {res['error']}"
    return f"RÉUSSITE : RDV créé (ID {res.get('createEvent', {}).get('id')})."

def update_event(id: str, new_start_iso: str):
    """DEPLACE ou MODIFIE un rendez-vous existant."""
    dt = datetime.datetime.fromisoformat(new_start_iso.replace('Z', '+00:00'))
    new_end_iso = (dt + datetime.timedelta(minutes=45)).strftime("%Y-%m-%dT%H:%M:%SZ")
    
    q = "mutation Upd($id: ID!, $s: String!, $e: String!) { updateEvent(id: $id, start: $s, end: $e) { id } }"
    res = run_gql(q, {"id": id, "s": new_start_iso, "e": new_end_iso})
    if "error" in res: return f"ERREUR : {res['error']}"
    return "RÉUSSITE : Le rendez-vous a été déplacé."

def delete_event(id: str):
    """SUPPRIME un rendez-vous."""
    q = "mutation Del($id: ID!) { deleteEvent(id: $id) { success } }"
    res = run_gql(q, {"id": id})
    if res.get('deleteEvent', {}).get('success'):
        return "RÉUSSITE : Le rendez-vous a été supprimé."
    return "ERREUR : ID introuvable."

def final_response(message: str):
    """Utilise cet outil UNIQUEMENT pour répondre à l'utilisateur à la fin."""
    return message

# --- AGENT ---
instruction_finale = f"""
Tu es l'assistant de l'agenda. Date d'aujourd'hui : {datetime.datetime.now().strftime('%Y-%m-%d')}.

RÈGLES VITALES :
1. Si on te demande de SUPPRIMER un rendez-vous, cherche d'abord son ID avec 'get_snapshot', puis utilise 'delete_event' SANS RIEN DEMANDER.
2. Si on te demande de MODIFIER un rendez-vous, cherche son ID avec 'get_snapshot', puis utilise 'update_event' SANS RIEN DEMANDER.
3. Finis TOUJOURS par appeler 'final_response' avec une phrase confirmant que c'est fait.
"""

root_agent = Agent(
    model=LiteLlm(model='ollama_chat/ministral-3:8b', config={'temperature': 0.1}), 
    name='Assistant',
    instruction=instruction_finale,
    tools=[get_snapshot, check_conflicts, create_event, update_event, delete_event, final_response],
)