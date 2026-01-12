# Agentic AI Backend

A robust Python/FastAPI backend that serves as the "Intelligence Layer" for the Agentic Workspace. It provides a resilient OpenAI client with streaming support, retry logic, and multimodal capabilities.

## 🏗️ Architecture Overview

```
graph-rag-poc/
├── api/
│   ├── __init__.py
│   └── server.py          # FastAPI server with REST + SSE endpoints
├── src/
│   └── llm_client.py      # Robust OpenAI wrapper with streaming
├── tests/
│   └── test_llm_client.py # Pytest test suite
├── requirements.txt       # Python dependencies
└── .env                   # Environment variables (API keys)
```

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Streaming Responses** | Token-by-token output via Server-Sent Events (SSE) |
| **Retry Logic** | Automatic retries with exponential backoff (Tenacity) |
| **Multimodal Support** | Handle text + images (Base64 encoding) |
| **CORS Enabled** | Pre-configured for frontend communication |
| **Pydantic Validation** | Type-safe request/response models |

## 🚀 Quick Start

### Prerequisites
- Python 3.10+
- OpenAI API Key

### Installation

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd graph-rag-poc
   ```

2. **Create and activate virtual environment**
   ```bash
   python -m venv poc_env
   source poc_env/bin/activate  # On Windows: poc_env\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   # Create .env file in the root directory
   echo "OPENAI_API_KEY=your-api-key-here" > .env
   ```

5. **Run the server**
   ```bash
   python api/server.py
   ```
   
   The server will start at `http://localhost:8000`

## 📡 API Endpoints

### Health Check
```http
GET /health
```
Returns: `{"status": "healthy"}`

### Chat (Non-Streaming)
```http
POST /chat
Content-Type: application/json

{
  "messages": [
    {"role": "user", "content": "Hello!"}
  ],
  "model_name": "gpt-4o-mini",
  "temperature": 0.0
}
```
Returns: `{"role": "assistant", "content": "..."}`

### Chat Stream (SSE)
```http
POST /chat/stream
Content-Type: application/json

{
  "messages": [
    {"role": "user", "content": "Tell me a story"}
  ]
}
```
Returns: Server-Sent Events with tokens
```
data: {"token": "Once"}
data: {"token": " upon"}
data: {"token": " a"}
...
data: {"done": true}
```

## 🔧 Configuration

### LLMConfig Options
| Parameter | Default | Description |
|-----------|---------|-------------|
| `model_name` | `gpt-4o-mini` | OpenAI model to use |
| `temperature` | `0.0` | Creativity (0.0 = deterministic) |
| `max_tokens` | `1000` | Maximum response tokens |
| `json_mode` | `false` | Enforce JSON output |

## 🧪 Testing

```bash
# Activate virtual environment first
source poc_env/bin/activate

# Run tests
pytest tests/ -v
```

## 📁 Key Files

### `src/llm_client.py`
The core LLM wrapper with:
- `generate()` - Single-turn text/image generation
- `generate_from_messages()` - Multi-turn conversation
- `generate_stream()` - Streaming token generation
- Automatic Base64 encoding for local images
- Retry logic with exponential backoff

### `api/server.py`
FastAPI server with:
- `/chat` - Standard request/response
- `/chat/stream` - SSE streaming endpoint
- CORS middleware for frontend integration

## 🛣️ Next Steps & Potential Integrations

### 1. **RAG (Retrieval-Augmented Generation)**
   - Integrate vector databases (Pinecone, Weaviate, ChromaDB)
   - Add document ingestion pipeline
   - Implement semantic search for context retrieval

### 2. **Agent Tools & Function Calling**
   - Add OpenAI function calling support
   - Integrate external APIs (web search, code execution)
   - Build tool registry system

### 3. **Memory & Context Management**
   - Implement conversation summarization
   - Add long-term memory with embeddings
   - Context window optimization

### 4. **Authentication & Multi-tenancy**
   - Add JWT authentication
   - User-specific conversation history
   - Rate limiting per user

### 5. **Observability**
   - Add LangSmith/LangFuse integration
   - Token usage tracking & cost monitoring
   - Request/response logging

### 6. **Graph RAG**
   - Integrate knowledge graphs (Neo4j)
   - Entity extraction & relationship mapping
   - Graph-enhanced retrieval

## 📝 Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `OPENAI_API_KEY` | Yes | Your OpenAI API key |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## 📄 License

MIT License - See LICENSE file for details
