
// ==========================================
// FIVE NIGHTS AT LOVE
// Sistema principal
// ==========================================

const screens = document.querySelectorAll(".screen");

function showScreen(id) {
    screens.forEach(screen => screen.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    sound("click");
}

// ==========================================
// SISTEMA DE SONIDO
// ==========================================

let audioContext = null;
let soundEnabled = true;

function initAudio() {
    if (!audioContext) {
        audioContext = new (
            window.AudioContext || window.webkitAudioContext
        )();
    }

    if (audioContext.state === "suspended") {
        audioContext.resume();
    }
}

function tone(frequency, duration, volume = 0.07, type = "sine") {
    if (!soundEnabled || !audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(
        frequency,
        audioContext.currentTime
    );

    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
}

function sound(effect) {
    if (!audioContext || !soundEnabled) return;

    switch (effect) {
        case "click":
            tone(700, 0.07, 0.04, "square");
            break;

        case "camera":
            tone(120, 0.12, 0.08, "sawtooth");
            setTimeout(() => tone(650, 0.08, 0.03), 80);
            break;

        case "error":
            tone(180, 0.25, 0.07, "sawtooth");
            break;

        case "success":
            tone(523, 0.18, 0.06);
            setTimeout(() => tone(659, 0.18, 0.06), 160);
            setTimeout(() => tone(784, 0.4, 0.07), 320);
            break;

        case "static":
            tone(90, 0.3, 0.05, "sawtooth");
            break;
    }
}

// ==========================================
// INICIO
// ==========================================

const startBtn = document.getElementById("startBtn");

startBtn.addEventListener("click", () => {
    initAudio();
    sound("success");
    showScreen("bonnieScreen");
});

// ==========================================
// BONNIE
// ==========================================

const dialogue = [
    "Hola... ¿sigues ahí?",
    "Tranquila, no tienes que asustarte.",
    "No estoy aquí para darte un susto.",
    "Bueno... en realidad sí tengo algo que decirte.",
    "Pero antes, necesito que revises las cámaras."
];

let dialogueIndex = 0;

document.getElementById("continueBtn").addEventListener("click", () => {
    dialogueIndex++;

    if (dialogueIndex < dialogue.length) {
        document.getElementById("introText").textContent =
            dialogue[dialogueIndex];

        sound("click");
    } else {
        showScreen("cameraScreen");
        sound("static");
    }
});

// ==========================================
// CAMARAS DE SEGURIDAD
// ==========================================

const cameras = [
    {
        name: "CAM 01 — SHOW STAGE",
        message: "BONNIE HAS LEFT THE STAGE",
        hint: "Parece que Bonnie se ha movido..."
    },
    {
        name: "CAM 02 — DINING AREA",
        message: "SOMETHING IS WAITING FOR YOU",
        hint: "Hay un mensaje escondido en algún lugar..."
    },
    {
        name: "CAM 03 — EAST HALL",
        message: "I HAVE SOMETHING TO TELL YOU",
        hint: "Bonnie parece querer hablar contigo."
    }
];

let cameraSelected = false;

const cameraButtons = document.querySelectorAll(".cam-btn");

cameraButtons.forEach(button => {
    button.addEventListener("click", () => {
        const index = Number(button.dataset.camera);
        const camera = cameras[index];

        cameraButtons.forEach(btn => btn.classList.remove("selected"));
        button.classList.add("selected");

        document.getElementById("cameraLabel").textContent = camera.name;
        document.getElementById("cameraMessage").textContent = camera.message;
        document.getElementById("cameraHint").textContent = camera.hint;

        sound("camera");

        if (index === 2) {
            cameraSelected = true;
            document.getElementById("cameraContinue").disabled = false;
        }
    });
});

document.getElementById("cameraContinue").addEventListener("click", () => {
    if (!cameraSelected) return;

    showScreen("letterScreen");
    sound("success");
});

// ==========================================
// DECLARACION
// ==========================================

document.getElementById("questionBtn").addEventListener("click", () => {
    showScreen("questionScreen");
    sound("success");
});

// ==========================================
// RESPUESTA SI
// ==========================================

document.getElementById("yesBtn").addEventListener("click", () => {
    selectedAnswer = "SÍ";
    document.getElementById("responseTitle").textContent = "¡Qué alegría! ❤️";
    document.getElementById("selectedAnswerText").textContent =
        "Has elegido SÍ. Bonnie tiene algo más que preguntarte...";
    document.getElementById("saveStatus").textContent = "";
    document.getElementById("personalMessage").value = "";
    sound("success");
    showScreen("responseScreen");
});

// ==========================================
// BOTON NO ESCURRIDIZO
// ==========================================

const noBtn = document.getElementById("noBtn");
const answerArea = document.getElementById("answerArea");
const noZone = document.getElementById("noZone");
const noMessage = document.getElementById("noMessage");

let escapes = 0;
let noUnlocked = false;
let selectedAnswer = null;

function resetNoButtonPosition() {
    noBtn.style.position = "absolute";
    noBtn.style.left = "50%";
    noBtn.style.top = "50%";
    noBtn.style.transform = "translate(-50%, -50%)";
}

function escapeNoButton() {
    if (noUnlocked) return;

    escapes++;

    if (escapes >= 5) {
        noUnlocked = true;
        noBtn.style.position = "relative";
        noBtn.style.left = "auto";
        noBtn.style.top = "auto";
        noBtn.style.transform = "none";

        noMessage.textContent =
            "JAJAJA, Bonnie se cansó de correr. También puedes responder que no.";

        sound("error");
        return;
    }

    // El botón solo se mueve dentro de su propia zona.
    // Esta zona es independiente del botón SÍ, así que nunca lo cubrirá.
    const maxX = Math.max(0, (noZone.clientWidth - noBtn.offsetWidth) / 2);
    const maxY = Math.max(0, (noZone.clientHeight - noBtn.offsetHeight) / 2);
    const randomX = (Math.random() * 2 - 1) * maxX;
    const randomY = (Math.random() * 2 - 1) * maxY;

    noBtn.style.position = "absolute";
    noBtn.style.left = "50%";
    noBtn.style.top = "50%";
    noBtn.style.transform =
        `translate(calc(-50% + ${randomX}px), calc(-50% + ${randomY}px))`;

    noMessage.textContent = "¡Bonnie no quiere que te vayas!";
    sound("error");
}

noBtn.addEventListener("pointerenter", escapeNoButton);

noBtn.addEventListener("click", () => {
    if (!noUnlocked) {
        escapeNoButton();
        return;
    }

    selectedAnswer = "NO";
    document.getElementById("responseTitle").textContent = "Gracias por responder";
    document.getElementById("selectedAnswerText").textContent =
        "Has elegido NO. Gracias por ser sincera. Tu respuesta será respetada. ❤️";
    document.getElementById("saveStatus").textContent = "";
    document.getElementById("personalMessage").value = "";
    sound("click");
    showScreen("responseScreen");
});

// ==========================================
// GUARDAR RESPUESTA EN GOOGLE SHEETS
// ==========================================

// Después de publicar el proyecto de Apps Script como aplicación web,
// pega aquí la URL que termina en /exec.
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycby8OBM6fP_3brBdkREZwCvGz9AoYRc7TVbIsQQaShTYFqGbjHlsCCvJFlhvtZT6c1w/exec";

document.getElementById("sendResponseBtn").addEventListener("click", async () => {
    const sendButton = document.getElementById("sendResponseBtn");
    const status = document.getElementById("saveStatus");
    const message = document.getElementById("personalMessage").value.trim();

    if (!selectedAnswer) {
        status.textContent = "No se pudo identificar tu respuesta. Vuelve a intentarlo.";
        return;
    }

    if (!GOOGLE_SCRIPT_URL.startsWith("https://script.google.com/macros/s/")) {
        status.textContent = "Falta configurar la conexión de Google Sheets.";
        return;
    }

    sendButton.disabled = true;
    sendButton.textContent = "ENVIANDO...";
    status.textContent = "Transmitiendo respuesta...";

    const payload = {
        respuesta: selectedAnswer,
        mensaje: message,
        fecha: new Date().toISOString()
    };

    try {
        // no-cors evita el bloqueo CORS típico de Apps Script.
        // El navegador no permite leer la respuesta del servidor en este modo.
        await fetch(GOOGLE_SCRIPT_URL, {
            method: "POST",
            mode: "no-cors",
            headers: {
                "Content-Type": "text/plain;charset=utf-8"
            },
            body: JSON.stringify(payload)
        });

        status.textContent =
            "Solicitud enviada. Gracias por dejar tu respuesta. ❤️";

        if (selectedAnswer === "SÍ") {
            document.getElementById("systemStatus").textContent =
                "NIGHT COMPLETED — 6:00 AM";
            setTimeout(() => showScreen("happyScreen"), 1200);
        } else {
            status.textContent =
                "Respuesta enviada. Gracias por tu sinceridad. ❤️";
            sendButton.textContent = "RESPUESTA ENVIADA";
        }
    } catch (error) {
        status.textContent =
            "No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.";
        sendButton.disabled = false;
        sendButton.textContent = "REINTENTAR ENVÍO";
    }
});

// ==========================================
// REINICIAR
// ==========================================

document.getElementById("restartBtn").addEventListener("click", () => {
    dialogueIndex = 0;
    cameraSelected = false;
    escapes = 0;
    noUnlocked = false;

    document.getElementById("introText").textContent =
        "Hola... ¿sigues ahí?";

    document.getElementById("cameraContinue").disabled = true;

    cameraButtons.forEach(btn => btn.classList.remove("selected"));

    noBtn.style.position = "relative";
    noBtn.style.left = "auto";
    noBtn.style.top = "auto";
    noBtn.style.transform = "none";
    selectedAnswer = null;
    document.getElementById("personalMessage").value = "";
    document.getElementById("saveStatus").textContent = "";
    document.getElementById("sendResponseBtn").disabled = false;
    document.getElementById("sendResponseBtn").textContent = "ENVIAR RESPUESTA";

    noMessage.textContent = ""; 

    document.getElementById("systemStatus").textContent =
        "SYSTEM READY";

    showScreen("intro");
});
