package com.ico.hotel;

import com.ico.hotel.config.ClientResolver;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.ai.chat.client.ChatClient;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

/**
 * Pruebas unitarias para la resolución de modelo de IA por defecto en ClientResolver.
 */
class ClientResolverTest {

    @Test
    @DisplayName("Con valor por defecto ollama, null o blanco resuelve a ollama y gemini explícito a gemini")
    void testResolucionConDefaultOllama() {
        ChatClient gemini = mock(ChatClient.class);
        ChatClient ollama = mock(ChatClient.class);
        ClientResolver resolver = new ClientResolver(gemini, ollama);

        assertThat(resolver.resolveModelName(null)).isEqualTo("ollama");
        assertThat(resolver.resolveModelName("")).isEqualTo("ollama");
        assertThat(resolver.resolveModelName("   ")).isEqualTo("ollama");
        assertThat(resolver.resolveModelName(" gemini ")).isEqualTo("gemini");

        assertThat(resolver.resolve(null)).isSameAs(ollama);
        assertThat(resolver.resolve("   ")).isSameAs(ollama);
        assertThat(resolver.resolve("ollama")).isSameAs(ollama);
        assertThat(resolver.resolve("gemini")).isSameAs(gemini);
        assertThat(resolver.resolve("GEMINI")).isSameAs(gemini);
    }

    @Test
    @DisplayName("Con valor por defecto gemini (entorno nube), null o blanco resuelve a gemini y ollama explícito a ollama")
    void testResolucionConDefaultGemini() {
        ChatClient gemini = mock(ChatClient.class);
        ChatClient ollama = mock(ChatClient.class);
        ClientResolver resolver = new ClientResolver(gemini, ollama, "gemini");

        assertThat(resolver.resolveModelName(null)).isEqualTo("gemini");
        assertThat(resolver.resolveModelName("")).isEqualTo("gemini");
        assertThat(resolver.resolveModelName("   ")).isEqualTo("gemini");
        assertThat(resolver.resolveModelName(" ollama ")).isEqualTo("ollama");

        assertThat(resolver.resolve(null)).isSameAs(gemini);
        assertThat(resolver.resolve("   ")).isSameAs(gemini);
        assertThat(resolver.resolve("gemini")).isSameAs(gemini);
        assertThat(resolver.resolve("ollama")).isSameAs(ollama);
        assertThat(resolver.resolve("OLLAMA")).isSameAs(ollama);
    }

    @Test
    @DisplayName("Si defaultModel viene vacío o nulo en configuración, respalda con ollama")
    void testDefaultModelBlancoRespaldaOllama() {
        ChatClient gemini = mock(ChatClient.class);
        ChatClient ollama = mock(ChatClient.class);
        ClientResolver resolver = new ClientResolver(gemini, ollama, "  ");

        assertThat(resolver.resolveModelName(null)).isEqualTo("ollama");
        assertThat(resolver.resolve(null)).isSameAs(ollama);
    }
}
