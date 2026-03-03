# Safetime Agent - Google ADK

Ce projet implémente un agent intelligent utilisant le **Google Agent Development Kit (ADK)**. Il est configuré pour fonctionner localement avec **Ollama** et l'interface de débogage officielle de Google.

## Prérequis

* **Python** >= 3.13
* **uv** (gestionnaire de paquets ultra-rapide)
* **Ollama** installé et en cours d'exécution (avec le modèle `ministral-3:3b`)

---

## Installation rapide

1. **Cloner le dépôt et entrer dans le dossier de l'agent :**
```bash
cd safetime_agent

```


2. **Installer les dépendances et l'ADK avec ses extensions :**
```bash
uv add "google-adk[extensions]"
uv sync

```


*Note : L'extension `[extensions]` est indispensable pour le support de **LiteLLM** et la connexion à Ollama.*

---

## Configuration de l'Agent

Le cœur de l'agent se trouve dans `agent.py`. Assure-toi que l'agent est déclaré comme `root_agent` pour être détecté automatiquement par l'interface web.

```python
from google.adk.agents.llm_agent import Agent
from google.adk.models.lite_llm import LiteLlm

root_agent = Agent(
    model=LiteLlm(model='ollama/ministral-3:3b'), 
    name='safetime_agent',
    instruction="Réponds en français de manière concise."
)

```

---

## Démarrage de l'interface Web

Pour lancer l'interface de développement (Dev UI) et tester ton agent :

### Depuis le dossier `safetime_agent` :

```bash
uv run adk web

```

### Depuis la racine du projet (dossier parent) :

```bash
uv run --project safetime_agent adk web

```

Une fois lancé, accède à l'interface sur : **[http://127.0.0.1:8000](http://127.0.0.1:8000)**.

---

## 🔍 Fonctionnalités de Débogage

L'interface ADK te permet de suivre l'exécution en temps réel :

* **Trace** : Visualise chaque étape du raisonnement de l'agent et les appels au LLM.
* **State** : Observe l'évolution de la mémoire et des variables de session.
* **Artifacts** : Gère les fichiers générés par l'agent au cours de la discussion.

---

## Dépannage rapide

* **Erreur `No module named 'safetime_agent'**` : Nettoie les résidus avec `rm -rf .venv/ build/ *.egg-info` puis relance `uv sync`.
* **L'agent ne répond pas** : Vérifie que `ollama list` affiche bien ton modèle et que le service Ollama est actif.
* **Erreur `ImportError: LiteLLM support requires...**` : Relance `uv add "google-adk[extensions]"`.
