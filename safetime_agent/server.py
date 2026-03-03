import os
import json  
import re    
import ast   # NOUVEAU : Le parseur magique qui comprend les simples quotes !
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

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration du Runner et des Sessions
session_service = InMemorySessionService()
runner = Runner(
    agent=root_agent,
    app_name="safeTimeService",
    session_service=session_service
)

class ChatRequest(BaseModel):
    text: str
    session_id: Optional[str] = "default_session"

@app.get("/")
def read_root():
    return {"status": "SafeTime API ADK is running on port 8001"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    print(f"\n--- 🗣️ Question reçue : {request.text} (Session: {request.session_id})")
    try:
        # --- 1. GESTION DE LA SESSION ---
        my_session = await session_service.get_session(
            app_name=runner.app_name,
            user_id="boss_1",
            session_id=request.session_id
        )

        if not my_session:
            print(f"🆕 Création de la session manquante : {request.session_id}")
            await session_service.create_session(
                app_name=runner.app_name,
                user_id="boss_1",
                session_id=request.session_id
            )

        # --- 2. EXÉCUTION DE L'AGENT ---
        user_content = types.Content(
            role="user",
            parts=[types.Part.from_text(text=request.text)]
        )

        final_response = None
        
        async for event in runner.run_async(
            new_message=user_content,
            session_id=request.session_id,
            user_id="boss_1",
        ):
            if event.is_final_response():
                if event.content and event.content.parts:
                    final_response = event.content.parts[0].text

        answer = final_response or "L'agent n'a pas répondu."
        
        # --- 3. 🧹 LE SUPER NETTOYEUR (Filtre anti-code) ---
        try:
            # On cherche tout ce qui ressemble à des accolades { ... }
            match = re.search(r'\{.*\}', answer, re.DOTALL)
            if match:
                data_dict = ast.literal_eval(match.group(0))
                
                # 💡 LA SOLUTION MAGIQUE (Boucle "Poupée Russe")
                extracted = data_dict
                while isinstance(extracted, dict):
                    if "error" in extracted:
                        extracted = extracted["error"]
                    elif "message" in extracted:
                        extracted = extracted["message"]
                    elif "response" in extracted:
                        extracted = extracted["response"]
                    elif "text" in extracted:
                        extracted = extracted["text"]
                    else:
                        extracted = list(extracted.values())[0]
                
                answer = str(extracted) # On a enfin le texte pur !
                
        except Exception:
            pass # Si ce n'est vraiment pas un dictionnaire, on garde le texte normal

        # Nettoyage des résidus des outils 
        answer = answer.replace("SUCCÈS : Le message '", "")
        answer = answer.replace("' a bien été transmis à l'utilisateur. Arrête-toi maintenant.", "")
        answer = answer.replace("FIN :", "")
        # Pour être sûr que React lise bien les sauts de ligne
        answer = answer.replace("\\n", "\n")
        answer = answer.strip()
        # ----------------------------------------------------------------
        # ----------------------------------------------------------------

        print(f"--- 🤖 Réponse propre envoyée à l'UI : {answer}")

        # --- 4. DÉTECTION POUR L'AGENDA ---
        a_modifie_agenda = any(kw in answer.lower() for kw in ["créé", "déplacé", "supprimé", "réussite"])

        return {
            "response": answer,
            "session_id": request.session_id,
            "agenda_updated": a_modifie_agenda
        }

    except Exception as e:
        import traceback
        traceback.print_exc()
        return {"response": f"Désolé, j'ai rencontré une erreur technique : {str(e)}"}