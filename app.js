const BACKEND_URL = "https://lyra-voice-agent-production.up.railway.app";

const recordBtn = document.getElementById("recordBtn");
const status = document.getElementById("status");
const chatBox = document.getElementById("chatBox");
const bottom = document.getElementById("bottom");

let mediaRecorder;
let audioChunks = [];
let isRecording = false;

const MIC_ICON = `<svg width="15" height="15" viewBox="0 0 15 15" fill="none">
  <rect x="4.5" y="1" width="6" height="8.5" rx="3" fill="white"/>
  <path d="M2 7.5a5.5 5.5 0 0 0 11 0" stroke="white" stroke-width="1.4" stroke-linecap="round"/>
  <line x1="7.5" y1="13" x2="7.5" y2="15" stroke="white" stroke-width="1.4" stroke-linecap="round"/>
</svg> Hold to Talk`;

const BARS = `<div class="bars"><div class="bar"></div><div class="bar"></div><div class="bar"></div><div class="bar"></div></div> Release to Send`;

const SPINNER = `<div class="spinner"></div> Thinking…`;

recordBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    if (!isRecording) {
        await startRecording();
    } else {
        await stopRecording();
    }
});

async function startRecording() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        mediaRecorder = new MediaRecorder(stream);
        audioChunks = [];

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) audioChunks.push(e.data);
        };

        mediaRecorder.start(100);
        isRecording = true;
        recordBtn.classList.add("recording");
        recordBtn.innerHTML = BARS;
        status.textContent = "⏺ Listening…";

    } catch (err) {
        status.textContent = "❌ Mic access denied.";
        console.error(err);
    }
}

async function stopRecording() {
    if (!mediaRecorder) return;
    isRecording = false;
    recordBtn.classList.remove("recording");
    recordBtn.innerHTML = SPINNER;
    status.textContent = "✦ Thinking…";

    mediaRecorder.stop();
    mediaRecorder.stream.getTracks().forEach(track => track.stop());

    mediaRecorder.onstop = async () => {
        const blob = new Blob(audioChunks, { type: "audio/webm" });
        await sendToBackend(blob);
    };
}

function addMessage(role, text) {
    // Remove thinking dots if present
    const thinking = document.getElementById("thinking");
    if (thinking) thinking.remove();

    const row = document.createElement("div");
    row.className = `msg-row ${role}`;

    if (role === "agent") {
        row.innerHTML = `
            <div class="avatar agent-av">✦</div>
            <div class="bubble agent">${text}</div>
        `;
    } else {
        row.innerHTML = `
            <div class="bubble user">${text}</div>
            <div class="avatar user-av">🙂</div>
        `;
    }

    chatBox.insertBefore(row, bottom);
    bottom.scrollIntoView({ behavior: "smooth" });
}

function showThinking() {
    const row = document.createElement("div");
    row.className = "msg-row agent";
    row.id = "thinking";
    row.innerHTML = `
        <div class="avatar agent-av">✦</div>
        <div class="bubble agent">
            <div class="dots">
                <div class="dot"></div>
                <div class="dot"></div>
                <div class="dot"></div>
            </div>
        </div>
    `;
    chatBox.insertBefore(row, bottom);
    bottom.scrollIntoView({ behavior: "smooth" });
}

async function sendToBackend(blob) {
    showThinking();
    try {
        const formData = new FormData();
        formData.append("audio", blob, "recording.webm");

        const response = await fetch(`${BACKEND_URL}/transcribe`, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            status.textContent = "❌ Backend error: " + response.status;
            recordBtn.innerHTML = MIC_ICON;
            return;
        }

        const transcript = response.headers.get("X-Transcript") || "";
        const reply = response.headers.get("X-Reply") || "";

        const arrayBuffer = await response.arrayBuffer();

        // Show messages
        addMessage("user", transcript || "(empty)");
        addMessage("agent", reply || "(empty)");

        // Play audio
        const audioBlob = new Blob([arrayBuffer], { type: "audio/mpeg" });
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);

        audio.play().catch(() => {
            status.textContent = "🔊 Click anywhere to hear reply";
            document.body.addEventListener("click", () => audio.play(), { once: true });
        });

        status.textContent = "✦ Ready — hold the button to speak";
        recordBtn.innerHTML = MIC_ICON;

    } catch (err) {
        console.error("ERROR:", err);
        status.textContent = "❌ " + err.message;
        recordBtn.innerHTML = MIC_ICON;
        const thinking = document.getElementById("thinking");
        if (thinking) thinking.remove();
    }
}