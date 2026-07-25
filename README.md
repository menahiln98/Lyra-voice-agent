# Lyra — Real-Time Voice AI Agent

> A production-ready voice AI agent that listens to your speech, understands it, and responds back with a natural voice — all in real time.

---

## Overview

Lyra is a full-stack voice AI agent built with a clean separation between frontend and backend. The user speaks into the browser, the speech is transcribed via Whisper, processed by a large language model, and the response is converted back to natural speech using Microsoft's edge-tts — all within seconds.

---

## Architecture

```
Browser (Vercel)
    │
    │  Audio blob (WebM)
    ▼
FastAPI Backend (Railway)
    │
    ├── Whisper via Groq API  →  Speech-to-Text
    ├── Llama 3.3 via Groq API  →  LLM Response
    └── edge-tts (Microsoft)  →  Text-to-Speech
    │
    │  MP3 audio + text headers
    ▼
Browser plays voice response
```

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | HTML, CSS, JavaScript | Browser UI and mic recording |
| Backend | Python, FastAPI | REST API server |
| Speech-to-Text | Whisper Large v3 (via Groq) | Transcribe user audio |
| LLM | Llama 3.3 70B (via Groq) | Generate AI response |
| Text-to-Speech | edge-tts (Microsoft Neural) | Convert reply to audio |
| Frontend Deploy | Vercel | Static site hosting |
| Backend Deploy | Railway | Python server hosting |

---

## Features

- Real-time voice recording in the browser — no extensions needed
- Accurate speech transcription via OpenAI Whisper Large v3
- Intelligent responses powered by Llama 3.3 70B
- Natural-sounding voice replies via Microsoft Neural TTS
- Clean, responsive UI with animated recording states
- Full conversation history displayed in chat bubbles
- 100% free stack — no paid APIs required

---

## Project Structure

```
lyra-voice-agent/
├── index.html          # Frontend UI
├── app.js              # Browser recording + fetch logic
├── style.css           # UI styles (merged into index.html)
├── main.py             # FastAPI backend
├── requirements.txt    # Python dependencies
├── Procfile            # Railway start command
├── railway.json        # Railway deployment config
├── vercel.json         # Vercel static config
└── .gitignore          # Excludes .env and temp files
```

---

## Local Setup

### Prerequisites
- Python 3.10+
- A Groq API key (free at [console.groq.com](https://console.groq.com))

### 1. Clone the repository

```bash
git clone https://github.com/menahiln98/Lyra-voice-agent.git
cd Lyra-voice-agent
```

### 2. Install dependencies

```bash
pip install -r requirements.txt
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
GROQ_API_KEY=your_groq_api_key_here
```

### 4. Run the backend

```bash
python -m uvicorn main:app --reload
```

### 5. Open the frontend

Open `index.html` directly in your browser (double-click it in File Explorer), or use Live Server in VS Code.

---

## Deployment

| Service | Platform | URL |
|---|---|---|
| Frontend | Vercel | [lyra-voice-agent-app.vercel.app](https://lyra-voice-agent-app.vercel.app) |
| Backend | Railway | [lyra-voice-agent-production.up.railway.app](https://lyra-voice-agent-production.up.railway.app) |

### Deploy your own

**Backend (Railway):**
1. Push repo to GitHub
2. Connect repo to [railway.app](https://railway.app)
3. Add `GROQ_API_KEY` in Railway environment variables
4. Generate a domain under Settings → Networking

**Frontend (Vercel):**
1. Connect repo to [vercel.com](https://vercel.com)
2. Deploy — no environment variables needed
3. Update `BACKEND_URL` in `app.js` with your Railway URL

---

## How It Works

1. **User clicks the button** and speaks into the microphone
2. **Browser records audio** using the Web Audio API and packages it as a WebM blob
3. **Audio is sent** via HTTP POST to the FastAPI `/transcribe` endpoint
4. **Whisper transcribes** the audio to text using Groq's hosted Whisper Large v3
5. **Llama generates** a concise, conversational reply
6. **edge-tts converts** the reply to an MP3 audio file using Microsoft Neural voices
7. **Browser receives** the audio and text, plays the voice response, and displays the conversation

---

## API Reference

### `GET /`
Health check endpoint.

**Response:**
```json
{ "status": "Voice agent backend is running ✅" }
```

### `POST /transcribe`
Accepts an audio file and returns an MP3 response with transcript and reply in headers.

**Request:** `multipart/form-data` with `audio` field (WebM audio file)

**Response Headers:**
- `X-Transcript` — the transcribed user speech
- `X-Reply` — the LLM-generated text reply

**Response Body:** MP3 audio of the spoken reply

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `GROQ_API_KEY` | Yes | Your Groq API key for Whisper and Llama |

---

## Acknowledgements

- [Groq](https://groq.com) — ultra-fast inference for Whisper and Llama
- [Meta](https://ai.meta.com) — Llama 3.3 open-source LLM
- [Microsoft](https://azure.microsoft.com/en-us/products/ai-services/text-to-speech) — Neural TTS via edge-tts
- [OpenAI](https://openai.com/research/whisper) — Whisper speech recognition model

---

## Author

**Menahil** — Final Year AI Student, GCU Lahore  
Built as an internship project exploring real-time voice AI pipelines.

---

## License

MIT License — feel free to use, modify, and distribute.
