#!/bin/bash

# --- CONFIGURATION DES CHEMINS ---
ROOT_DIR=$(pwd)
BACKEND_DIR="$ROOT_DIR/safetime_agent"
FRONTEND_DIR="$ROOT_DIR/agenda_app"
GRAPHQL_DIR="$ROOT_DIR/safetime_backend"

echo "Lancement de la stack SafeTime..."

# 1. Nettoyage des ports (évite "Address already in use")
echo "Nettoyage des ports 8001 et 5173..."
fuser -k 8001/tcp 2>/dev/null
fuser -k 5173/tcp 2>/dev/null

# 2. Vérification d'Ollama
echo "Vérification d'Ollama..."
if ! curl -s http://localhost:11434/api/tags > /dev/null; then
    echo "⚠️ Ollama n'est pas lancé. Démarrage d'Ollama..."
    ollama serve &
    sleep 5
fi


echo "Démarrage du Backend (GraphQL) dans $GRAPHQL_DIR..."
cd "$GRAPHQL_DIR" || { echo "❌ Dossier GraphQL introuvable"; exit 1; }
node index.js &
GRAPHQL_PID=$!

# 3. Démarrage du Backend
echo "Démarrage du Backend (FastAPI)..."
cd "$BACKEND_DIR" || { echo "❌ Dossier backend introuvable"; exit 1; }
uv run uvicorn main:app --reload --port 8001 &
BACKEND_PID=$!

# 4. Démarrage du Frontend (Vite)
echo "Démarrage du Frontend (Vite) dans $FRONTEND_DIR..."
cd "$FRONTEND_DIR" || { echo "Dossier frontend introuvable"; exit 1; }
npm run dev &
FRONTEND_PID=$!



# Gestion de l'arrêt (Ctrl+C)
trap "echo -e '\nArrêt des services...'; kill $BACKEND_PID $FRONTEND_PID $GRAPHQL_PID; exit" INT TERM EXIT

echo "Tout est lancé !"
echo "Interface : http://localhost:5173"
echo "Appuie sur Ctrl+C pour tout couper."

# Affiche les logs
wait
