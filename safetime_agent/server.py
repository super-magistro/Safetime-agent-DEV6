import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import litellm  # Utilise la passerelle universelle
import uvicorn

app = FastAPI()

# 1. Configuration CORS mise à jour pour le port 5173 de React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 2. Configuration Ollama (Local)
# On définit l'URL locale pour être sûr que le serveur est trouvé
os.environ["OLLAMA_API_BASE"] = "http://127.0.0.1:11434"

class ChatRequest(BaseModel):
    text: str

@app.get("/")
def read_root():
    return {"status": "SafeTime API is running on port 8001", "model": "ministral-3:3b"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    print(f"--- Question reçue : {request.text}")
    try:
        # On appelle Ollama avec le format standard
        # On utilise 'ministral-3:3b' car c'est le nom exact vu dans ton 'ollama list'
        response = litellm.completion(
            model="ollama/ministral-3:3b",
            messages=[
                {"role": "system", "content": "Tu es l'assistant de direction SafeTime. Réponds courtement en français."},
                {"role": "user", "content": request.text}
            ],
            api_base="http://127.0.0.1:11434"
        )

        answer = response.choices[0].message.content
        print(f"--- Réponse : {answer}")
        return {"response": answer}

    except Exception as e:
        print(f"ERREUR : {e}")
        return {"response": f"Désolé, j'ai rencontré une erreur technique : {str(e)}"}

if __name__ == "__main__":
    # Lancement sur le port 8001 comme tu le souhaites
    uvicorn.run(app, host="0.0.0.0", port=8001)
