import requests
import json
import datetime
from google.adk.agents.llm_agent import Agent
from google.adk.models.lite_llm import LiteLlm

# --- 1. CONFIGURATION DU PONT GRAPHQL ---
# Assure-toi que ton serveur Apollo tourne sur ce port
GRAPHQL_URL = "http://localhost:4000/graphql"

def run_gql(query, variables=None):
    """Exécute la requête et retourne toujours un dictionnaire, même vide."""
    try:
        r = requests.post(GRAPHQL_URL, json={'query': query, 'variables': variables}, timeout=5)
        r.raise_for_status()
        data = r.json().get('data')
        return data if data else {}
    except Exception as e:
        print(f"❌ Erreur Connection Apollo: {e}")
        return {"error": str(e)}

# --- 2. DÉFINITION DES TOOLS (CORRIGÉS) ---

def get_agenda_snapshot(date_from: str = "2026-02-24T00:00:00Z", date_to: str = "2026-02-24T23:59:59Z"):
    """
    Récupère les événements. 
    Dates au format ISO (ex: 2026-02-24T00:00:00Z)
    """
    f = date_from if date_from else datetime.datetime.now().strftime("%Y-%m-%dT00:00:00Z")
    t = date_to if date_to else datetime.datetime.now().strftime("%Y-%m-%dT23:59:59Z")

    query = """query GetEvents($f: String!, $t: String!) { 
        events(from: $f, to: $t) { title start } 
    }"""
    
    data = run_gql(query, {"f": f, "t": t})
    
    events = data.get('events', [])
    if not events:
        return "Info : Aucun événement n'est enregistré pour ces dates."
    
    res = "Liste : " + ", ".join([f"{e['title']} ({e['start']})" for e in events])
    return res

def check_conflicts(start: str, end: str):
    """Vérifie les conflits avant de créer un RDV. Nécessite start et end (ISO)."""
    query = """query Check($s: String!, $e: String!) { 
        checkConflicts(start: $s, end: $e) { level message conflict_ids } 
    }"""
    result = run_gql(query, {"s": start, "e": end})
    # Au lieu de json.dumps, aide l'IA :
    conflicts = result.get('checkConflicts', {})
    if conflicts.get('level') == "none":
        return "RÉSULTAT : Aucun conflit détecté, le créneau est libre."
    return f"ATTENTION : Conflit détecté ({conflicts.get('level')}). Message : {conflicts.get('message')}"

def create_event(title: str, start: str, end: str = None, status: str = "confirmed"):
    print(f"DEBUG: L'IA appelle create_event pour {title} à {start}")
    """Crée un événement. Nécessite au moins title et start (format ISO)."""
    # Si l'IA n'envoie pas de fin, on ajoute 1h par défaut pour éviter les erreurs Apollo
    if not end:
        start_dt = datetime.datetime.fromisoformat(start.replace('Z', '+00:00'))
        end = (start_dt + datetime.timedelta(hours=1)).isoformat().replace('+00:00', 'Z')

    query = """mutation Create($t: String!, $s: String!, $e: String!, $st: String!) { 
        createEvent(title: $t, start: $s, end: $e, status: $st) { id title start } 
    }"""
    
    result = run_gql(query, {"t": title, "s": start, "e": end, "st": status})
    
    if result and 'createEvent' in result:
        # On renvoie une confirmation textuelle forte
        return f"SUCCÈS : L'événement '{title}' a été créé avec l'ID {result['createEvent']['id']}."
    
    return "ERREUR : Impossible de créer l'événement. Vérifiez les logs serveur."

def update_event(event_id: str, start: str):
    """Déplace un rendez-vous via son ID."""
    query = """mutation Update($id: ID!, $s: String!) { 
        updateEvent(id: $id, start: $s) { id title start } 
    }"""
    result = run_gql(query, {"id": event_id, "s": start})
    return json.dumps(result)

def delete_event(event_id: str):
    """Supprime un rendez-vous via son ID."""
    query = """mutation Delete($id: ID!) { 
        deleteEvent(id: $id) { success } 
    }"""
    result = run_gql(query, {"id": event_id})
    return json.dumps(result)

# --- 3. CONFIGURATION DE L'AGENT ---

# Calcul de la date pour le contexte
now = datetime.datetime.now()
today_str = now.strftime("%A %d %B %Y")

instruction_safetime = f"""
Tu es l'assistant SAFETIME. Aujourd'hui : {today_str}.

RÈGLES DE RÉPONSE :
1. Si l'utilisateur demande l'agenda, appelle 'get_agenda_snapshot'.
2. Dès que tu reçois la réponse de l'outil (même si c'est "vide"), tu DOIS t'arrêter immédiatement.
3. Formule une réponse finale courte en français (ex: "Votre agenda est vide pour aujourd'hui").
4. NE RAPPELLE JAMAIS le même outil deux fois de suite.
"""

root_agent = Agent(
    model=LiteLlm(model='ollama/ministral-3:3b'), 
    name='safetime_agent',
    instruction=instruction_safetime,
    tools=[get_agenda_snapshot, check_conflicts, create_event, update_event, delete_event]
)

# --- 4. BOUCLE DE TEST ---
if __name__ == "__main__":
    print(f"--- Agent SAFETIME prêt ({today_str}) ---")
    while True:
        u_input = input("\nDirigeante : ")
        if u_input.lower() in ['exit', 'quit']: break
        
        print("🧠 Réflexion...")
        try:
            response = root_agent.run(u_input)
            print(f"🤖 Agent : {response}")
        except Exception as e:
            print(f"❌ Erreur Agent : {e}")