import React, { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import TranslatorScreen from './TranslatorScreen';
import {
  isWebSpeechRecognitionSupported,
  listenOnce,
  speakText,
  stopSpeaking,
} from './speechHelper';

const MOBILE_HOST =
  Platform.OS === 'android' ? 'http://10.0.2.2:8080' : 'http://localhost:8080';

const TRANSLATE_URL = `${MOBILE_HOST}/api/translator/translate`;
const USERNAME = 'admin';
const PASSWORD = 'darija123';

function toBasicAuth(user, pass) {
  const raw = `${user}:${pass}`;
  if (typeof btoa === 'function') {
    return `Basic ${btoa(raw)}`;
  }
  const alphabet =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  for (let i = 0; i < raw.length; i += 3) {
    const a = raw.charCodeAt(i);
    const b = i + 1 < raw.length ? raw.charCodeAt(i + 1) : 0;
    const c = i + 2 < raw.length ? raw.charCodeAt(i + 2) : 0;
    result += alphabet[a >> 2];
    result += alphabet[((a & 3) << 4) | (b >> 4)];
    result += i + 1 < raw.length ? alphabet[((b & 15) << 2) | (c >> 6)] : '=';
    result += i + 2 < raw.length ? alphabet[c & 63] : '=';
  }
  return `Basic ${result}`;
}

export default function App() {
  const [text, setText] = useState('Where is the market?');
  const [sourceLang, setSourceLang] = useState('English');
  const [translatedText, setTranslatedText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [copied, setCopied] = useState(false);

  const recognitionRef = useRef(null);
  const canDictate = isWebSpeechRecognitionSupported();

  useEffect(() => {
    return () => {
      stopSpeaking();
      recognitionRef.current?.abort?.();
    };
  }, []);

  async function translateValue(rawText, lang, autoRead = false) {
    const cleanText = (rawText || '').trim();
    if (!cleanText) {
      setError('Veuillez saisir un texte à traduire.');
      return;
    }

    stopSpeaking();
    setLoading(true);
    setError('');
    setTranslatedText('');
    setCopied(false);

    try {
      const response = await fetch(TRANSLATE_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: toBasicAuth(USERNAME, PASSWORD),
        },
        body: JSON.stringify({
          text: cleanText,
          sourceLang: lang,
        }),
      });

      const bodyText = await response.text();
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} : ${bodyText}`);
      }

      let result = bodyText;
      try {
        const data = JSON.parse(bodyText);
        result = data.translatedText ?? bodyText;
      } catch {
        result = bodyText;
      }

      const finalResult = String(result);
      setTranslatedText(finalResult);

      if (autoRead && finalResult.trim()) {
        speakText(finalResult, 'ar-MA');
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} (URL : ${TRANSLATE_URL})`
          : 'Erreur réseau'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleToggleDictate() {
    if (listening) {
      recognitionRef.current?.stop?.();
      setListening(false);
      return;
    }

    setError('');
    setListening(true);

    recognitionRef.current = listenOnce(
      sourceLang,
      (transcript) => {
        setListening(false);
        setText(transcript);
        translateValue(transcript, sourceLang, true);
      },
      (msg) => {
        setListening(false);
        setError(msg);
      },
      () => {
        setListening(false);
      }
    );
  }

  async function handleCopy() {
    if (!translatedText.trim()) return;
    if (
      Platform.OS === 'web' &&
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.writeText
    ) {
      await navigator.clipboard.writeText(translatedText.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <TranslatorScreen
      targetUrl={TRANSLATE_URL}
      text={text}
      onChangeText={setText}
      sourceLang={sourceLang}
      onSelectLang={setSourceLang}
      translatedText={translatedText}
      error={error}
      loading={loading}
      listening={listening}
      copied={copied}
      canDictate={canDictate}
      onToggleDictate={handleToggleDictate}
      onTranslate={() => translateValue(text, sourceLang, false)}
      onSpeak={() => speakText(translatedText, 'ar-MA')}
      onStopSpeech={stopSpeaking}
      onCopy={handleCopy}
    />
  );
}