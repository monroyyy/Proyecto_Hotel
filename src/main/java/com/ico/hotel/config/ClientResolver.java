package com.ico.hotel.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

/**
 * Resuelve el cliente de IA (Gemini u Ollama) aplicando el motor por defecto configurado en entorno.
 */
@Component
public class ClientResolver {

    private final ChatClient geminiClient;
    private final ChatClient ollamaClient;
    private final String defaultModel;

    // Constructor de respaldo para pruebas unitarias sin inyección de @Value (usa ollama por defecto)
    public ClientResolver(
            @Qualifier("geminiClient") ChatClient geminiClient,
            @Qualifier("ollamaClient") ChatClient ollamaClient) {
        this(geminiClient, ollamaClient, "ollama");
    }

    @Autowired
    public ClientResolver(
            @Qualifier("geminiClient") ChatClient geminiClient,
            @Qualifier("ollamaClient") ChatClient ollamaClient,
            @Value("${app.ai.default-model:ollama}") String defaultModel) {
        this.geminiClient = geminiClient;
        this.ollamaClient = ollamaClient;
        this.defaultModel = (defaultModel == null || defaultModel.isBlank())
                ? "ollama"
                : defaultModel.trim();
    }

    /**
     * Devuelve el nombre de modelo normalizado, aplicando el valor por defecto si viene nulo o vacío.
     */
    public String resolveModelName(String model) {
        if (model == null || model.isBlank()) {
            return defaultModel;
        }
        return model.trim();
    }

    /**
     * Selecciona el ChatClient correspondiente al modelo resuelto.
     */
    public ChatClient resolve(String model) {
        return "gemini".equalsIgnoreCase(resolveModelName(model)) ? geminiClient : ollamaClient;
    }
}
