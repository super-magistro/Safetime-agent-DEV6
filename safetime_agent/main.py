import uvicorn
# On importe l'application FastAPI depuis le fichier serveur.py
from server import app

if __name__ == "__main__":
    uvicorn.run("serveur:app", host="0.0.0.0", port=8001, reload=True)