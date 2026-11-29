package com.ico.hotel;

import com.ico.hotel.controllers.HealthController;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/**
 * Pruebas unitarias de HealthController para verificar respuestas 200 UP y 503 DOWN ante fallos de BD.
 */
class HealthControllerTest {

    @Test
    @DisplayName("GET /api/health responde 200 UP cuando SELECT 1 devuelve 1")
    void testHealthUp() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject("SELECT 1", Integer.class)).thenReturn(1);

        HealthController controller = new HealthController(jdbc);
        ResponseEntity<Map<String, String>> response = controller.health();

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.OK);
        assertThat(response.getBody()).containsEntry("status", "UP").containsEntry("database", "UP");
    }

    @Test
    @DisplayName("GET /api/health responde 503 SERVICE_UNAVAILABLE cuando la base de datos falla")
    void testHealthDownPorExcepcion() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject("SELECT 1", Integer.class))
                .thenThrow(new DataAccessResourceFailureException("MySQL no disponible"));

        HealthController controller = new HealthController(jdbc);
        ResponseEntity<Map<String, String>> response = controller.health();

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        assertThat(response.getBody()).containsEntry("status", "DOWN").containsEntry("database", "DOWN");
    }

    @Test
    @DisplayName("GET /api/health responde 503 SERVICE_UNAVAILABLE cuando SELECT 1 devuelve null o distinto de 1")
    void testHealthDownPorResultadoInvalido() {
        JdbcTemplate jdbc = mock(JdbcTemplate.class);
        when(jdbc.queryForObject("SELECT 1", Integer.class)).thenReturn(null);

        HealthController controller = new HealthController(jdbc);
        ResponseEntity<Map<String, String>> response = controller.health();

        assertThat(response.getStatusCode()).isEqualTo(HttpStatus.SERVICE_UNAVAILABLE);
        assertThat(response.getBody()).containsEntry("status", "DOWN").containsEntry("database", "DOWN");
    }
}
