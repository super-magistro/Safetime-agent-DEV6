import requests
import json
import datetime
from google.adk.agents.llm_agent import Agent
from google.adk.models.lite_llm import LiteLlm

# --- 1. CONFIGURATION DU PONT GRAPHQL ---
GRAPHQL_URL = "http://localhost:4000/graphql"

def run_gql(query, variables=None):
    try:
        r = requests.post(GRAPHQL_URL, json={'query': query, 'variables': variables}, timeout=5)
        r.raise_for_status()
        res = r.json()
        if 'errors' in res:
            print(f"❌ Erreur GraphQL : {res['errors'][0]['message']}")
            return {"error": res['errors'][0]['message']}
        return res.get('data', {})
    except Exception as e:
        return {"error": str(e)}

# --- 2. FONCTION UTILITAIRE DE DATE (VERSION ROBUSTE) ---
def format_iso(date_str: str):
    """
    Nettoie et force le format ISO-8601. 
    Gère les cas où l'IA envoie déjà un fuseau horaire (+01:00).
    """
    date_str = date_str.strip().replace(' ', 'T')
    
    try:
        # On essaie de parser la date pour la normaliser proprement
        # Cela gère les '2026-03-01', les '2026-03-01T17:00:00+01:00', etc.
        dt = datetime.datetime.fromisoformat(date_str.replace('Z', '+00:00'))
        # On ressort toujours en format UTC pur pour le serveur Apollo
        return dt.strftime("%Y-%m-%dT%H:%M:%SZ")
    except ValueError:
        # Si le parsing échoue (ex: date incomplète), on tente un formatage manuel simple
        if 'T' not in date_str:
            date_str += "T12:00:00"
        if not any(x in date_str for x in ['Z', '+', '-']):
            date_str += 'Z'
        return date_str

# --- 3. TOOLS ---

def check_conflicts(start_iso: str, duration_hours: float = 1.0):
    """Vérifie si un créneau est libre."""
    s = format_iso(start_iso)
    # Calcul de la fin de l'événement pour le check
    dt = datetime.datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ")
    e = (dt + datetime.timedelta(hours=duration_hours)).strftime("%Y-%m-%dT%H:%M:%SZ")
    
    q = "query Check($s: String!, $e: String!) { checkConflicts(start: $s, end: $e) { level message } }"
    data = run_gql(q, {"s": s, "e": e})
    res = data.get('checkConflicts', {})
    
    if res.get('level') == "none":
        return f"DISPONIBLE : Le créneau commençant à {s} est libre."
    return f"CONFLIT ({res.get('level')}) : {res.get('message')}"

def get_agenda_snapshot(date: str = None):
    """Affiche les rendez-vous d'une journée (YYYY-MM-DD)."""
    d = date if date else datetime.datetime.now().strftime("%Y-%m-%d")
    s, e = f"{d}T00:00:00Z", f"{d}T23:59:59Z"
    
    q = "query Get($s: String!, $e: String!) { events(from: $s, to: $e) { id title start } }"
    data = run_gql(q, {"s": s, "e": e})
    events = data.get('events', [])
    
    if not events: return f"L'agenda est vide pour le {d}."
    res = "\n".join([f"• [{e['id']}] {e['title']} à {e['start'][11:16]}" for e in events])
    return f"Agenda du {d} :\n{res}"

def create_event(title: str, start_iso: str):
    """Crée un événement."""
    s = format_iso(start_iso)
    dt = datetime.datetime.strptime(s, "%Y-%m-%dT%H:%M:%SZ")
    e = (dt + datetime.timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%SZ")

    q = """mutation Create($t: String!, $s: String!, $e: String!, $st: String!) { 
        createEvent(title: $t, start: $s, end: $e, status: $st) { id title } 
    }"""
    res = run_gql(q, {"t": title, "s": s, "e": e, "st": "confirmed"})
    
    if 'createEvent' in res:
        return f"✅ Succès : '{title}' créé (ID: {res['createEvent']['id']})."
    return "❌ Erreur : Impossible de créer l'événement."

def update_event(event_id: str, new_start_iso: str):
    """Déplace un rendez-vous existant."""
    s = format_iso(new_start_iso)
    q = "mutation Update($id: ID!, $s: String!) { updateEvent(id: $id, start: $s) { title start } }"
    res = run_gql(q, {"id": event_id, "s": s})
    
    if 'updateEvent' in res:
        return f"🔄 RDV déplacé avec succès au {s}."
    return f"❌ Erreur lors de la modification du RDV {event_id}."

def delete_event(event_id: str):
    """Supprime un rendez-vous."""
    q = "mutation Delete($id: ID!) { deleteEvent(id: $id) { success } }"
    res = run_gql(q, {"id": event_id})
    if res.get('deleteEvent', {}).get('success'):
        return f"🗑️ RDV [{event_id}] supprimé."
    return "❌ Erreur : ID introuvable."

# --- 4. CONFIGURATION ---

instruction_safetime = f"""
Tu es SAFETIME. Aujourd'hui : {datetime.datetime.now().strftime('%Y-%m-%d')}.
1. TOUJOURS faire 'get_agenda_snapshot' ou 'check_conflicts' avant de créer/modifier.
2. Utilise les IDs pour modifier/supprimer.
3. Sois très concis.
4. Utilise les tools UNE SEULE FOIS.
"""

root_agent = Agent(
    model=LiteLlm(model='ollama/ministral-3:3b'), 
    name='safetime_agent',
    instruction=instruction_safetime,
    tools=[get_agenda_snapshot, check_conflicts, create_event, update_event, delete_event]
)

if __name__ == "__main__":
    print("--- 🤖 SAFETIME Full Agent Mode (Fix Date) ---")
    while True:
        u_input = input("\nDirigeante : ")
        if u_input.lower() in ['exit', 'quit']: break
        try:
            response = root_agent.run(u_input, max_iterations=3)
            print(f"🤖 Agent : {response.content if hasattr(response, 'content') else response}")
        except Exception as e:
            print(f"❌ Erreur : {e}")
