package com.ico.hotel;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Pruebas de integración para preparación de producción (Health, CORS y catálogo completo V14 + seeders en BD limpia).
 */
@SpringBootTest(properties = {
        "app.cors.allowed-origins=https://hotel-paraiso.vercel.app/,http://localhost:5173",
        "app.ai.default-model=gemini",
        "app.jobs.expiracion-enabled=false",
        "app.jobs.expiracion-dry-run=true"
})
class ProduccionPrepYCatalogoV14Test extends AbstractMysqlTestcontainerTest {

    @Autowired
    private WebApplicationContext wac;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private MockMvc mockMvc;

    @BeforeEach
    void setup() {
        mockMvc = MockMvcBuilders.webAppContextSetup(wac)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    @DisplayName("GET /api/health responde 200 UP sin autenticación e incluso con Bearer inválido")
    void testHealthEndpointPublico() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("UP"));

        mockMvc.perform(get("/api/health")
                        .header("Authorization", "Bearer token-invalido-123"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"))
                .andExpect(jsonPath("$.database").value("UP"));
    }

    @Test
    @DisplayName("CORS aplica los orígenes configurados en app.cors.allowed-origins y rechaza orígenes no autorizados")
    void testCorsOrigensConfigurados() throws Exception {
        // Origen configurado con barra final normalizada en SecurityConfig
        mockMvc.perform(options("/api/hoteles")
                        .header("Origin", "https://hotel-paraiso.vercel.app")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "https://hotel-paraiso.vercel.app"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));

        mockMvc.perform(get("/api/hoteles")
                        .header("Origin", "http://localhost:5173"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));

        // Origen fuera de lista no debe recibir Access-Control-Allow-Origin
        mockMvc.perform(options("/api/hoteles")
                        .header("Origin", "https://evil.example.com")
                        .header("Access-Control-Request-Method", "GET"))
                .andExpect(header().doesNotExist("Access-Control-Allow-Origin"));
    }

    @Test
    @DisplayName("BD limpia MySQL 8 tras V1-V14 + R__seed + Seeders tiene 5 hoteles, 8 tipos, 26 habitaciones, histórico 2020-2026 y HP-DEMO-0001")
    void testCatalogoCompletoYSeedersEnBdLimpia() {
        // 1. Verificar 5 hoteles activos con Hotel Paraíso en Cancún y metadata V10 completa
        Integer hotelesActivos = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM hotel WHERE activo = 1",
                Integer.class
        );
        assertThat(hotelesActivos).isEqualTo(5);

        Map<String, Object> paraiso = jdbcTemplate.queryForMap(
                "SELECT id_hotel, ciudad, telefono, descripcion, tag_editorial, latitud, longitud " +
                "FROM hotel WHERE nombre = 'Hotel Paraíso'"
        );
        assertThat(((Number) paraiso.get("id_hotel")).intValue()).isEqualTo(1);
        assertThat(paraiso.get("ciudad")).isEqualTo("Cancún");
        assertThat(paraiso.get("telefono")).isEqualTo("7115468793");
        assertThat(paraiso.get("descripcion")).isNotNull();
        assertThat(paraiso.get("tag_editorial")).isEqualTo("Resort Insignia");
        assertThat((BigDecimal) paraiso.get("latitud")).isEqualByComparingTo("21.161908");
        assertThat((BigDecimal) paraiso.get("longitud")).isEqualByComparingTo("-86.851528");

        // 2. Verificar 8 tipos de habitación sin duplicados
        Integer totalTipos = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM tipo_habitacion", Integer.class);
        assertThat(totalTipos).isEqualTo(8);

        // 3. Verificar 26 habitaciones totales y >= 5 habitaciones / >= 5 tipos distintos por hotel activo
        Integer totalHabitaciones = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM habitacion", Integer.class);
        assertThat(totalHabitaciones).isEqualTo(26);

        List<Map<String, Object>> porHotel = jdbcTemplate.queryForList(
                "SELECT h.nombre, COUNT(hab.id_habitacion) AS total_habs, COUNT(DISTINCT hab.id_tipo) AS total_tipos " +
                "FROM hotel h LEFT JOIN habitacion hab ON hab.id_hotel = h.id_hotel " +
                "WHERE h.activo = 1 GROUP BY h.id_hotel, h.nombre ORDER BY h.id_hotel"
        );
        assertThat(porHotel).hasSize(5);
        assertThat(porHotel).allSatisfy(row -> {
            assertThat(((Number) row.get("total_habs")).intValue()).isGreaterThanOrEqualTo(5);
            assertThat(((Number) row.get("total_tipos")).intValue()).isGreaterThanOrEqualTo(5);
        });

        // 4. Verificar las 4 cuentas iniciales creadas por AdminSeeder (@Order(10)) y recepcionista Javier (@Order(15))
        List<String> correosSeed = jdbcTemplate.queryForList(
                "SELECT email FROM usuario WHERE email IN (" +
                "'admin@hotelparaiso.com', 'gerente@hotelparaiso.com', 'recepcion@hotelparaiso.com', 'huesped@hotelparaiso.com'" +
                ") AND activo = 1 AND verificado = 1",
                String.class
        );
        assertThat(correosSeed).containsExactlyInAnyOrder(
                "admin@hotelparaiso.com",
                "gerente@hotelparaiso.com",
                "recepcion@hotelparaiso.com",
                "huesped@hotelparaiso.com"
        );

        Integer javierCount = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM recepcionista WHERE LOWER(nombre) = 'javier' AND activo = 1",
                Integer.class
        );
        assertThat(javierCount).isEqualTo(1);

        // 5. Verificar histórico 2020-2026 y reserva demo HP-DEMO-0001 asociada a huesped@hotelparaiso.com
        Integer totalReservas = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM reserva", Integer.class);
        assertThat(totalReservas).isGreaterThanOrEqualTo(40);

        List<Integer> anios = jdbcTemplate.queryForList(
                "SELECT DISTINCT YEAR(fecha_entrada) AS anio FROM reserva ORDER BY anio",
                Integer.class
        );
        assertThat(anios).contains(2020, 2021, 2022, 2023, 2024, 2025, 2026);

        Map<String, Object> demo = jdbcTemplate.queryForMap(
                "SELECT r.folio, r.estado, u.email AS usuario_email, h.email AS huesped_email " +
                "FROM reserva r " +
                "JOIN huesped h ON h.id_huesped = r.id_huesped " +
                "LEFT JOIN usuario u ON u.id_usuario = r.id_usuario " +
                "WHERE r.folio = 'HP-DEMO-0001'"
        );
        assertThat(demo.get("estado")).isEqualTo("Confirmada");
        assertThat(demo.get("usuario_email")).isEqualTo("huesped@hotelparaiso.com");
        assertThat(demo.get("huesped_email")).isEqualTo("huesped@hotelparaiso.com");
    }
}
