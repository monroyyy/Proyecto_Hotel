-- Migración V14: Catálogo completo e idempotente de las 5 sedes activas, 8 tipos de habitación y 26 habitaciones.
-- Funciona de manera idéntica tanto sobre una base MySQL 8 limpia (antes de R__seed_catalogo_inicial.sql)
-- como sobre hotel_db existente o una base híbrida donde R__seed_catalogo_inicial.sql haya corrido previamente.

-- 1) Normalizar Hotel Paraíso y Hotel Paraíso Ejecutivo si un R__seed previo dejó datos antiguos de CDMX/teléfono
UPDATE `hotel`
   SET `ciudad` = 'Cancún',
       `telefono` = CASE
           WHEN `telefono` = '5512345678'
            AND NOT EXISTS (SELECT 1 FROM (SELECT `id_hotel` FROM `hotel` WHERE `telefono` = '7115468793') AS x)
           THEN '7115468793'
           ELSE `telefono`
       END
 WHERE `nombre` = 'Hotel Paraíso'
   AND `email` = 'contacto@hotelparaiso.com'
   AND `ciudad` = 'Ciudad de México';

UPDATE `hotel`
   SET `telefono` = '7116542198'
 WHERE `nombre` = 'Hotel Paraíso Ejecutivo'
   AND `email` = 'contacto@hotelparaisoejecutivo.com'
   AND `telefono` = '5587654321'
   AND NOT EXISTS (SELECT 1 FROM (SELECT `id_hotel` FROM `hotel` WHERE `telefono` = '7116542198') AS x);

-- 2) Insertar en orden canónico las 5 sedes activas (Hotel Paraíso = id 1 y Ejecutivo = id 2 en BD limpia)
INSERT IGNORE INTO `hotel` (`nombre`, `direccion`, `ciudad`, `telefono`, `email`, `activo`, `descripcion`, `tag_editorial`, `latitud`, `longitud`)
SELECT 'Hotel Paraíso', 'Av. Reforma #125, Col. Centro', 'Cancún', '7115468793', 'contacto@hotelparaiso.com', TRUE,
       'Alberca infinity & Terraza con horizonte caribeño', 'Resort Insignia', 21.161908, -86.851528
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `hotel`
    WHERE `nombre` = 'Hotel Paraíso' OR `email` = 'contacto@hotelparaiso.com' OR `telefono` = '7115468793'
);

INSERT IGNORE INTO `hotel` (`nombre`, `direccion`, `ciudad`, `telefono`, `email`, `activo`, `descripcion`, `tag_editorial`, `latitud`, `longitud`)
SELECT 'Hotel Paraíso Ejecutivo', 'Av. Insurgentes Sur #850, Col. Del Valle', 'Ciudad de México', '7116542198', 'contacto@hotelparaisoejecutivo.com', TRUE,
       'Terraza gastronómica de autor & Concierge ejecutivo', 'Distrito Financiero', 19.432608, -99.133209
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `hotel`
    WHERE `nombre` = 'Hotel Paraíso Ejecutivo' OR `email` = 'contacto@hotelparaisoejecutivo.com' OR `telefono` = '7116542198'
);

INSERT IGNORE INTO `hotel` (`nombre`, `direccion`, `ciudad`, `telefono`, `email`, `activo`, `descripcion`, `tag_editorial`, `latitud`, `longitud`)
SELECT 'Hotel UAEM', 'UAEM', 'Atlacomulco', '7114568791', 'uaem@gmail.com', TRUE,
       'Arquitectura sobria & Silencio para desconectar', 'Refugio de Valle', 19.799500, -99.873600
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `hotel`
    WHERE `nombre` = 'Hotel UAEM' OR `email` = 'uaem@gmail.com' OR `telefono` = '7114568791'
);

INSERT IGNORE INTO `hotel` (`nombre`, `direccion`, `ciudad`, `telefono`, `email`, `activo`, `descripcion`, `tag_editorial`, `latitud`, `longitud`)
SELECT 'Hotel Los Arcos', 'Av. Vallarta 450, Col. Americana', 'Guadalajara', '3331234567', 'reservas@losarcos.com', TRUE,
       'Galería de arcos coloniales & Maderas nobles', 'Cultura & Tradición', 20.659698, -103.349609
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `hotel`
    WHERE `nombre` = 'Hotel Los Arcos' OR `email` = 'reservas@losarcos.com' OR `telefono` = '3331234567'
);

INSERT IGNORE INTO `hotel` (`nombre`, `direccion`, `ciudad`, `telefono`, `email`, `activo`, `descripcion`, `tag_editorial`, `latitud`, `longitud`)
SELECT 'Hotel Costa Azul', 'Costera Miguel Alemán 880', 'Acapulco', '7449876543', 'reservas@costaazulhotel.com', TRUE,
       'Vistas panorámicas & Atardeceres dorados en acantilado', 'Bahía Histórica', 16.853109, -99.823653
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM `hotel`
    WHERE `nombre` = 'Hotel Costa Azul' OR `email` = 'reservas@costaazulhotel.com' OR `telefono` = '7449876543'
);

-- 3) Completar metadata editorial/geolocalización de V10 para sedes sembradas previamente sin esas columnas
UPDATE `hotel`
   SET `descripcion` = COALESCE(`descripcion`, 'Alberca infinity & Terraza con horizonte caribeño'),
       `tag_editorial` = COALESCE(`tag_editorial`, 'Resort Insignia'),
       `latitud` = COALESCE(`latitud`, 21.161908),
       `longitud` = COALESCE(`longitud`, -86.851528)
 WHERE `nombre` = 'Hotel Paraíso' AND `ciudad` = 'Cancún';

UPDATE `hotel`
   SET `descripcion` = COALESCE(`descripcion`, 'Terraza gastronómica de autor & Concierge ejecutivo'),
       `tag_editorial` = COALESCE(`tag_editorial`, 'Distrito Financiero'),
       `latitud` = COALESCE(`latitud`, 19.432608),
       `longitud` = COALESCE(`longitud`, -99.133209)
 WHERE `nombre` = 'Hotel Paraíso Ejecutivo' AND `ciudad` = 'Ciudad de México';

UPDATE `hotel`
   SET `descripcion` = COALESCE(`descripcion`, 'Arquitectura sobria & Silencio para desconectar'),
       `tag_editorial` = COALESCE(`tag_editorial`, 'Refugio de Valle'),
       `latitud` = COALESCE(`latitud`, 19.799500),
       `longitud` = COALESCE(`longitud`, -99.873600)
 WHERE `nombre` = 'Hotel UAEM' AND `ciudad` = 'Atlacomulco';

UPDATE `hotel`
   SET `descripcion` = COALESCE(`descripcion`, 'Galería de arcos coloniales & Maderas nobles'),
       `tag_editorial` = COALESCE(`tag_editorial`, 'Cultura & Tradición'),
       `latitud` = COALESCE(`latitud`, 20.659698),
       `longitud` = COALESCE(`longitud`, -103.349609)
 WHERE `nombre` = 'Hotel Los Arcos' AND `ciudad` = 'Guadalajara';

UPDATE `hotel`
   SET `descripcion` = COALESCE(`descripcion`, 'Vistas panorámicas & Atardeceres dorados en acantilado'),
       `tag_editorial` = COALESCE(`tag_editorial`, 'Bahía Histórica'),
       `latitud` = COALESCE(`latitud`, 16.853109),
       `longitud` = COALESCE(`longitud`, -99.823653)
 WHERE `nombre` = 'Hotel Costa Azul' AND `ciudad` = 'Acapulco';

-- 4) Insertar en orden canónico los 8 tipos de habitación (los 5 base primero para alinear id_tipo 1..5 con R__seed)
INSERT INTO `tipo_habitacion` (`nombre`, `capacidad`, `descripcion`, `precio_base`)
SELECT 'Habitación Individual', 1, 'Habitación para un huésped con cama individual', 850.00
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tipo_habitacion` WHERE LOWER(TRIM(`nombre`)) = LOWER('Habitación Individual'));

INSERT INTO `tipo_habitacion` (`nombre`, `capacidad`, `descripcion`, `precio_base`)
SELECT 'Habitación Doble', 2, 'Habitación para dos huéspedes con dos camas individuales', 1200.00
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tipo_habitacion` WHERE LOWER(TRIM(`nombre`)) = LOWER('Habitación Doble'));

INSERT INTO `tipo_habitacion` (`nombre`, `capacidad`, `descripcion`, `precio_base`)
SELECT 'Habitación Matrimonial', 2, 'Habitación para dos huéspedes con una cama matrimonial', 1300.00
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tipo_habitacion` WHERE LOWER(TRIM(`nombre`)) = LOWER('Habitación Matrimonial'));

INSERT INTO `tipo_habitacion` (`nombre`, `capacidad`, `descripcion`, `precio_base`)
SELECT 'Habitación Familiar', 4, 'Habitación amplia para hasta cuatro huéspedes', 1800.00
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tipo_habitacion` WHERE LOWER(TRIM(`nombre`)) = LOWER('Habitación Familiar'));

INSERT INTO `tipo_habitacion` (`nombre`, `capacidad`, `descripcion`, `precio_base`)
SELECT 'Suite Ejecutiva', 2, 'Habitación amplia con área de descanso y servicios adicionales', 2200.00
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tipo_habitacion` WHERE LOWER(TRIM(`nombre`)) = LOWER('Suite Ejecutiva'));

INSERT INTO `tipo_habitacion` (`nombre`, `capacidad`, `descripcion`, `precio_base`)
SELECT 'Estudiante', 2, 'Habitación funcional con escritorio para estancias de estudio', 1000.00
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tipo_habitacion` WHERE LOWER(TRIM(`nombre`)) = LOWER('Estudiante'));

INSERT INTO `tipo_habitacion` (`nombre`, `capacidad`, `descripcion`, `precio_base`)
SELECT 'Master Suite', 4, 'Suite de lujo con sala de estar, jacuzzi y vista panorámica', 2800.00
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tipo_habitacion` WHERE LOWER(TRIM(`nombre`)) = LOWER('Master Suite'));

INSERT INTO `tipo_habitacion` (`nombre`, `capacidad`, `descripcion`, `precio_base`)
SELECT 'Villa Frente al Mar', 6, 'Villa exclusiva de lujo con alberca privada, terraza y acceso directo a la playa', 4500.00
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM `tipo_habitacion` WHERE LOWER(TRIM(`nombre`)) = LOWER('Villa Frente al Mar'));

-- 5) Insertar las 26 habitaciones de forma idempotente (primero las 10 base de Hotel Paraíso y Ejecutivo para alinear id 1..10 con R__seed)
INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Individual'), '101', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Doble'), '102', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Matrimonial'), '201', 2, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Familiar'), '202', 2, 'Mantenimiento'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Suite Ejecutiva'), '301', 3, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Individual'), '101', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso Ejecutivo';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Doble'), '102', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso Ejecutivo';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Matrimonial'), '201', 2, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso Ejecutivo';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Familiar'), '202', 2, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso Ejecutivo';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Suite Ejecutiva'), '301', 3, 'Mantenimiento'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso Ejecutivo';

-- 6a habitación de Hotel Paraíso (#27 Estudiante)
INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Estudiante'), '27', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Paraíso';

-- 5 habitaciones de Hotel UAEM (Atlacomulco)
INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Estudiante'), '101', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel UAEM';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Individual'), '102', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel UAEM';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Doble'), '201', 2, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel UAEM';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Matrimonial'), '202', 2, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel UAEM';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Familiar'), '301', 3, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel UAEM';

-- 5 habitaciones de Hotel Los Arcos (Guadalajara)
INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Master Suite'), '501', 5, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Los Arcos';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Individual'), '101', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Los Arcos';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Doble'), '201', 2, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Los Arcos';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Matrimonial'), '301', 3, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Los Arcos';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Suite Ejecutiva'), '401', 4, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Los Arcos';

-- 5 habitaciones de Hotel Costa Azul (Acapulco)
INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Villa Frente al Mar'), 'Villa 10', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Costa Azul';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Doble'), '101', 1, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Costa Azul';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Matrimonial'), '201', 2, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Costa Azul';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Habitación Familiar'), '202', 2, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Costa Azul';

INSERT IGNORE INTO `habitacion` (`id_hotel`, `id_tipo`, `numero`, `piso`, `estado`)
SELECT h.`id_hotel`, (SELECT MIN(t.`id_tipo`) FROM `tipo_habitacion` t WHERE t.`nombre` = 'Suite Ejecutiva'), '301', 3, 'Disponible'
FROM `hotel` h WHERE h.`nombre` = 'Hotel Costa Azul';
