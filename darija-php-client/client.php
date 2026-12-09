<?php

$url = 'http://localhost:8080/api/translator/translate';
$username = 'admin';
$password = 'darija123';

$speak = in_array('--speak', $argv, true);
$args = array_values(array_filter($argv, fn($arg) => $arg !== '--speak'));

$text = $args[1] ?? 'Where is the market?';
$sourceLang = $args[2] ?? 'English';

$payload = json_encode([
    'text' => $text,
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
    fwrite(STDERR, 'Erreur cURL : ' . curl_error($ch) . PHP_EOL);
    curl_close($ch);
    exit(1);
}

curl_close($ch);

if ($httpCode < 200 || $httpCode >= 300) {
    fwrite(STDERR, "Erreur HTTP $httpCode : $response" . PHP_EOL);
    exit(1);
}

$data = json_decode($response, true);
$translated = $data['translatedText'] ?? $response;

echo "Texte source : " . ($data['originalText'] ?? $text) . PHP_EOL;
echo "Langue       : " . ($data['sourceLang'] ?? $sourceLang) . PHP_EOL;
echo "Darija       : " . $translated . PHP_EOL;

if ($speak && PHP_OS_FAMILY === 'Windows') {
    $escaped = str_replace("'", "''", $translated);
    $psCommand = "Add-Type -AssemblyName System.Speech; "
        . "\$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
        . "\$s.Speak('$escaped');";
    exec('powershell -NoProfile -Command ' . escapeshellarg($psCommand));
}