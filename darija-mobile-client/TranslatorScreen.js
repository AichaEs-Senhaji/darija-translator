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
  copied,
  canDictate,
  onToggleDictate,
  onTranslate,
  onSpeak,
  onStopSpeech,
  onCopy,
}) {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.phoneShell}>
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.header}>
            <View>
              <Text style={styles.brandTitle}>Darija AI</Text>
              <Text style={styles.brandSub}>{targetUrl}</Text>
            </View>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Mobile</Text>
            </View>
          </View>

          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.heroBox}>
              <Text style={styles.heroTitle}>Traducteur vers la Darija</Text>
              <Text style={styles.heroHint}>
                Choisissez English ou French, puis saisissez ou dictez votre phrase.
              </Text>
            </View>

            {text.trim() ? (
              <View style={styles.sourceBubble}>
                <Text style={styles.sourceLangTag}>{sourceLang}</Text>
                <Text style={styles.sourceText}>{text}</Text>
              </View>
            ) : null}

            {error ? (
              <View style={styles.errorCard}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            {translatedText ? (
              <View style={styles.resultCard}>
                <View style={styles.resultTopRow}>
                  <Text style={styles.resultLabel}>Darija</Text>
                  <View style={styles.controlsRow}>
                    <Pressable
                      style={[styles.controlPill, styles.controlPillPrimary]}
                      onPress={onSpeak}
                    >
                      <Text style={[styles.controlPillText, styles.controlPillTextPrimary]}>
                        Écouter
                      </Text>
                    </Pressable>
                    <Pressable style={styles.controlPill} onPress={onStopSpeech}>
                      <Text style={styles.controlPillText}>Stop</Text>
                    </Pressable>
                    {Platform.OS === 'web' ? (
                      <Pressable style={styles.controlPill} onPress={onCopy}>
                        <Text style={styles.controlPillText}>
                          {copied ? 'Copié' : 'Copier'}
                        </Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>

                <Text style={styles.darijaText}>{translatedText}</Text>
              </View>
            ) : null}
          </ScrollView>

          <View style={styles.composerOuter}>
            <View style={styles.composerCard}>
              <TextInput
                style={styles.composerInput}
                value={text}
                onChangeText={onChangeText}
                placeholder="Demander une traduction en Darija..."
                placeholderTextColor="#71717a"
                multiline
                editable={!loading}
              />

              <View style={styles.composerBottomBar}>
                <View style={styles.langPills}>
                  {['English', 'French'].map((lang) => {
                    const active = sourceLang === lang;
                    return (
                      <Pressable
                        key={lang}
                        style={[styles.langPill, active && styles.langPillActive]}
                        onPress={() => onSelectLang(lang)}
                      >
                        <Text
                          style={[styles.langPillText, active && styles.langPillTextActive]}
                        >
                          {lang}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                <View style={styles.rightActions}>
                  {canDictate ? (
                    <Pressable
                      style={[styles.micBtn, listening && styles.micBtnActive]}
                      onPress={onToggleDictate}
                      disabled={loading}
                    >
                      <Text style={styles.micBtnText}>
                        {listening ? 'Stop' : 'Micro'}
                      </Text>
                    </Pressable>
                  ) : null}

                  <Pressable
                    style={styles.sendBtn}
                    onPress={onTranslate}
                    disabled={loading}
                  >
                    {loading ? (
                      <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                      <Text style={styles.sendBtnText}>Traduire</Text>
                    )}
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
  );
}