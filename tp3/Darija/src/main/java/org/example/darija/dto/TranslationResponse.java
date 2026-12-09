package org.example.darija.dto;

public record TranslationResponse(
        String originalText,
        String translatedText,
        String sourceLang,
        String targetLang
) {}