import html
from string import Template
import urllib.error
from http.server import BaseHTTPRequestHandler, HTTPServer
from urllib.parse import parse_qs

from client import translate

PAGE_TEMPLATE = Template("""<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Traducteur Darija - Python</title>
  <style>
    * { box-sizing: border-box; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      max-width: 780px;
      margin: 48px auto;
      padding: 0 20px;
      background: #f8fafc;
      color: #0f172a;
    }
    h1 {
      font-size: 1.5rem;
      font-weight: 700;
      margin-bottom: 20px;
      color: #0f172a;
    }
    label {
      display: block;
      font-size: 0.92rem;
      font-weight: 700;
      margin-top: 14px;
      color: #1e293b;
    }
    textarea, select {
      width: 100%;
      margin-top: 8px;
      padding: 12px 14px;
      font-size: 0.98rem;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
      background: #ffffff;
      color: #0f172a;
      font-family: inherit;
    }
    textarea {
      resize: vertical;
      min-height: 96px;
    }
    textarea:focus, select:focus {
      outline: none;
      border-color: #0f766e;
    }
    .btn-row {
      display: flex;
      gap: 12px;
      margin-top: 16px;
    }
    button {
      cursor: pointer;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      font-size: 0.95rem;
      transition: background-color 0.15s ease;
    }
    .btn-primary {
      background: #0f766e;
      color: #ffffff;
      padding: 12px 18px;
      flex: 1;
    }
    .btn-primary:hover {
      background: #115e59;
    }
    .btn-secondary {
      background: #e2e8f0;
      color: #0f172a;
      padding: 12px 18px;
      flex: 1;
    }
    .btn-secondary:hover {
      background: #cbd5e1;
    }
    .btn-secondary.recording {
      background: #fee2e2;
      color: #b91c1c;
      border: 1px solid #fca5a5;
    }
    .btn-small {
      background: #e2e8f0;
      color: #0f172a;
      padding: 7px 14px;
      font-size: 0.85rem;
      border-radius: 8px;
    }
    .btn-small:hover {
      background: #cbd5e1;
    }
    .box {
      margin-top: 24px;
      padding: 20px;
      border-radius: 12px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
    }
    .box-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .audio-controls {
      display: flex;
      gap: 8px;
    }
    .error {
      background: #fef2f2;
      color: #b91c1c;
      border-color: #fecaca;
    }
    .darija {
      font-size: 1.65rem;
      font-weight: 600;
      margin-top: 16px;
      line-height: 1.6;
      color: #0f172a;
      text-align: right;
    }
    .status {
      font-size: 0.86rem;
      color: #475569;
      margin-top: 10px;
      min-height: 20px;
    }
  </style>
</head>
<body>
  <h1>Traducteur vers la Darija (Python)</h1>

  <form id="translateForm" method="POST">
    <input type="hidden" id="autoRead" name="autoRead" value="0" />

    <label for="sourceLang">Langue source :</label>
    <select id="sourceLang" name="sourceLang">
      <option value="English" $sel_en>English</option>
      <option value="French" $sel_fr>French</option>
    </select>

    <label for="text">Texte à traduire :</label>
    <textarea id="text" name="text" rows="3" required>$text_val</textarea>

    <div class="btn-row">
      <button type="button" id="dictateBtn" class="btn-secondary">Dicter (Voice-to-Voice)</button>
      <button type="submit" id="submitBtn" class="btn-primary">Traduire</button>
    </div>
    <div id="voiceStatus" class="status"></div>
  </form>

  $result_block

  <script>
    const formEl = document.getElementById("translateForm");
    const sourceLangEl = document.getElementById("sourceLang");
    const textEl = document.getElementById("text");
    const autoReadEl = document.getElementById("autoRead");
    const dictateBtnEl = document.getElementById("dictateBtn");
    const voiceStatusEl = document.getElementById("voiceStatus");
    const darijaResultEl = document.getElementById("darijaResult");
    const speakBtnEl = document.getElementById("speakBtn");
    const stopBtnEl = document.getElementById("stopBtn");
    const copyBtnEl = document.getElementById("copyBtn");

    function pickVoice(voices) {
      return (
        voices.find((v) => v.lang && v.lang.toLowerCase() === "ar-ma") ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith("ar")) ||
        voices.find((v) => v.default) ||
        voices[0] ||
        null
      );
    }

    function speakDarija(text) {
      const clean = (text || "").trim();
      if (!clean || !("speechSynthesis" in window)) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      const voices = window.speechSynthesis.getVoices();
      const voice = pickVoice(voices);

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang || "ar-MA";
      } else {
        utterance.lang = "ar-MA";
      }
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }

    if (speakBtnEl && darijaResultEl) {
      speakBtnEl.addEventListener("click", () => speakDarija(darijaResultEl.textContent));
    }

    if (stopBtnEl) {
      stopBtnEl.addEventListener("click", () => {
        if ("speechSynthesis" in window) window.speechSynthesis.cancel();
      });
    }

    if (copyBtnEl && darijaResultEl) {
      copyBtnEl.addEventListener("click", async () => {
        await navigator.clipboard.writeText(darijaResultEl.textContent.trim());
        voiceStatusEl.textContent = "Traduction copiée.";
      });
    }

    const shouldAutoRead = $auto_read_js;
    if (shouldAutoRead && darijaResultEl) {
      window.addEventListener("load", () => {
        setTimeout(() => speakDarija(darijaResultEl.textContent), 250);
      });
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;

    if (!SpeechRecognition) {
      dictateBtnEl.disabled = true;
      dictateBtnEl.textContent = "Micro non supporté";
    } else {
      dictateBtnEl.addEventListener("click", () => {
        if (isListening && recognition) {
          recognition.stop();
          return;
        }

        recognition = new SpeechRecognition();
        recognition.lang = sourceLangEl.value === "French" ? "fr-FR" : "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        isListening = true;
        dictateBtnEl.classList.add("recording");
        dictateBtnEl.textContent = "Arrêter l'écoute";
        voiceStatusEl.textContent = "Parlez maintenant...";

        recognition.onresult = (event) => {
          const transcript = (event.results?.[0]?.[0]?.transcript || "").trim();
          if (transcript) {
            textEl.value = transcript;
            autoReadEl.value = "1";
            voiceStatusEl.textContent = "Traduction en cours...";
            formEl.submit();
          }
        };

        recognition.onerror = (event) => {
          if (event.error === "not-allowed") {
            voiceStatusEl.textContent = "Accès micro refusé : autorisez le microphone pour 127.0.0.1:8001.";
          } else if (event.error !== "no-speech" && event.error !== "aborted") {
            voiceStatusEl.textContent = "Erreur micro : " + event.error;
          } else {
            voiceStatusEl.textContent = "";
          }
        };

        recognition.onend = () => {
          isListening = false;
          dictateBtnEl.classList.remove("recording");
          dictateBtnEl.textContent = "Dicter (Voice-to-Voice)";
        };

        recognition.start();
      });
    }
  </script>
</body>
</html>
""")


class Handler(BaseHTTPRequestHandler):
    def _render(
        self,
        text="Where is the supermarket?",
        source_lang="English",
        result_block="",
        auto_read=False,
        status=200,
    ):
        page = PAGE_TEMPLATE.safe_substitute(
            sel_en="selected" if source_lang == "English" else "",
            sel_fr="selected" if source_lang == "French" else "",
            text_val=html.escape(text),
            result_block=result_block,
            auto_read_js="true" if auto_read else "false",
        ).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(page)))
        self.end_headers()
        self.wfile.write(page)

    def do_GET(self):
        self._render()

    def do_POST(self):
        length = int(self.headers.get("Content-Length", "0"))
        params = parse_qs(self.rfile.read(length).decode("utf-8"))
        text = params.get("text", [""])[0].strip()
        source_lang = params.get("sourceLang", ["English"])[0]
        auto_read = params.get("autoRead", ["0"])[0] == "1"

        try:
            data = translate(text, source_lang)
            translated = html.escape(str(data.get("translatedText", data)))
            block = (
                '<div class="box">'
                '<div class="box-header">'
                "<strong>Résultat en Darija :</strong>"
                '<div class="audio-controls">'
                '<button type="button" id="speakBtn" class="btn-small">Écouter</button>'
                '<button type="button" id="stopBtn" class="btn-small">Stop</button>'
                '<button type="button" id="copyBtn" class="btn-small">Copier</button>'
                "</div>"
                "</div>"
                f'<div id="darijaResult" class="darija" dir="auto">{translated}</div></div>'
            )
            self._render(text, source_lang, block, auto_read=auto_read, status=200)
        except urllib.error.HTTPError as exc:
            err = html.escape(exc.read().decode("utf-8", errors="replace"))
            block = f'<div class="box error">Erreur HTTP {exc.code} : {err}</div>'
            self._render(text, source_lang, block, auto_read=False, status=200)
        except Exception as exc:
            block = f'<div class="box error">Erreur : {html.escape(str(exc))}</div>'
            self._render(text, source_lang, block, auto_read=False, status=200)

    def log_message(self, fmt, *args):
        return


if __name__ == "__main__":
    server = HTTPServer(("127.0.0.1", 8001), Handler)
    print("Serveur Python démarré sur http://127.0.0.1:8001")
    server.serve_forever()