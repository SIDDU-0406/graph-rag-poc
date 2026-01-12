import sys
import os
from typing import List, Dict, Any, Union
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import json

# Ensure the root directory is in the python path so we can import src.llm_client
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from src.llm_client import LLMClient

# --- API Models ---
class ChatMessage(BaseModel):
    role: str  # "user", "assistant", or "system"
    content: Union[str, List[Dict[str, Any]]]

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    model_name: str = "gpt-4o-mini"
    temperature: float = 0.0

# --- App Initialization ---
app = FastAPI(title="Agentic AI Backend")

# Enable CORS so your Next.js app (usually on port 3000) can talk to this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, replace with your frontend URL
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize the LLM Client once when the server starts
llm_client = LLMClient()

@app.get("/health")
def health_check():
    return {"status": "healthy"}

@app.post("/chat")
async def chat_endpoint(request: ChatRequest):
    """
    Receives chat history from the UI, calls the LLM, and returns the response.
    Non-streaming version - waits for complete response.
    """
    try:
        # 1. Convert Pydantic models back to simple dicts for the LLMClient
        history = [msg.model_dump() for msg in request.messages]
        
        # 2. Generate response using your existing logic
        response_text = llm_client.generate_from_messages(history)
        
        return {
            "role": "assistant",
            "content": response_text
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat/stream")
async def chat_stream_endpoint(request: ChatRequest):
    """
    Streaming chat endpoint using Server-Sent Events (SSE).
    Yields tokens one at a time as they arrive from OpenAI.
    """
    
    async def generate_stream():
        try:
            # Convert Pydantic models back to simple dicts
            history = [msg.model_dump() for msg in request.messages]
            
            # Stream tokens from the LLM
            for token in llm_client.generate_stream(history):
                # Format as SSE data event
                yield f"data: {json.dumps({'token': token})}\n\n"
            
            # Signal completion
            yield f"data: {json.dumps({'done': True})}\n\n"
            
        except Exception as e:
            # Send error as SSE event
            yield f"data: {json.dumps({'error': str(e)})}\n\n"
    
    return StreamingResponse(
        generate_stream(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",  # Disable nginx buffering
        }
    )
    
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)