-- Migración V13: Garantizar un mínimo de 5 tipos de habitación y 5 habitaciones distintas por cada hotel activo.
-- Idempotente mediante INSERT IGNORE (respeta la restricción única uq_habitacion_hotel_numero).
-- Hotel Paraíso (6 habs / 6 tipos) y Hotel Paraíso Ejecutivo (5 habs / 5 tipos) ya cumplen el mínimo;
-- se completan Hotel UAEM, Hotel Los Arcos y Hotel Costa Azul con 4 habitaciones de 4 tipos distintos cada uno.

-- 1) Hotel UAEM (Atlacomulco): ya cuenta con #101 (Estudiante). Se agregan 4 tipos distintos:
INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '102', 1, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Individual'
WHERE h.nombre = 'Hotel UAEM';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '201', 2, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Doble'
WHERE h.nombre = 'Hotel UAEM';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '202', 2, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Matrimonial'
WHERE h.nombre = 'Hotel UAEM';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '301', 3, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Familiar'
WHERE h.nombre = 'Hotel UAEM';

-- 2) Hotel Los Arcos (Guadalajara): ya cuenta con #501 (Master Suite). Se agregan 4 tipos distintos:
INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '101', 1, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Individual'
WHERE h.nombre = 'Hotel Los Arcos';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '201', 2, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Doble'
WHERE h.nombre = 'Hotel Los Arcos';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '301', 3, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Matrimonial'
WHERE h.nombre = 'Hotel Los Arcos';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '401', 4, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Suite Ejecutiva'
WHERE h.nombre = 'Hotel Los Arcos';

-- 3) Hotel Costa Azul (Acapulco): ya cuenta con #Villa 10 (Villa Frente al Mar). Se agregan 4 tipos distintos:
INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '101', 1, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Doble'
WHERE h.nombre = 'Hotel Costa Azul';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '201', 2, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Matrimonial'
WHERE h.nombre = 'Hotel Costa Azul';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '202', 2, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Habitación Familiar'
WHERE h.nombre = 'Hotel Costa Azul';

INSERT IGNORE INTO habitacion (id_hotel, id_tipo, numero, piso, estado)
SELECT h.id_hotel, t.id_tipo, '301', 3, 'Disponible'
FROM hotel h JOIN tipo_habitacion t ON t.nombre = 'Suite Ejecutiva'
WHERE h.nombre = 'Hotel Costa Azul';
