<?php
$url = 'http://localhost:8080/api/translator/translate';
$username = 'admin';
$password = 'darija123';

$text = $_POST['text'] ?? 'Where is the market?';
$sourceLang = $_POST['sourceLang'] ?? 'English';
$autoRead = ($_POST['autoRead'] ?? '0') === '1';
$result = null;
$error = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $payload = json_encode([
        'text' => trim($text),
        'sourceLang' => $sourceLang
    ], JSON_UNESCAPED_UNICODE);

    $ch = curl_init($url);
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Accept: application/json',
        ],
        CURLOPT_USERPWD => $username . ':' . $password,
        CURLOPT_POSTFIELDS => $payload,
        CURLOPT_TIMEOUT => 30,
    ]);

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);

    if ($response === false) {
        $error = 'Erreur cURL : ' . curl_error($ch);
    } elseif ($httpCode < 200 || $httpCode >= 300) {
        $error = "Erreur HTTP $httpCode : $response";
    } else {
        $data = json_decode($response, true);
        $result = $data['translatedText'] ?? $response;
    }

    curl_close($ch);
}
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Traducteur Darija - PHP (Audio & Voix)</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, -apple-system, sans-serif; max-width: 620px; margin: 40px auto; padding: 0 16px; background: #f8fafc; color: #0f172a; }
    h1 { font-size: 1.4rem; margin-bottom: 16px; }
    label { display: block; font-size: 0.9rem; font-weight: 600; margin-top: 12px; }
    textarea, select, button { width: 100%; margin-top: 6px; padding: 10px 12px; font-size: 0.95rem; border-radius: 8px; border: 1px solid #cbd5e1; }
    textarea, select { background: #ffffff; }
    .btn-row { display: flex; gap: 10px; margin-top: 12px; }
    button { cursor: pointer; border: none; font-weight: 600; }
    .btn-primary { background: #1d4ed8; color: #ffffff; flex: 1; }
    .btn-primary:hover { background: #1e40af; }
    .btn-secondary { background: #e2e8f0; color: #0f172a; flex: 1; }
    .btn-secondary:hover { background: #cbd5e1; }
    .btn-secondary.recording { background: #fee2e2; color: #b91c1c; border: 1px solid #fca5a5; }
    .btn-small { width: auto; padding: 6px 12px; font-size: 0.85rem; margin-top: 0; }
    .box { margin-top: 20px; padding: 16px; border-radius: 10px; background: #ffffff; border: 1px solid #e2e8f0; }
    .box-header { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    .audio-controls { display: flex; gap: 6px; }
    .error { background: #fef2f2; color: #b91c1c; border-color: #fecaca; }
    .darija { font-size: 1.45rem; font-weight: 600; margin-top: 12px; line-height: 1.6; }
    .status { font-size: 0.85rem; color: #475569; margin-top: 8px; min-height: 20px; }
  </style>
</head>
<body>
  <h1>Traducteur vers la Darija (PHP)</h1>

  <form id="translateForm" method="POST">
    <input type="hidden" id="autoRead" name="autoRead" value="0" />

    <label for="sourceLang">Langue source :</label>
    <select id="sourceLang" name="sourceLang">
      <option value="English" <?= $sourceLang === 'English' ? 'selected' : '' ?>>English</option>
      <option value="French" <?= $sourceLang === 'French' ? 'selected' : '' ?>>French</option>
    </select>

    <label for="text">Texte à traduire :</label>
    <textarea id="text" name="text" rows="3" required><?= htmlspecialchars($text, ENT_QUOTES, 'UTF-8') ?></textarea>

    <div class="btn-row">
      <button type="button" id="dictateBtn" class="btn-secondary">Dicter (Voice-to-Voice)</button>
      <button type="submit" id="submitBtn" class="btn-primary">Traduire</button>
    </div>
    <div id="voiceStatus" class="status"></div>
  </form>

  <?php if ($error): ?>
    <div class="box error"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div>
  <?php elseif ($result !== null): ?>
    <div class="box">
      <div class="box-header">
        <strong>Résultat en Darija :</strong>
        <div class="audio-controls">
          <button type="button" id="speakBtn" class="btn-secondary btn-small">Écouter</button>
          <button type="button" id="stopBtn" class="btn-secondary btn-small">Stop</button>
          <button type="button" id="copyBtn" class="btn-secondary btn-small">Copier</button>
        </div>
      </div>
      <div id="darijaResult" class="darija" dir="auto"><?= htmlspecialchars($result, ENT_QUOTES, 'UTF-8') ?></div>
    </div>
  <?php endif; ?>

  <script>
    const formEl = document.getElementById('translateForm');
    const sourceLangEl = document.getElementById('sourceLang');
    const textEl = document.getElementById('text');
    const autoReadEl = document.getElementById('autoRead');
    const dictateBtnEl = document.getElementById('dictateBtn');
    const voiceStatusEl = document.getElementById('voiceStatus');
    const darijaResultEl = document.getElementById('darijaResult');
    const speakBtnEl = document.getElementById('speakBtn');
    const stopBtnEl = document.getElementById('stopBtn');
    const copyBtnEl = document.getElementById('copyBtn');

    function getArabicOrFallbackVoice(voices) {
      return (
        voices.find((v) => v.lang && v.lang.toLowerCase() === 'ar-ma') ||
        voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ar')) ||
        voices.find((v) => v.default) ||
        voices[0] ||
        null
      );
    }

    function speakDarija(text) {
      const clean = (text || '').trim();
      if (!clean || !('speechSynthesis' in window)) return;

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      const voices = window.speechSynthesis.getVoices();
      const chosen = getArabicOrFallbackVoice(voices);

      if (chosen) {
        utterance.voice = chosen;
        utterance.lang = chosen.lang || 'ar-MA';
      } else {
        utterance.lang = 'ar-MA';
      }
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }

    if (speakBtnEl && darijaResultEl) {
      speakBtnEl.addEventListener('click', () => speakDarija(darijaResultEl.textContent));
    }

    if (stopBtnEl) {
      stopBtnEl.addEventListener('click', () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      });
    }

    if (copyBtnEl && darijaResultEl) {
      copyBtnEl.addEventListener('click', async () => {
        await navigator.clipboard.writeText(darijaResultEl.textContent.trim());
        voiceStatusEl.textContent = 'Traduction copiée.';
      });
    }

    // Lecture automatique si la soumission provient de la dictée vocale (Voice-to-Voice)
    const shouldAutoRead = <?= $autoRead && $result !== null ? 'true' : 'false' ?>;
    if (shouldAutoRead && darijaResultEl) {
      window.addEventListener('load', () => {
        setTimeout(() => speakDarija(darijaResultEl.textContent), 250);
      });
    }

    // Reconnaissance vocale (Speech-to-Text -> traduction -> lecture audio)
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;

    if (!SpeechRecognition) {
      dictateBtnEl.disabled = true;
      dictateBtnEl.textContent = 'Micro non supporté';
    } else {
      dictateBtnEl.addEventListener('click', () => {
        if (isListening && recognition) {
          recognition.stop();
          return;
        }

        recognition = new SpeechRecognition();
        recognition.lang = sourceLangEl.value === 'French' ? 'fr-FR' : 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        isListening = true;
        dictateBtnEl.classList.add('recording');
        dictateBtnEl.textContent = 'Arrêter l\'écoute';
        voiceStatusEl.textContent = 'Parlez maintenant...';

        recognition.onresult = (event) => {
          const transcript = (event.results?.[0]?.[0]?.transcript || '').trim();
          if (transcript) {
            textEl.value = transcript;
            autoReadEl.value = '1';
            voiceStatusEl.textContent = 'Traduction en cours...';
            formEl.submit();
          }
        };

        recognition.onerror = (event) => {
          if (event.error !== 'no-speech' && event.error !== 'aborted') {
            voiceStatusEl.textContent = 'Erreur micro : ' + event.error;
          } else {
            voiceStatusEl.textContent = '';
          }
        };

        recognition.onend = () => {
          isListening = false;
          dictateBtnEl.classList.remove('recording');
          dictateBtnEl.textContent = 'Dicter (Voice-to-Voice)';
        };

        recognition.start();
      });
    }
  </script>
</body>
</html>