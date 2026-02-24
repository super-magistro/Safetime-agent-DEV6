import os
import requests  # Souvent déjà installé
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import uvicorn

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    text: str


@app.get("/")
def read_root():
    return {"status": "SafeTime API Direct-Ollama Online"}


@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    print(f"--- Question reçue : {request.text}")
    try:
        # On appelle l'API d'Ollama directement
        url = "http://127.0.0.1:11434/api/chat"
        payload = {
            "model": "ministral-3:3b",
            "messages": [
                {"role": "system", "content": "Tu es l'assistant SafeTime. Réponds courtement."},
                {"role": "user", "content": request.text}
            ],
            "stream": False  # On désactive le stream pour simplifier la réponse
        }

        response = requests.post(url, json=payload)
        response.raise_for_status()  # Vérifie si la requête a réussi

        data = response.json()
        answer = data['message']['content']

        print(f"--- Réponse : {answer}")
        return {"response": answer}

    except Exception as e:
        print(f"ERREUR : {e}")
        return {"response": f"Erreur de connexion à Ollama : {str(e)}"}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8001)