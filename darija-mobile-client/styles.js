import { Platform, StyleSheet } from 'react-native';

const isWeb = Platform.OS === 'web';

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: {
    flex: 1,
    backgroundColor: isWeb ? '#050505' : '#0e0e0e',
    alignItems: isWeb ? 'center' : 'stretch',
    justifyContent: isWeb ? 'center' : 'flex-start',
    paddingVertical: isWeb ? 16 : 0,
  },
  phoneShell: {
    flex: 1,
    width: '100%',
    maxWidth: isWeb ? 412 : undefined,
    maxHeight: isWeb ? 840 : undefined,
    backgroundColor: '#0e0e0e',
    borderRadius: isWeb ? 34 : 0,
    borderWidth: isWeb ? 2 : 0,
    borderColor: '#27272a',
    overflow: 'hidden',
  },

  /* En-tête type Gemini mobile */
  header: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1f1f23',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0e0e0e',
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#f4f4f5',
    letterSpacing: -0.3,
  },
  brandSub: {
    fontSize: 11,
    color: '#a1a1aa',
    marginTop: 2,
  },
  badge: {
    backgroundColor: '#172554',
    borderWidth: 1,
    borderColor: '#1d4ed8',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#93c5fd',
  },

  /* Zone centrale */
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 24,
    gap: 14,
  },
  heroBox: {
    marginTop: 24,
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#e4e4e7',
    lineHeight: 32,
  },
  heroHint: {
    fontSize: 14,
    color: '#a1a1aa',
    marginTop: 8,
    lineHeight: 20,
  },

  /* Bulle source & carte résultat Darija */
  sourceBubble: {
    alignSelf: 'flex-end',
    maxWidth: '88%',
    backgroundColor: '#1e1f22',
    borderWidth: 1,
    borderColor: '#2e3035',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  sourceLangTag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#8ab4f8',
    marginBottom: 3,
  },
  sourceText: {
    fontSize: 15,
    color: '#f4f4f5',
    lineHeight: 21,
  },

  resultCard: {
    backgroundColor: '#16171a',
    borderWidth: 1,
    borderColor: '#27292e',
    borderRadius: 20,
    padding: 16,
    gap: 12,
  },
  resultTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    flexWrap: 'wrap',
  },
  resultLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#a1a1aa',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  controlPill: {
    backgroundColor: '#24262b',
    borderWidth: 1,
    borderColor: '#34373f',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  controlPillPrimary: {
    backgroundColor: '#1d4ed8',
    borderColor: '#2563eb',
  },
  controlPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#e4e4e7',
  },
  controlPillTextPrimary: {
    color: '#ffffff',
  },
  darijaText: {
    fontSize: 23,
    fontWeight: '700',
    color: '#ffffff',
    writingDirection: 'rtl',
    textAlign: 'right',
    lineHeight: 35,
  },

  errorCard: {
    backgroundColor: '#2a1215',
    borderWidth: 1,
    borderColor: '#7f1d1d',
    borderRadius: 16,
    padding: 12,
  },
  errorText: {
    fontSize: 13,
    color: '#fca5a5',
    lineHeight: 19,
  },

  /* Compositeur arrondi en bas (style Gemini mobile) */
  composerOuter: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 14,
    backgroundColor: '#0e0e0e',
    borderTopWidth: 1,
    borderTopColor: '#1b1b1f',
  },
  composerCard: {
    backgroundColor: '#1e1f22',
    borderWidth: 1,
    borderColor: '#303238',
    borderRadius: 24,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  composerInput: {
    color: '#f4f4f5',
    fontSize: 15,
    minHeight: 46,
    maxHeight: 100,
    paddingHorizontal: 4,
    textAlignVertical: 'top',
  },
  composerBottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  langPills: {
    flexDirection: 'row',
    gap: 6,
  },
  langPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#282a2f',
    borderWidth: 1,
    borderColor: '#383b42',
  },
  langPillActive: {
    backgroundColor: '#1d4ed8',
    borderColor: '#3b82f6',
  },
  langPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#d4d4d8',
  },
  langPillTextActive: {
    color: '#ffffff',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  micBtn: {
    width: 38,
    height: 38,
    borderRadius: 999,
    backgroundColor: '#282a2f',
    borderWidth: 1,
    borderColor: '#383b42',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micBtnActive: {
    backgroundColor: '#dc2626',
    borderColor: '#f87171',
  },
  micBtnText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#f4f4f5',
  },
  sendBtn: {
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: '#2563eb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#ffffff',
  },
});