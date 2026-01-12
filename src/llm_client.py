import os
import base64
import logging
import copy
from typing import Optional, Union, Dict, Any, List, Generator
from pathlib import Path

# Third-party imports for resilience and validation
import openai
from dotenv import load_dotenv
from tenacity import (
    retry,
    stop_after_attempt,
    wait_exponential,
    retry_if_exception_type,
)
from pydantic import BaseModel, Field

# Load environment variables
load_dotenv()

# Configure Logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s - %(levelname)s - %(message)s")
logger = logging.getLogger(__name__)

class LLMConfig(BaseModel):
    """Configuration for LLM generation."""
    model_name: str = Field(default="gpt-4o-mini", description="The model to use")
    temperature: float = Field(default=0.0, description="Creativity level (0.0 = deterministic)")
    max_tokens: int = Field(default=1000, description="Max tokens for response")
    json_mode: bool = Field(default=False, description="Whether to enforce JSON output")

class LLMClient:
    """
    A robust, reusable client for interacting with OpenAI models.
    Handles text, images, retries, error logging, and streaming.
    """

    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or os.getenv("OPENAI_API_KEY")
        if not self.api_key:
            raise ValueError("OpenAI API key must be provided either as an argument or via the OPENAI_API_KEY environment variable.")
        
        self.client = openai.OpenAI(api_key=self.api_key)

    @staticmethod
    def _encode_image(image_source: Union[str, Path]) -> str:
        """
        Encodes a local image to Base64 or verifies a URL.
        
        Args:
            image_source: Path to local file or URL string.
        """

        # If it's a URL, return as is (logic can be expanded to validate URL)
        if str(image_source).startswith(("http://", "https://")):
            return str(image_source)

        # If local file, encode to base64
        image_path = Path(image_source)
        if not image_path.exists():
            raise FileNotFoundError(f"Image not found at {image_path}")
            
        with open(image_path, "rb") as image_file:
            encoded_string = base64.b64encode(image_file.read()).decode("utf-8")
            return f"data:image/jpeg;base64,{encoded_string}"
        
    def _process_message_content(self, messages: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Deep scans messages for local image paths and encodes them to Base64.
        This allows you to pass local paths directly in the 'messages' list.
        """

        # Deep copy to avoid modifying the user's original list in place
        processed_messages = copy.deepcopy(messages)

        for message in processed_messages:
            content = message.get("content")

            # If content is a list (Multimodal format), scan for images

            if isinstance(content, list):
                for item in content:

                    if item.get("type") == "image_url":

                        url_field = item.get("image_url", {}).get("url")
                        if url_field:
                            # Auto-encode local paths if found
                            item["image_url"]["url"] = self._encode_image(url_field)

        return processed_messages
    
    @retry(
            stop=stop_after_attempt(3),
            wait = wait_exponential(multiplier=1, min=2, max=10),
            retry = retry_if_exception_type((openai.APIConnectionError, openai.RateLimitError)),
            reraise = True
    )
    def _execute_call(self, messages: List[Dict[str, Any]], config: LLMConfig) -> str:
        """
        The core execution engine. Handles the API call, logging, and retries.
        """

        params = {
            "model": config.model_name,
            "messages": messages,
            "temperature": config.temperature,
            "max_tokens": config.max_tokens,
        }

        if config.json_mode:
            params["response_format"] = {"type": "json_object"}

        try:
            logger.info(f"Sending request to {config.model_name} | Messages: {len(messages)}")

            response = self.client.chat.completions.create(**params)

            # Log usage for cost tracking
            usage = response.usage
            logger.info(f"Usage: {usage.prompt_tokens} in, {usage.completion_tokens} out. Total: {usage.total_tokens}")

            return response.choices[0].message.content or ""
        
        except openai.APIError as e:
            logger.error(f"OpenAI API Error: {e}")
            raise

    def generate_stream(
        self, 
        messages: List[Dict[str, Any]], 
        config: Optional[LLMConfig] = None
    ) -> Generator[str, None, None]:
        """
        Generates a streaming response from messages.
        Yields tokens one at a time as they arrive from OpenAI.
        
        Args:
            messages: List of message dicts (Standard OpenAI format).
            config: Configuration overrides.
            
        Yields:
            str: Each token/chunk as it arrives.
        """
        cfg = config or LLMConfig()
        
        # Pre-process messages to handle any local images
        ready_messages = self._process_message_content(messages)
        
        params = {
            "model": cfg.model_name,
            "messages": ready_messages,
            "temperature": cfg.temperature,
            "max_tokens": cfg.max_tokens,
            "stream": True,  # Enable streaming
        }
        
        try:
            logger.info(f"Streaming request to {cfg.model_name} | Messages: {len(messages)}")
            
            stream = self.client.chat.completions.create(**params)
            
            for chunk in stream:
                if chunk.choices[0].delta.content is not None:
                    yield chunk.choices[0].delta.content
                    
        except openai.APIError as e:
            logger.error(f"OpenAI API Error during streaming: {e}")
            raise

    def generate_from_messages(
        self, 
        messages: List[Dict[str, Any]], 
        config: Optional[LLMConfig] = None
    ) -> str:
        """
        Generates a response from a full history of messages.
        Auto-encodes any local image paths found within the message history.
        
        Args:
            messages: List of message dicts (Standard OpenAI format).
            config: Configuration overrides.
        """
        cfg = config or LLMConfig()
        
        # Pre-process messages to handle any local images hidden in the history
        ready_messages = self._process_message_content(messages)
        
        return self._execute_call(ready_messages, cfg)

    def generate(
        self, 
        prompt: str, 
        system_message: str = "You are a helpful AI assistant.",
        image_source: Optional[Union[str, Path]] = None,
        config: Optional[LLMConfig] = None
    ) -> str:
        """
        Convenience wrapper for single-turn interactions.
        Constructs the message list and calls generate_from_messages.
        """
        user_content: List[Dict[str, Any]] = [{"type": "text", "text": prompt}]

        if image_source:
            # We just pass the path; _process_message_content will handle the encoding later
            user_content.append({
                "type": "image_url",
                "image_url": {"url": str(image_source)}
            })

        messages = [
            {"role": "system", "content": system_message},
            {"role": "user", "content": user_content}
        ]
        
        return self.generate_from_messages(messages, config)

## --- STANDALONE TEST BLOCK ---
if __name__ == "__main__":

    llm = LLMClient()

    # Example 1: Standard History (Chatbot style)
    print("--- Testing Message History ---")
    chat_history = [
        {"role": "system", "content": "You are a math tutor."},
        {"role": "user", "content": "What is the square root of 144?"},
        {"role": "assistant", "content": "The square root of 144 is 12."},
        {"role": "user", "content": "Great, now what is that divided by 2?"}
    ]
    response = llm.generate_from_messages(chat_history)
    print(f"Response: {response}\n")

    # Example 2: Test Streaming
    print("--- Testing Streaming ---")
    stream_history = [
        {"role": "system", "content": "You are a helpful assistant."},
        {"role": "user", "content": "Count from 1 to 10 slowly."}
    ]
    print("Streaming: ", end="", flush=True)
    for token in llm.generate_stream(stream_history):
        print(token, end="", flush=True)
    print("\n")