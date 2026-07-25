import os
import uuid
import aiofiles
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from dotenv import load_dotenv
from groq import Groq
import edge_tts

load_dotenv()

@asynccontextmanager
async def lifespan(app: FastAPI):
    print("✅ Voice agent backend started")
    yield

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["X-Transcript", "X-Reply"],
)

groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))

@app.get("/")
def root():
    return {"status": "Voice agent backend is running ✅"}

@app.post("/transcribe")
async def transcribe(audio: UploadFile = File(...)):

    input_filename = f"temp_input_{uuid.uuid4()}.webm"
    output_filename = f"temp_output_{uuid.uuid4()}.mp3"

    async with aiofiles.open(input_filename, "wb") as f:
        content = await audio.read()
        await f.write(content)

    try:
        with open(input_filename, "rb") as audio_file:
            transcription = groq_client.audio.transcriptions.create(
                file=(input_filename, audio_file.read()),
                model="whisper-large-v3",
                language="en",
                response_format="text"
            )
        transcript_text = transcription.strip()
        print(f"📝 Transcript: {transcript_text}")

        if not transcript_text:
            reply_text = "I didn't catch that. Could you please repeat?"
        else:
            llm_response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "You are a helpful voice assistant. Keep replies concise — 2 to 3 sentences max."},
                    {"role": "user", "content": transcript_text}
                ]
            )
            reply_text = llm_response.choices[0].message.content
            print(f"🤖 Reply: {reply_text}")

        tts = edge_tts.Communicate(text=reply_text, voice="en-US-JennyNeural")
        await tts.save(output_filename)

        # ── Read audio into memory then delete file ──
        async with aiofiles.open(output_filename, "rb") as f:
            audio_bytes = await f.read()

        from fastapi.responses import Response
        return Response(
            content=audio_bytes,
            media_type="audio/mpeg",
            headers={
                "X-Transcript": transcript_text,
                "X-Reply": reply_text,
                "Access-Control-Expose-Headers": "X-Transcript, X-Reply"
            }
        )

    finally:
        if os.path.exists(input_filename):
            os.remove(input_filename)
        if os.path.exists(output_filename):
            os.remove(output_filename)