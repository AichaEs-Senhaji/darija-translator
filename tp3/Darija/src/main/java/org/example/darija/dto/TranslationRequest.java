package org.example.darija.dto;

import jakarta.validation.constraints.NotBlank;

public record TranslationRequest(
        @NotBlank(message = "Le texte à traduire est obligatoire") String text,
        String sourceLang
) {}