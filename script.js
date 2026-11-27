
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
    sound("success");
    showScreen("happyScreen");

    document.getElementById("systemStatus").textContent =
        "NIGHT COMPLETED — 6:00 AM";
});

// ==========================================
// BOTON NO ESCURRIDIZO
// ==========================================

const noBtn = document.getElementById("noBtn");
const answerArea = document.getElementById("answerArea");
const noMessage = document.getElementById("noMessage");

let escapes = 0;
let noUnlocked = false;

function escapeNoButton() {
    if (noUnlocked) return;

    escapes++;

    if (escapes >= 5) {
        noUnlocked = true;

        noBtn.style.position = "relative";
        noBtn.style.left = "0";
        noBtn.style.top = "0";

        noMessage.textContent =
            "JAJAJA, Bonnie se cansó de correr. También puedes responder que no.";

        sound("error");
        return;
    }

    const maxX = Math.max(0, answerArea.clientWidth - noBtn.offsetWidth);
    const maxY = Math.max(0, answerArea.clientHeight - noBtn.offsetHeight);

    const randomX = Math.random() * maxX - maxX / 2;
    const randomY = Math.random() * maxY - maxY / 2;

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

    noMessage.textContent =
        "Gracias por ser sincera. Tu respuesta será respetada. ❤️";

    sound("click");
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
    noBtn.style.left = "0";
    noBtn.style.top = "0";
    noBtn.style.transform = "none";

    noMessage.textContent = "";

    document.getElementById("systemStatus").textContent =
        "SYSTEM READY";

    showScreen("intro");
});
