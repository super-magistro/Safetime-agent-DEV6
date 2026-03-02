import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

# IMPORTATION DE TON AGENT (Assure-toi que ton fichier s'appelle agent.py)
from agent import root_agent 

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], # Ton port Vite/React
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    text: str

@app.get("/")
def read_root():
    return {"status": "SafeTime Agent (ADK + GraphQL) Online"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    print(f"--- 🚀 Demande à l'Agent : {request.text}")
    try:
        full_response = ""
        
        # run_live est un générateur asynchrone (async for)
        # Il envoie les morceaux de réponse au fur et à mesure
        async for chunk in root_agent.run_live(request.text):
            # Selon la structure de l'ADK, le texte est souvent dans chunk.content
            if hasattr(chunk, 'content'):
                full_response += chunk.content
            else:
                # Si c'est directement une string
                full_response += str(chunk)
        
        print(f"--- ✅ Réponse Finale : {full_response}")
        return {"response": full_response}

    except Exception as e:
        print(f"❌ ERREUR : {e}")
        return {"response": f"Erreur technique : {str(e)}"}
    
if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)