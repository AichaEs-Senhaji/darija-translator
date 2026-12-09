import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { styles } from './styles';

export default function TranslatorScreen({
  targetUrl,
  text,
  onChangeText,
  sourceLang,
  onSelectLang,
  translatedText,
  error,
  loading,
  listening,
  canDictate,
  onToggleDictate,
  onTranslate,
  onSpeak,
  onStopSpeech,
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.title}>Traducteur Darija</Text>
          <Text style={styles.subtitle}>Cible : {targetUrl}</Text>

          <Text style={styles.label}>Langue source</Text>
          <View style={styles.row}>
            {['English', 'French'].map((lang) => {
              const selected = sourceLang === lang;
              return (
                <Pressable
                  key={lang}
                  style={[styles.chip, selected && styles.chipSelected]}
                  onPress={() => onSelectLang(lang)}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                    {lang}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.label}>Texte à traduire</Text>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={onChangeText}
            placeholder="Entrez ou dictez votre texte..."
            multiline
          />

          <View style={styles.row}>
            {canDictate ? (
              <Pressable
                style={[styles.chip, listening && styles.chipActiveVoice]}
                onPress={onToggleDictate}
              >
                <Text style={[styles.chipText, listening && styles.chipTextSelected]}>
                  {listening ? 'Arrêter micro' : 'Dicter (Voix)'}
                </Text>
              </Pressable>
            ) : null}

            <Pressable style={styles.button} onPress={onTranslate} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.buttonText}>Traduire en Darija</Text>
              )}
            </Pressable>
          </View>

          {error ? (
            <View style={[styles.card, styles.errorCard]}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {translatedText ? (
            <View style={styles.card}>
              <Text style={styles.cardLabel}>Traduction en Darija</Text>
              <Text style={styles.resultText}>{translatedText}</Text>

              <View style={styles.row}>
                <Pressable style={styles.button} onPress={onSpeak}>
                  <Text style={styles.buttonText}>Écouter</Text>
                </Pressable>
                <Pressable style={styles.chip} onPress={onStopSpeech}>
                  <Text style={styles.chipText}>Stop</Text>
                </Pressable>
              </View>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}