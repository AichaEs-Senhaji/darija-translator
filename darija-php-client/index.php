<?php
session_start();

if (!isset($_SESSION['darija_history'])) {
    $_SESSION['darija_history'] = [];
}

if (isset($_GET['new']) && $_GET['new'] === '1') {
    $_SESSION['darija_history'] = [];
    header('Location: index.php');
    exit;
}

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
        $_SESSION['darija_history'][] = [
            'sourceLang' => $sourceLang,
            'original' => trim($text),
            'translated' => $result,
        ];
    }

    curl_close($ch);
}

$history = $_SESSION['darija_history'];
?>
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Traducteur Darija - PHP (Audio & Voix)</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background-color: #000000;
      color: #ececec;
      display: flex;
      height: 100vh;
      overflow: hidden;
    }

    /* Barre latérale gauche */
    .sidebar {
      width: 260px;
      background-color: #0d0d0d;
      border-right: 1px solid #1f1f1f;
      display: flex;
      flex-direction: column;
      padding: 14px 12px;
      flex-shrink: 0;
    }
    .brand {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 4px 8px 14px;
      font-size: 1.05rem;
      font-weight: 700;
      color: #ffffff;
    }
    .new-chat {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border-radius: 10px;
      background-color: #1c1c1c;
      color: #ffffff;
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 500;
      transition: background-color 0.15s ease;
    }
    .new-chat:hover { background-color: #292929; }

    .history {
      margin-top: 22px;
      flex: 1;
      overflow-y: auto;
    }
    .history-label {
      font-size: 0.78rem;
      font-weight: 600;
      color: #8e8e8e;
      padding: 0 10px 8px;
    }
    .history-item {
      padding: 9px 10px;
      border-radius: 8px;
      font-size: 0.85rem;
      color: #d4d4d4;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .history-item:hover { background-color: #181818; }

    .sidebar-footer {
      border-top: 1px solid #1f1f1f;
      padding-top: 12px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background-color: #10a37f;
      color: #ffffff;
      font-size: 0.8rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .footer-name { font-size: 0.84rem; font-weight: 600; color: #ececec; }
    .footer-sub { font-size: 0.74rem; color: #8e8e8e; }

    /* Zone principale */
    .main {
      flex: 1;
      display: flex;
      flex-direction: column;
      background-color: #000000;
      min-width: 0;
    }
    .topbar {
      padding: 14px 22px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.88rem;
      color: #9ca3af;
    }
    .pill-badge {
      background-color: #162238;
      color: #60a5fa;
      padding: 5px 12px;
      border-radius: 999px;
      font-size: 0.78rem;
      font-weight: 600;
    }

    .content {
      flex: 1;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 20px 20px 36px;
    }
    .hero {
      margin: auto;
      text-align: center;
      max-width: 680px;
    }
    .hero h1 {
      font-size: 1.85rem;
      font-weight: 600;
      color: #ffffff;
      margin-bottom: 10px;
    }
    .hero p {
      font-size: 0.94rem;
      color: #8e8e8e;
    }

    .thread {
      width: 100%;
      max-width: 740px;
      display: flex;
      flex-direction: column;
      gap: 18px;
    }
    .user-bubble {
      align-self: flex-end;
      background-color: #262626;
      color: #ffffff;
      padding: 12px 18px;
      border-radius: 20px;
      max-width: 78%;
      line-height: 1.5;
    }
    .user-lang {
      display: block;
      font-size: 0.72rem;
      color: #9ca3af;
      margin-bottom: 3px;
    }
    .bot-card {
      background-color: #141414;
      border: 1px solid #262626;
      border-radius: 18px;
      padding: 16px 20px;
      width: 100%;
    }
    .darija {
      font-size: 1.45rem;
      font-weight: 600;
      color: #ffffff;
      line-height: 1.6;
      margin-bottom: 12px;
    }
    .box-header {
      display: flex;
      justify-content: flex-end;
      align-items: center;
    }
    .audio-controls {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }
    .btn-small {
      background-color: #212121;
      color: #e5e7eb;
      border: 1px solid #323232;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: background-color 0.15s ease;
    }
    .btn-small:hover { background-color: #2f2f2f; }
    .error {
      width: 100%;
      max-width: 740px;
      background-color: #2b1114;
      color: #fca5a5;
      border: 1px solid #7f1d1d;
      padding: 14px 18px;
      border-radius: 14px;
      margin-bottom: 16px;
      font-size: 0.92rem;
    }

    /* Barre de saisie flottante */
    .composer-wrap {
      width: 100%;
      max-width: 760px;
      margin: 0 auto;
      padding: 0 20px 22px;
    }
    .composer {
      background-color: #212121;
      border: 1px solid #303030;
      border-radius: 28px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
    }
    select {
      background-color: #2d2d2d;
      color: #f3f4f6;
      border: none;
      border-radius: 999px;
      padding: 8px 14px;
      font-size: 0.86rem;
      font-weight: 600;
      cursor: pointer;
      outline: none;
    }
    .composer-input {
      flex: 1;
      background: transparent;
      border: none;
      color: #ffffff;
      font-size: 0.98rem;
      padding: 8px 6px;
      outline: none;
      min-width: 0;
    }
    .composer-input::placeholder { color: #8e8e8e; }

    .icon-btn {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      border: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      flex-shrink: 0;
      transition: background-color 0.15s ease, transform 0.1s ease;
    }
    .btn-secondary {
      background-color: transparent;
      color: #d4d4d4;
    }
    .btn-secondary:hover { background-color: #2f2f2f; color: #ffffff; }
    .btn-secondary.recording {
      background-color: #dc2626;
      color: #ffffff;
    }
    .btn-primary {
      background-color: #2563eb;
      color: #ffffff;
    }
    .btn-primary:hover { background-color: #1d4ed8; }

    .status {
      font-size: 0.82rem;
      color: #9ca3af;
      margin-top: 8px;
      text-align: center;
      min-height: 18px;
    }

    @media (max-width: 768px) {
      .sidebar { display: none; }
    }
  </style>
</head>
<body>
  <aside class="sidebar">
    <div class="brand">
      <span>Darija AI</span>
    </div>
    <a href="?new=1" class="new-chat">✎ Nouveau chat</a>

    <div class="history">
      <div class="history-label">Récents</div>
      <?php if (empty($history)): ?>
        <div class="history-item" style="color:#6b7280;">Aucune traduction</div>
      <?php else: ?>
        <?php foreach (array_reverse($history) as $entry): ?>
          <div class="history-item" title="<?= htmlspecialchars($entry['original'], ENT_QUOTES, 'UTF-8') ?>">
            <?= htmlspecialchars($entry['original'], ENT_QUOTES, 'UTF-8') ?>
          </div>
        <?php endforeach; ?>
      <?php endif; ?>
    </div>

    <div class="sidebar-footer">
      <div class="avatar">AE</div>
      <div>
        <div class="footer-name">AICHA ESSENHAJI</div>
        <div class="footer-sub">PHP Client • :8000</div>
      </div>
    </div>
  </aside>

  <main class="main">
    <div class="topbar">
      <span>Traducteur vers la Darija (PHP)</span>
      <span class="pill-badge">API :8080</span>
    </div>

    <div class="content" id="contentArea">
      <?php if ($error): ?>
        <div class="error"><?= htmlspecialchars($error, ENT_QUOTES, 'UTF-8') ?></div>
      <?php endif; ?>

      <?php if (empty($history)): ?>
        <div class="hero">
          <h1>Qu’avez-vous en tête aujourd’hui ?</h1>
          <p>Saisissez ou dictez une phrase en anglais ou en français pour obtenir sa traduction en Darija.</p>
        </div>
      <?php else: ?>
        <div class="thread">
          <?php foreach ($history as $index => $entry): ?>
            <div class="user-bubble">
              <span class="user-lang"><?= htmlspecialchars($entry['sourceLang'], ENT_QUOTES, 'UTF-8') ?></span>
              <?= htmlspecialchars($entry['original'], ENT_QUOTES, 'UTF-8') ?>
            </div>

            <div class="bot-card">
              <div id="darijaResult-<?= $index ?>" class="darija" dir="auto">
                <?= htmlspecialchars($entry['translated'], ENT_QUOTES, 'UTF-8') ?>
              </div>
              <div class="box-header">
                <div class="audio-controls">
                  <button type="button" class="btn-small speak-btn" data-target="darijaResult-<?= $index ?>">Écouter</button>
                  <button type="button" class="btn-small stop-btn">Stop</button>
                  <button type="button" class="btn-small copy-btn" data-target="darijaResult-<?= $index ?>">Copier</button>
                </div>
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>

    <div class="composer-wrap">
      <form id="translateForm" method="POST" class="composer">
        <input type="hidden" id="autoRead" name="autoRead" value="0" />

        <select id="sourceLang" name="sourceLang" title="Langue source">
          <option value="English" <?= $sourceLang === 'English' ? 'selected' : '' ?>>English</option>
          <option value="French" <?= $sourceLang === 'French' ? 'selected' : '' ?>>French</option>
        </select>

        <input
          type="text"
          id="text"
          name="text"
          class="composer-input"
          value="<?= htmlspecialchars($text, ENT_QUOTES, 'UTF-8') ?>"
          placeholder="Texte à traduire en Darija..."
          autocomplete="off"
          required
        />

        <button type="button" id="dictateBtn" class="icon-btn btn-secondary" title="Dicter (Voice-to-Voice)">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <line x1="12" y1="19" x2="12" y2="23"/>
            <line x1="8" y1="23" x2="16" y2="23"/>
          </svg>
        </button>

        <button type="submit" id="submitBtn" class="icon-btn btn-primary" title="Traduire">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </form>
      <div id="voiceStatus" class="status"></div>
    </div>
  </main>

  <script>
    const formEl = document.getElementById('translateForm');
    const sourceLangEl = document.getElementById('sourceLang');
    const textEl = document.getElementById('text');
    const autoReadEl = document.getElementById('autoRead');
    const dictateBtnEl = document.getElementById('dictateBtn');
    const voiceStatusEl = document.getElementById('voiceStatus');
    const contentAreaEl = document.getElementById('contentArea');

    if (contentAreaEl) {
      contentAreaEl.scrollTop = contentAreaEl.scrollHeight;
    }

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

    document.querySelectorAll('.speak-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = document.getElementById(btn.dataset.target);
        if (target) speakDarija(target.textContent);
      });
    });

    document.querySelectorAll('.stop-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      });
    });

    document.querySelectorAll('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const target = document.getElementById(btn.dataset.target);
        if (!target) return;
        await navigator.clipboard.writeText(target.textContent.trim());
        voiceStatusEl.textContent = 'Traduction copiée.';
      });
    });

    const shouldAutoRead = <?= $autoRead && $result !== null ? 'true' : 'false' ?>;
    const lastIndex = <?= count($history) - 1 ?>;
    if (shouldAutoRead && lastIndex >= 0) {
      window.addEventListener('load', () => {
        const lastEl = document.getElementById('darijaResult-' + lastIndex);
        if (lastEl) {
          setTimeout(() => speakDarija(lastEl.textContent), 250);
        }
      });
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition = null;
    let isListening = false;

    if (!SpeechRecognition) {
      dictateBtnEl.disabled = true;
      dictateBtnEl.title = 'Micro non supporté';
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
        dictateBtnEl.title = 'Arrêter l\'écoute';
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
          dictateBtnEl.title = 'Dicter (Voice-to-Voice)';
        };

        recognition.start();
      });
    }
  </script>
</body>
</html>