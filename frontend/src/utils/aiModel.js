/**
 * Determina el motor de inteligencia artificial por defecto para el asistente
 * según la variable de entorno VITE_DEFAULT_AI_MODEL o el dominio de ejecución.
 *
 * - Si VITE_DEFAULT_AI_MODEL es 'gemini' u 'ollama' (sin distinguir mayúsculas),
 *   respeta explícitamente ese valor.
 * - Si no se define o no es válido, usa 'gemini' en dominios remotos de producción
 *   y mantiene 'ollama' en entornos locales ('localhost' o '127.0.0.1').
 *
 * @param {string} [envModelOverride] Sobrescritura opcional del modelo (útil en pruebas).
 * @param {string} [hostnameOverride] Sobrescritura opcional del hostname (útil en pruebas).
 * @returns {'gemini' | 'ollama'} Identificador del modelo inicial de IA.
 */
export function obtenerModeloIaPorDefecto(envModelOverride, hostnameOverride) {
    // Acceso estático directo a import.meta.env.VITE_DEFAULT_AI_MODEL para sustitución en build de Vite
    const rawEnv = envModelOverride !== undefined
        ? envModelOverride
        : (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_DEFAULT_AI_MODEL : '');
    const envModel = String(rawEnv || '').trim().toLowerCase();

    if (envModel === 'gemini' || envModel === 'ollama') {
        return envModel;
    }

    const hostname = hostnameOverride !== undefined
        ? String(hostnameOverride || '')
        : (typeof window !== 'undefined' ? window.location.hostname : '');

    // En despliegues remotos (como Vercel) usar Gemini por defecto; en local conservar Ollama
    const esHostRemoto = Boolean(hostname) && hostname !== 'localhost' && hostname !== '127.0.0.1';
    return esHostRemoto ? 'gemini' : 'ollama';
}
