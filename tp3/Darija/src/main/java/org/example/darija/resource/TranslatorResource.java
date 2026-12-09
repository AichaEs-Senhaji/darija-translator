package org.example.darija.resource;
import jakarta.validation.Valid;
import org.example.darija.dto.TranslationRequest;
import org.example.darija.dto.TranslationResponse;
import org.example.darija.service.TranslationService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/translator")
public class TranslatorResource {

    private final TranslationService translationService;

    public TranslatorResource(TranslationService translationService) {
        this.translationService = translationService;
    }

    @PostMapping("/translate")
    public ResponseEntity<TranslationResponse> translate(@Valid @RequestBody TranslationRequest request) {
        String source = (request.sourceLang() == null || request.sourceLang().isBlank())
                ? "English"
                : request.sourceLang();

        String darija = translationService.translate(request.text(), source);
        return ResponseEntity.ok(new TranslationResponse(request.text(), darija, source, "Darija"));
    }
}
