package com.ico.hotel.services;

import com.ico.hotel.models.Reserva;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.nio.charset.StandardCharsets;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

/**
 * Servicio para el envío de correos electrónicos mediante Brevo API HTTPS
 * (producción)
 * o Gmail SMTP (respaldo local).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private static final String BREVO_API_URL = "https://api.brevo.com/v3/smtp/email";

    private final JavaMailSender mailSender;
    private final PreReservaPdfService preReservaPdfService;
    private final RestClient restClient = RestClient.create();

    @Value("${spring.mail.username:}")
    private String mailFrom;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${BREVO_API_KEY:}")
    private String brevoApiKey;

    @Value("${MAIL_FROM:}")
    private String configuredMailFrom;

    @Value("${MAIL_FROM_NAME:Hotel Paraíso}")
    private String configuredMailFromName;

    @Value("${app.frontend.url:http://localhost:5173}")
    private String frontendUrl;

    @Value("${app.verification.expiration-minutes:30}")
    private int expirationMinutes;

    @jakarta.annotation.PostConstruct
    public void normalizarCredencialesSmtp() {
        if (mailPassword != null) {
            // Las contraseñas de aplicación de Gmail suelen copiarse en 4 bloques separados
            // por espacios
            String cleanPass = mailPassword.replaceAll("\\s+", "");
            if (mailSender instanceof org.springframework.mail.javamail.JavaMailSenderImpl impl) {
                impl.setPassword(cleanPass);
                if (mailFrom != null && !mailFrom.isBlank()) {
                    impl.setUsername(mailFrom.trim());
                }
            }
        }
    }

    private boolean isBrevoConfigured() {
        return brevoApiKey != null && !brevoApiKey.isBlank();
    }

    private boolean isSmtpConfigured() {
        return mailFrom != null && !mailFrom.isBlank() && !mailFrom.contains("tu_correo@")
                && mailPassword != null && !mailPassword.isBlank() && !mailPassword.contains("xxxx");
    }

    private boolean isMailTransportConfigured() {
        return isBrevoConfigured() || isSmtpConfigured();
    }

    private String resolveSenderEmail() {
        if (configuredMailFrom != null && !configuredMailFrom.isBlank()) {
            return configuredMailFrom.trim();
        }
        return mailFrom != null ? mailFrom.trim() : "";
    }

    private void enviarCorreo(String remitenteNombre, String destinatario, String asunto, String html,
            String adjuntoNombre, byte[] adjuntoBytes) throws Exception {
        String senderEmail = resolveSenderEmail();
        String senderName = (remitenteNombre != null && !remitenteNombre.isBlank())
                ? remitenteNombre
                : configuredMailFromName;

        if (isBrevoConfigured()) {
            Map<String, Object> payload = new LinkedHashMap<>();
            payload.put("sender", Map.of("name", senderName, "email", senderEmail));
            payload.put("to", List.of(Map.of("email", destinatario)));
            payload.put("subject", asunto);
            payload.put("htmlContent", html);

            if (adjuntoNombre != null && adjuntoBytes != null && adjuntoBytes.length > 0) {
                payload.put("attachment", List.of(Map.of(
                        "name", adjuntoNombre,
                        "content", Base64.getEncoder().encodeToString(adjuntoBytes))));
            }

            restClient.post()
                    .uri(BREVO_API_URL)
                    .header("api-key", brevoApiKey.trim())
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity();
            return;
        }

        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, StandardCharsets.UTF_8.name());
        helper.setFrom(senderEmail, senderName);
        helper.setTo(destinatario);
        helper.setSubject(asunto);
        helper.setText(html, true);
        if (adjuntoNombre != null && adjuntoBytes != null && adjuntoBytes.length > 0) {
            helper.addAttachment(adjuntoNombre, new ByteArrayResource(adjuntoBytes), "application/pdf");
        }
        mailSender.send(message);
    }

    /**
     * Envía de forma asíncrona el correo de confirmación de Pre-reserva con su
     * comprobante PDF adjunto.
     */
    public void enviarCorreoPreReservaConPdf(Reserva r) {
        if (r == null || r.getHuesped() == null || r.getHuesped().getEmail() == null
                || r.getHuesped().getEmail().isBlank()) {
            return;
        }
        String destinatario = r.getHuesped().getEmail().trim();
        String nombre = r.getHuesped().getNombre() != null ? r.getHuesped().getNombre() : "Huésped";
        String folio = r.getFolio() != null ? r.getFolio() : "PRE-RESERVA";
        String hotelNombre = (r.getHabitacion() != null && r.getHabitacion().getHotel() != null)
                ? r.getHabitacion().getHotel().getNombre()
                : "Hotel Paraíso";
        String habNum = r.getHabitacion() != null ? "#" + r.getHabitacion().getNumero() : "";
        String entrada = r.getFechaEntrada() != null ? r.getFechaEntrada().toString() : "";
        String salida = r.getFechaSalida() != null ? r.getFechaSalida().toString() : "";

        // Generar PDF antes del hilo asíncrono para evitar LazyInitializationException
        final byte[] pdfBytes;
        try {
            pdfBytes = preReservaPdfService.generarPdfPreReserva(r);
        } catch (Exception e) {
            log.error("No se pudo generar el PDF de pre-reserva {}: {}", folio, e.getMessage());
            return;
        }

        if (!isMailTransportConfigured()) {
            log.warn("[MODO DESARROLLO - CORREO NO CONFIGURADO] PDF de Pre-reserva {} generado ({} bytes) para {}.",
                    folio, pdfBytes.length, destinatario);
            return;
        }

        CompletableFuture.runAsync(() -> {
            try {
                String html = "<div style=\"font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1e293b;\">"
                        + "<div style=\"background:#16324f;color:#ffffff;padding:20px 24px;border-radius:8px 8px 0 0;\">"
                        + "<h2 style=\"margin:0;font-size:18px;\">Hotel Paraíso</h2>"
                        + "<p style=\"margin:4px 0 0;font-size:12px;color:#cbd5e1;\">Comprobante de Pre-reserva · Folio "
                        + folio + "</p>"
                        + "</div>"
                        + "<div style=\"border:1px solid #e2e8f0;border-top:none;padding:24px;border-radius:0 0 8px 8px;\">"
                        + "<p>Hola <strong>" + nombre + "</strong>,</p>"
                        + "<p>Tu pre-reserva en <strong>" + hotelNombre + "</strong> (Habitación " + habNum
                        + ", del <strong>" + entrada + "</strong> al <strong>" + salida
                        + "</strong>) ha sido registrada.</p>"
                        + "<p>Adjuntamos el comprobante oficial en PDF con el desglose de tarifa, anticipo del 50% y vigencia de apartado.</p>"
                        + "<p style=\"font-size:12px;color:#64748b;margin-top:20px;\">Este correo es informativo; por seguridad no solicitamos datos de tarjeta por chat ni por correo.</p>"
                        + "</div></div>";

                enviarCorreo(
                        "Hotel Paraíso - Reservaciones",
                        destinatario,
                        "Comprobante de Pre-reserva " + folio + " — " + hotelNombre,
                        html,
                        "PreReserva_" + folio + ".pdf",
                        pdfBytes);
                log.info("Correo de Pre-reserva {} con PDF adjunto ({} bytes) enviado a {}", folio, pdfBytes.length,
                        destinatario);
            } catch (Exception e) {
                log.error("Error al enviar correo de Pre-reserva {} a {}: {}", folio, destinatario, e.getMessage());
            }
        });
    }

    public boolean enviarCorreoVerificacion(String destinatario, String nombreUsuario, String token) {
        String codigo = (token != null && token.contains("-"))
                ? token.substring(0, token.indexOf("-"))
                : token;
        String baseUrl = frontendUrl.endsWith("/") ? frontendUrl.substring(0, frontendUrl.length() - 1) : frontendUrl;
        String enlaceVerificacion = baseUrl + "/verificar-correo?token=" + token + "&email=" + destinatario;

        if (!isMailTransportConfigured()) {
            log.warn("====================================================================================");
            log.warn("[MODO DESARROLLO - CORREO NO CONFIGURADO EN .env]");
            log.warn("Destinatario: {} ({})", nombreUsuario, destinatario);
            log.warn("CÓDIGO DE VERIFICACIÓN (4 DÍGITOS): {}", codigo);
            log.warn("Enlace de verificación generado: {}", enlaceVerificacion);
            log.warn("Configure BREVO_API_KEY o MAIL_USERNAME/MAIL_PASSWORD para envío real.");
            log.warn("====================================================================================");
            return false;
        }

        try {
            String html = construirPlantillaHtml(nombreUsuario, enlaceVerificacion, codigo, expirationMinutes);
            enviarCorreo(
                    "Hotel Paraíso - Reservaciones",
                    destinatario,
                    "Tu código de verificación: " + codigo + " - Hotel Paraíso",
                    html,
                    null,
                    null);
            log.info("Correo de verificación con código {} enviado exitosamente a: {}", codigo, destinatario);
            return true;
        } catch (Exception e) {
            log.error("No se pudo enviar el correo a {}: {}. Código de 4 dígitos de respaldo: {}",
                    destinatario, e.getMessage(), codigo);
            return false;
        }
    }

    private String construirPlantillaHtml(String nombre, String enlace, String codigo, int minutos) {
        String digitosHtml = "";
        if (codigo != null && codigo.length() == 4) {
            StringBuilder sb = new StringBuilder();
            for (char c : codigo.toCharArray()) {
                sb.append(
                        "<span style=\"display: inline-block; width: 48px; height: 56px; line-height: 56px; margin: 0 6px; background: #f5f0e8; border: 2px solid #b85d38; border-radius: 10px; font-size: 26px; font-weight: 800; color: #16324f; text-align: center; font-family: monospace;\">")
                        .append(c)
                        .append("</span>");
            }
            digitosHtml = sb.toString();
        } else {
            digitosHtml = "<span style=\"font-size: 28px; font-weight: 800; letter-spacing: 8px; color: #16324f;\">"
                    + codigo + "</span>";
        }

        return """
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #e2d9cc; border-radius: 14px; overflow: hidden;">
                    <div style="background: linear-gradient(135deg, #16324f, #1f4870); padding: 26px 28px; color: #ffffff;">
                        <h1 style="margin: 0; font-size: 22px; font-weight: 700;">Hotel Paraíso</h1>
                        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Costa &amp; Hospitalidad · Verificación de Seguridad</p>
                    </div>
                    <div style="padding: 28px; color: #1e293b; line-height: 1.6;">
                        <h2 style="margin-top: 0; font-size: 18px; color: #16324f;">¡Hola, %s!</h2>
                        <p>Gracias por registrarte en <strong>Hotel Paraíso</strong>. Ingresa el siguiente <strong>código de 4 dígitos</strong> en la pantalla de verificación para activar tu cuenta:</p>
                        <div style="text-align: center; margin: 28px 0; padding: 18px; background: #fcfaf7; border-radius: 12px; border: 1px dashed #e2d9cc;">
                            <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #627d98; margin-bottom: 10px; font-weight: 700;">Tu código de verificación</div>
                            <div>%s</div>
                        </div>
                        <p style="font-size: 13px; color: #475569; text-align: center;">O si lo prefieres, también puedes confirmar directamente con este botón:</p>
                        <div style="text-align: center; margin: 20px 0;">
                            <a href="%s" style="background: #b85d38; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
                                Verificar cuenta automáticamente
                            </a>
                        </div>
                        <p style="font-size: 12px; color: #64748b; margin-top: 18px; text-align: center;">
                            <strong>Importante:</strong> Este código es de un solo uso y expirará en <strong>%d minutos</strong>.
                        </p>
                    </div>
                </div>
                """
                .formatted(nombre, digitosHtml, enlace, minutos);
    }

    /**
     * Envía de forma asíncrona el código OTP de 6 dígitos para recuperación de
     * contraseña.
     * Por seguridad, nunca registra el código en los logs de la aplicación.
     */
    @Async("mailTaskExecutor")
    public CompletableFuture<Boolean> enviarCorreoRecuperacion(String destinatario, String nombreUsuario,
            String codigo6Digitos) {
        String baseUrl = frontendUrl.endsWith("/") ? frontendUrl.substring(0, frontendUrl.length() - 1) : frontendUrl;
        String enlaceRecuperacion = baseUrl + "/recuperar-password?email=" + destinatario;

        if (!isMailTransportConfigured()) {
            log.info(
                    "[RECUPERACION] Solicitud de código OTP procesada en modo local sin correo configurado (código omitido de logs).");
            return CompletableFuture.completedFuture(false);
        }

        try {
            String html = construirPlantillaRecuperacionHtml(nombreUsuario, enlaceRecuperacion, codigo6Digitos, 15);
            enviarCorreo(
                    "Hotel Paraíso - Seguridad",
                    destinatario,
                    "Código de recuperación de contraseña - Hotel Paraíso",
                    html,
                    null,
                    null);
            log.info("Correo de recuperación enviado correctamente.");
            return CompletableFuture.completedFuture(true);
        } catch (Exception e) {
            log.error("No se pudo enviar el correo de recuperación: {}", e.getMessage());
            return CompletableFuture.completedFuture(false);
        }
    }

    private String construirPlantillaRecuperacionHtml(String nombre, String enlace, String codigo, int minutos) {
        StringBuilder sb = new StringBuilder();
        if (codigo != null) {
            for (char c : codigo.toCharArray()) {
                sb.append(
                        "<span style=\"display: inline-block; width: 42px; height: 50px; line-height: 50px; margin: 0 4px; background: #f5f0e8; border: 2px solid #16324f; border-radius: 10px; font-size: 24px; font-weight: 800; color: #16324f; text-align: center; font-family: monospace;\">")
                        .append(c)
                        .append("</span>");
            }
        }
        String nombreSeguro = (nombre != null && !nombre.isBlank()) ? nombre : "viajero";
        return """
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #e2d9cc; border-radius: 14px; overflow: hidden;">
                    <div style="background: linear-gradient(135deg, #16324f, #1f4870); padding: 26px 28px; color: #ffffff;">
                        <h1 style="margin: 0; font-size: 22px; font-weight: 700;">Hotel Paraíso</h1>
                        <p style="margin: 4px 0 0; font-size: 13px; opacity: 0.9;">Restablecimiento de Contraseña</p>
                    </div>
                    <div style="padding: 28px; color: #1e293b; line-height: 1.6;">
                        <h2 style="margin-top: 0; font-size: 18px; color: #16324f;">Hola, %s</h2>
                        <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta. Ingresa el siguiente <strong>código de 6 dígitos</strong> para continuar:</p>
                        <div style="text-align: center; margin: 26px 0; padding: 18px; background: #fcfaf7; border-radius: 12px; border: 1px dashed #e2d9cc;">
                            <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 1.5px; color: #627d98; margin-bottom: 10px; font-weight: 700;">Código de un solo uso</div>
                            <div>%s</div>
                        </div>
                        <div style="text-align: center; margin: 18px 0;">
                            <a href="%s" style="background: #b85d38; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
                                Ir a restablecer contraseña
                            </a>
                        </div>
                        <p style="font-size: 12px; color: #64748b; margin-top: 18px; text-align: center;">
                            Este código es válido durante <strong>%d minutos</strong> y permite máximo <strong>5 intentos</strong>. Si no solicitaste este cambio, ignora este mensaje.
                        </p>
                    </div>
                </div>
                """
                .formatted(nombreSeguro, sb.toString(), enlace, minutos);
    }

    /**
     * Envía de forma asíncrona un correo de confirmación de seguridad cuando el
     * usuario actualiza su contraseña.
     */
    @Async("mailTaskExecutor")
    public CompletableFuture<Boolean> enviarCorreoCambioPassword(String destinatario, String nombreUsuario) {
        if (destinatario == null || destinatario.isBlank()) {
            return CompletableFuture.completedFuture(false);
        }
        String correoDestino = destinatario.trim();
        String baseUrl = frontendUrl.endsWith("/") ? frontendUrl.substring(0, frontendUrl.length() - 1) : frontendUrl;
        String enlaceRecuperacion = baseUrl + "/recuperar-password?email=" + correoDestino;
        String fechaHora = ZonedDateTime.now(ZoneId.of("America/Mexico_City"))
                .format(DateTimeFormatter.ofPattern("dd/MM/yyyy 'a las' HH:mm 'hrs'"));

        if (!isMailTransportConfigured()) {
            log.info("[SEGURIDAD - MODO LOCAL SIN CORREO] Aviso de cambio de contraseña generado para {} ({}).",
                    correoDestino, fechaHora);
            return CompletableFuture.completedFuture(false);
        }

        try {
            String html = construirPlantillaCambioPasswordHtml(nombreUsuario, fechaHora, enlaceRecuperacion);
            enviarCorreo(
                    "Hotel Paraíso - Seguridad",
                    correoDestino,
                    "Confirmación: tu contraseña ha sido actualizada - Hotel Paraíso",
                    html,
                    null,
                    null);
            log.info("Correo de confirmación de cambio de contraseña enviado a {}", correoDestino);
            return CompletableFuture.completedFuture(true);
        } catch (Exception e) {
            log.error("No se pudo enviar el correo de confirmación de cambio de contraseña a {}: {}", correoDestino,
                    e.getMessage());
            return CompletableFuture.completedFuture(false);
        }
    }

    private String construirPlantillaCambioPasswordHtml(String nombre, String fechaHora, String enlaceRecuperacion) {
        String nombreSeguro = (nombre != null && !nombre.isBlank())
                ? nombre.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                : "viajero";
        return """
                <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 580px; margin: 0 auto; background: #ffffff; border: 1px solid #e2d9cc; border-radius: 14px; overflow: hidden;">
                    <div style="background: linear-gradient(135deg, #f5f0e8, #fcfaf7); padding: 24px 28px; border-bottom: 1px solid #e2d9cc; border-top: 3px solid #b85d38;">
                        <h1 style="margin: 0; font-size: 22px; font-weight: 700; color: #16324f;">Hotel Paraíso</h1>
                        <p style="margin: 4px 0 0; font-size: 12px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; color: #b85d38;">Costa &amp; Hospitalidad · Aviso de Seguridad</p>
                    </div>
                    <div style="padding: 28px; color: #16324f; line-height: 1.6;">
                        <h2 style="margin-top: 0; font-size: 18px; color: #16324f;">Hola, %s</h2>
                        <p>Te confirmamos que la contraseña de tu cuenta en <strong>Hotel Paraíso</strong> fue actualizada correctamente el <strong>%s</strong>.</p>
                        <div style="margin: 22px 0; padding: 14px 16px; background: #fcfaf7; border-left: 3px solid #2d5a43; border-radius: 0 10px 10px 0; font-size: 13px; color: #486581;">
                            Por tu seguridad, todas las sesiones anteriores en otros dispositivos fueron cerradas automáticamente.
                        </div>
                        <p style="font-size: 13px; color: #486581;">
                            Si tú realizaste este cambio, no necesitas hacer nada más. Si <strong>no reconoces</strong> esta actividad, restablece tu contraseña de inmediato:
                        </p>
                        <div style="text-align: center; margin: 22px 0;">
                            <a href="%s" style="background: #b85d38; color: #ffffff; text-decoration: none; padding: 11px 22px; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block;">
                                Restablecer mi contraseña
                            </a>
                        </div>
                    </div>
                </div>
                """
                .formatted(nombreSeguro, fechaHora, enlaceRecuperacion);
    }
}