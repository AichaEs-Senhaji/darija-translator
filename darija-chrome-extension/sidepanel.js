const DEFAULT_CONFIG = {
  apiUrl: "http://localhost:8080/api/translator/translate",
  apiUser: "admin",
  apiPass: "darija123"
};

const formEl = document.getElementById("translate-form");
const sourceLangEl = document.getElementById("source-lang");
const sourceTextEl = document.getElementById("source-text");
const recordBtnEl = document.getElementById("record-btn");
const translateBtnEl = document.getElementById("translate-btn");
const statusMsgEl = document.getElementById("status-msg");
const translatedTextEl = document.getElementById("translated-text");
const speakBtnEl = document.getElementById("speak-btn");
const stopAudioBtnEl = document.getElementById("stop-audio-btn");
const copyBtnEl = document.getElementById("copy-btn");

const apiUrlEl = document.getElementById("api-url");
const apiUserEl = document.getElementById("api-user");
const apiPassEl = document.getElementById("api-pass");
const saveConfigBtnEl = document.getElementById("save-config-btn");

let lastHandledTimestamp = 0;
let activeRecognition = null;
let isRecording = false;
let manualStop = false;

function getSpeechRecognitionCtor() {
  if (typeof window === "undefined") return null;
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function mapSourceLangToLocale(sourceLang) {
  if (sourceLang === "French") return "fr-FR";
  if (sourceLang === "Auto") return navigator.language || "en-US";
  return "en-US";
}

function setRecordingState(recording) {
  isRecording = recording;
  recordBtnEl.classList.toggle("recording", recording);
  recordBtnEl.textContent = recording ? "Arrêter audio" : "Enregistrer audio";
}

function updateActionButtons() {
  const hasResult = Boolean(translatedTextEl.textContent && translatedTextEl.textContent.trim());
  const speechAvailable = typeof window !== "undefined" && "speechSynthesis" in window;
  const recognitionAvailable = Boolean(getSpeechRecognitionCtor());

  recordBtnEl.disabled = !recognitionAvailable;
  speakBtnEl.disabled = !hasResult || !speechAvailable;
  stopAudioBtnEl.disabled = !speechAvailable;
  copyBtnEl.disabled = !hasResult;
}

function stopAudio() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

function stopRecording() {
  manualStop = true;
  if (activeRecognition) {
    try {
      activeRecognition.stop();
    } catch (_) {
      // Ignorer si déjà arrêté
    }
    activeRecognition = null;
  }
  setRecordingState(false);
}

function chooseArabicOrFallbackVoice(voices) {
  if (!Array.isArray(voices) || voices.length === 0) return null;

  return (
    voices.find((v) => v.lang && v.lang.toLowerCase() === "ar-ma") ||
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ar")) ||
    voices.find((v) => v.default) ||
    voices[0]
  );
}

function speakDarija(text) {
  const clean = (text || "").trim();
  if (!clean) return;

  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    setStatus("Synthèse vocale non supportée sur ce navigateur.", true);
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(clean);
  const voices = window.speechSynthesis.getVoices();
  const selectedVoice = chooseArabicOrFallbackVoice(voices);

  if (selectedVoice) {
    utterance.voice = selectedVoice;
    utterance.lang = selectedVoice.lang || "ar-MA";
  } else {
    utterance.lang = "ar-MA";
  }

  utterance.rate = 0.95;

  utterance.onend = () => {
    setStatus("Lecture terminée.", false);
  };

  utterance.onerror = (event) => {
    const errType = event?.error ? ` (${event.error})` : "";
    setStatus(`Impossible de lire le texte audio${errType}.`, true);
  };

  setStatus("Lecture audio en cours...", false);
  window.speechSynthesis.speak(utterance);
}

async function getConfig() {
  const data = await chrome.storage.local.get(["apiConfig"]);
  return { ...DEFAULT_CONFIG, ...(data.apiConfig || {}) };
}

async function loadConfigIntoForm() {
  const cfg = await getConfig();
  apiUrlEl.value = cfg.apiUrl;
  apiUserEl.value = cfg.apiUser;
  apiPassEl.value = cfg.apiPass;
}

saveConfigBtnEl.addEventListener("click", async () => {
  const apiConfig = {
    apiUrl: apiUrlEl.value.trim() || DEFAULT_CONFIG.apiUrl,
    apiUser: apiUserEl.value.trim() || DEFAULT_CONFIG.apiUser,
    apiPass: apiPassEl.value || DEFAULT_CONFIG.apiPass
  };
  await chrome.storage.local.set({ apiConfig });
  setStatus("Configuration enregistrée.", false);
});

function setStatus(message, isError) {
  statusMsgEl.textContent = message;
  statusMsgEl.classList.toggle("error", Boolean(isError));
}

async function translateText(text, sourceLang) {
  const trimmed = text.trim();
  if (!trimmed) return;

  stopAudio();
  const cfg = await getConfig();
  const basicToken = btoa(`${cfg.apiUser}:${cfg.apiPass}`);

  translateBtnEl.disabled = true;
  setStatus("Traduction en cours...", false);
  translatedTextEl.textContent = "";
  updateActionButtons();

  try {
    const response = await fetch(cfg.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Basic ${basicToken}`
      },
      body: JSON.stringify({
        text: trimmed,
        sourceLang: sourceLang
      })
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`HTTP ${response.status} : ${errorBody || response.statusText}`);
    }

    const data = await response.json();
    const output = data.translatedText ?? data.translation ?? JSON.stringify(data);
    translatedTextEl.textContent = output;
    setStatus("Traduction terminée.", false);
  } catch (err) {
    setStatus(`Erreur : ${err.message}`, true);
  } finally {
    translateBtnEl.disabled = false;
    updateActionButtons();
  }
}

recordBtnEl.addEventListener("click", () => {
  if (isRecording) {
    stopRecording();
    setStatus("Enregistrement arrêté.", false);
    return;
  }

  const SpeechRecognitionCtor = getSpeechRecognitionCtor();
  if (!SpeechRecognitionCtor) {
    setStatus("Enregistrement audio non supporté dans ce contexte.", true);
    return;
  }

  stopAudio();
  manualStop = false;

  const recognition = new SpeechRecognitionCtor();
  recognition.lang = mapSourceLangToLocale(sourceLangEl.value);
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  activeRecognition = recognition;
  setRecordingState(true);
  setStatus("Écoute en cours... parlez maintenant.", false);

  recognition.onresult = async (event) => {
    const transcript = (event.results?.[0]?.[0]?.transcript || "").trim();
    activeRecognition = null;
    setRecordingState(false);

    if (!transcript) {
      setStatus("Aucune parole détectée.", false);
      return;
    }

    sourceTextEl.value = transcript;
    await translateText(transcript, sourceLangEl.value);
  };

  recognition.onerror = (event) => {
    const code = String(event?.error || "");
    activeRecognition = null;
    setRecordingState(false);

    if (manualStop || code === "no-speech" || code === "aborted") {
      setStatus("", false);
      return;
    }

    if (code === "not-allowed") {
      setStatus(
        "Accès au micro refusé. Autorisez le microphone pour l'extension dans Chrome.",
        true
      );
      return;
    }

    setStatus(`Erreur micro : ${code || "inconnue"}`, true);
  };

  recognition.onend = () => {
    activeRecognition = null;
    setRecordingState(false);
  };

  try {
    recognition.start();
  } catch (err) {
    activeRecognition = null;
    setRecordingState(false);
    setStatus(`Impossible de démarrer le micro : ${err.message}`, true);
  }
});

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  stopRecording();
  await translateText(sourceTextEl.value, sourceLangEl.value);
});

speakBtnEl.addEventListener("click", () => {
  speakDarija(translatedTextEl.textContent);
});

stopAudioBtnEl.addEventListener("click", () => {
  stopAudio();
  setStatus("Lecture arrêtée.", false);
});

copyBtnEl.addEventListener("click", async () => {
  const textToCopy = translatedTextEl.textContent;
  if (!textToCopy) return;
  await navigator.clipboard.writeText(textToCopy);
  setStatus("Traduction copiée dans le presse-papiers.", false);
});

async function checkPendingTranslation() {
  const { pendingTranslation } = await chrome.storage.local.get(["pendingTranslation"]);
  if (
    pendingTranslation &&
    pendingTranslation.text &&
    pendingTranslation.timestamp > lastHandledTimestamp
  ) {
    lastHandledTimestamp = pendingTranslation.timestamp;
    sourceTextEl.value = pendingTranslation.text;
    await translateText(pendingTranslation.text, sourceLangEl.value);
  }
}

chrome.storage.onChanged.addListener((changes, areaName) => {
  if (areaName === "local" && changes.pendingTranslation) {
    checkPendingTranslation();
  }
});

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  window.speechSynthesis.onvoiceschanged = () => {
    updateActionButtons();
  };
}

(async function init() {
  updateActionButtons();
  await loadConfigIntoForm();
  await checkPendingTranslation();
})();