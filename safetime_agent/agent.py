from google.adk.agents.llm_agent import Agent
from google.adk.models.lite_llm import LiteLlm

# Pas besoin d'import complexe si l'environnement est propre


root_agent = Agent(
    model=LiteLlm(model='ollama/ministral-3:3b'), 
    name='safetime_agent',
    description="Assistant Ministral Local",
    instruction="Réponds en français de manière concise."
)
