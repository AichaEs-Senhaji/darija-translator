import * as Speech from 'expo-speech';
import { Platform } from 'react-native';

export function speakText(text, language = 'ar-MA') {
  if (!text || !text.trim()) return;

  if (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window
  ) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    window.speechSynthesis.speak(utterance);
    return;
  }

  Speech.stop();
  Speech.speak(text, {
    language,
    pitch: 1.0,
    rate: 0.95,
  });
}

export function stopSpeaking() {
  if (
    Platform.OS === 'web' &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window
  ) {
    window.speechSynthesis.cancel();
    return;
  }

  Speech.stop();
}

export function isWebSpeechRecognitionSupported() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') {
    return false;
  }
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function listenOnce(sourceLang = 'English', onTranscript, onError) {
  if (!isWebSpeechRecognitionSupported()) {
    onError?.(
      'La dictée vocale directe dans le navigateur n’est pas supportée ici. Utilisez la saisie texte ou la lecture audio.'
    );
    return null;
  }

  const SpeechRecognitionCtor =
    window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognitionCtor();

  recognition.lang = sourceLang === 'French' ? 'fr-FR' : 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript ?? '';
    if (transcript.trim()) {
      onTranscript?.(transcript.trim());
    } else {
      onError?.('Aucune parole détectée.');
    }
  };

  recognition.onerror = (event) => {
    onError?.(`Erreur micro : ${event.error || 'inconnue'}`);
  };

  recognition.start();
  return recognition;
}