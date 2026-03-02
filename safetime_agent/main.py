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
        # On utilise root_agent.run() au lieu d'un appel direct à Ollama.
        # C'est ici que la magie ADK opère (Tools + LLM)
        response = root_agent.run(request.text, max_iterations=3)
        
        # Récupération du texte final généré par l'agent
        answer = response.content if hasattr(response, 'content') else str(response)
        
        print(f"--- ✅ Réponse Agent : {answer}")
        return {"response": answer}

    except Exception as e:
        print(f"❌ ERREUR AGENT : {e}")
        return {"response": f"L'agent a rencontré un problème : {str(e)}"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)