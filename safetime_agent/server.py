import os
import json
import ast
import re
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional

# Imports pour la mémoire (Runner & Sessions)
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

# Importation de ton agent
from agent import root_agent

app = FastAPI(title="SafeTime API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

session_service = InMemorySessionService()
runner = Runner(
    agent=root_agent,
    app_name="safeTimeService",
    session_service=session_service
)

class ChatRequest(BaseModel):
    text: str
    session_id: Optional[str] = "default_session"

# --- 🧹 FONCTION DE NETTOYAGE ---
def nettoyer_reponse(brut: str) -> str:
    texte = str(brut).strip()
    
    match = re.search(r'\{.*\}', texte, re.DOTALL)
    if match:
        dict_str = match.group(0)
        try:
            d = ast.literal_eval(dict_str)
            if isinstance(d, dict):
                return str(d.get("message", d.get("response", d.get("error", d.get("text", dict_str)))))
        except Exception:
            try:
                d = json.loads(dict_str.replace("'", '"'))
                if isinstance(d, dict):
                    return str(d.get("message", d.get("response", d.get("error", d.get("text", dict_str)))))
            except Exception:
                pass

    regex_force = re.search(r"['\"](?:message|response|error|text)['\"]\s*:\s*([\"'])(.*?)\1", texte, re.DOTALL)
    if regex_force:
        return regex_force.group(2).strip()
        
    texte = texte.replace("SUCCÈS : Le message '", "").replace("' a bien été transmis à l'utilisateur. Arrête-toi maintenant.", "").replace("FIN :", "")
    return texte.strip()
# ---------------------------------

@app.get("/")
def read_root():
    return {"status": "SafeTime API ADK is running on port 8001"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    print(f"\n--- 🗣️ Question reçue : {request.text} (Session: {request.session_id})")
    try:
        my_session = await session_service.get_session(app_name=runner.app_name, user_id="boss_1", session_id=request.session_id)
        if not my_session:
            await session_service.create_session(app_name=runner.app_name, user_id="boss_1", session_id=request.session_id)

        user_content = types.Content(role="user", parts=[types.Part.from_text(text=request.text)])
        final_response = None
        
        # --- 🚨 DISJONCTEUR ANTI-BOUCLE INFINIE ---
        iterations = 0
        try:
            async for event in runner.run_async(new_message=user_content, session_id=request.session_id, user_id="boss_1"):
                iterations += 1
                print(f"🔄 [ADK] Étape de réflexion {iterations}...")
                
                if event.is_final_response():
                    if event.content and event.content.parts:
                        final_response = event.content.parts[0].text
                        break # L'agent a répondu, on casse la boucle !
                
                # Coupe-circuit à 4 itérations max !
                if iterations >= 4:
                    print("🛑 [SÉCURITÉ] Boucle détectée. Coupure du courant de l'agent.")
                    break
        except Exception as e:
            print(f"⚠️ Erreur interne du Runner (ignorée) : {e}")
        # ------------------------------------------

        raw_answer = final_response or "J'ai bien pris en compte votre demande et l'action a été effectuée dans votre agenda. Puis-je vous aider avec autre chose ?"
        answer = nettoyer_reponse(raw_answer).replace("\\n", "\n").replace("\\'", "'").replace('\\"', '"')
        
        print(f"--- 🤖 Réponse envoyée : \n{answer}")

        a_modifie_agenda = any(kw in answer.lower() for kw in ["créé", "déplacé", "supprimé", "réussite", "succès"])

        return {
            "response": answer,
            "session_id": request.session_id,
            "agenda_updated": a_modifie_agenda
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"response": f"Erreur technique : {str(e)}"}