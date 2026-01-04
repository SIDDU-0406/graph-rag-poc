import pytest
import logging
from src.llm_client import LLMClient, LLMConfig

# --- Configuration ---
# This ensures we see logs even during testing
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@pytest.fixture(scope="module")
def client():
    """
    Setup the LLMClient once for all tests in this module.
    This saves time on initialization.
    """
    return LLMClient()

def test_multi_turn_conversation_text_only(client):
    """
    Validates that the client can handle a conversation history
    without images and maintain context.
    """
    print("\n\n--- Starting Multi-Turn Text Test ---")
    
    # 1. Define the History (The "Context")
    # Scenario: The user asks a riddle, the assistant answers, user asks for explanation.
    messages = [
        {"role": "system", "content": "You are a witty riddle master."},
        {"role": "user", "content": "I speak without a mouth and hear without ears. I have no body, but I come alive with wind. What am I?"},
        {"role": "assistant", "content": "You are an Echo."},
        {"role": "user", "content": "Explain why that is the answer in one short sentence."}
    ]

    # 2. Call the new method
    response = client.generate_from_messages(
        messages, 
        config=LLMConfig(temperature=0.7) # Slightly creative
    )

    # 3. Validation (The "Test")
    print(f"User Question: {messages[-1]['content']}")
    print(f"Model Answer: {response}")

    # Assertions ensure the code actually worked
    assert response is not None
    assert len(response) > 0
    assert isinstance(response, str)
    # Check if the model actually followed instructions (simple heuristic)
    assert "wind" in response.lower() or "sound" in response.lower() or "voice" in response.lower()

def test_system_prompt_adherence(client):
    """
    Quick check to ensure system prompts are respected.
    """
    messages = [
        {"role": "system", "content": "You are a robot that only speaks in JSON."},
        {"role": "user", "content": "Hello, how are you?"}
    ]
    
    response = client.generate_from_messages(
        messages,
        config=LLMConfig(json_mode=True)
    )
    
    print(f"\nJSON Response: {response}")
    assert "{" in response and "}" in response