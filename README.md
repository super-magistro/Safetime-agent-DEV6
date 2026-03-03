# Safetime-DEV6-EstebanGuy-RomainGuillon-HugoBabin-Y2

Assistant de direction intelligent utilisant un modèle de langage (LLM) local pour la gestion optimisée d'agenda.

## Description

SafeTime est une application web composée d'un **Frontend React** et d'un **Backend FastAPI**. Elle s'appuie sur **Ollama** pour faire tourner le modèle **Ministral-3:3b** localement, garantissant la confidentialité des données de l'utilisateur.

---

## Prérequis

Avant de démarrer, assure-toi d'avoir installé les outils suivants :

* **Ollama** : Pour l'exécution du LLM.
* **Python 3.10+** avec l'outil **uv** : Pour la gestion du Backend.
* **Node.js & npm** : Pour le Frontend React.

---

## Installation rapide

### 1. Configuration du LLM (Ollama)

Télécharge le modèle requis dans ton terminal :

```bash
ollama pull ministral-3:3b

```

### 2. Configuration du Backend

Déplace-toi dans le dossier de l'agent et installe les dépendances :

```bash
cd safetime_agent
uv sync
uv add requests  # Si nécessaire pour la communication directe

```

### 3. Configuration du Frontend

Déplace-toi dans le dossier de l'application et installe les modules Node :

```bash
cd ../agenda_app
npm install

```

---

## Lancement de l'application

### Méthode Automatique (Recommandée)

À la racine du projet, utilise le script fourni pour lancer toute la stack d'un coup :

```bash
chmod +x start_safetime.sh
./start_safetime.sh

```

*Le script gère automatiquement le nettoyage des ports, le lancement d'Ollama, du Backend (port 8001) et du Frontend (port 5173).*

### Méthode Manuelle

Si tu préfères lancer les services séparément :

* **Backend** (depuis `safetime_agent/`) : `uv run uvicorn main:app --reload --port 8001`
* **Frontend** (depuis `agenda_app/`) : `npm run dev`
* **Ollama** : `ollama serve`

---

## Architecture du Projet

```text
.
├── agenda_app/             # Frontend React (Vite) - Port 5173
│   ├── src/
│   └── package.json
├── safetime_agent/         # Backend FastAPI - Port 8001
│   ├── main.py             # Point d'entrée API
│   ├── agent.py            # Configuration de l'agent
│   └── pyproject.toml
└── start_safetime.sh       # Script d'automatisation

```

---

## Points de terminaison (API)

* **GET /** : Vérification du statut du serveur.
* **POST /chat** : Envoi d'un message à l'assistant.
* *Corps de la requête* : `{"text": "ton message"}`

---

## Auteurs

* **Esteban Guy**
* **Romain Guillon**
* **Hugo Babin**
