import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
    BedDouble, Calendar, Users, CheckCircle2, XCircle, MapPin,
    Search, CalendarCheck, Edit3, RefreshCw, Star, Wifi, Tv,
    Wind, Coffee, ShieldCheck, Waves, Utensils, Clock, Sparkles,
    ArrowRight, Info, SlidersHorizontal, User, Award, Phone,
    Mail, Check, HelpCircle, FileText, Sun, LogOut, Hotel,
    Lock, KeyRound, Eye, EyeOff, Moon, AlertCircle, CalendarPlus, Bell,
    UserPlus, LogIn, Printer, RotateCcw, List, LayoutGrid, Plus
} from 'lucide-react';
import {
    getHoteles,
    getHabitaciones,
    getMisReservas,
    crearReserva,
    cancelarReserva,
    actualizarReserva,
    agregarDiaExtraHabitacion,
    getReembolsoReserva,
    cambiarPasswordUsuario
} from '../api/hotelApi';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';
import EstadoBadge from '../components/EstadoBadge';
import MexicoMicroMap from '../components/MexicoMicroMap';
import IMAGENES_HOTEL from '../data/imagenes';
import { imprimirComprobanteReserva } from '../utils/reservaComprobante';
import './PortalHuespedPage.css';

// Formateador elegante de fechas para tarjetas de itinerario / check-in
function formatFechaItinerario(fechaStr) {
    if (!fechaStr) return { dia: '--', mes: '', anio: '', diaSemana: '', diaSemanaCompleto: '', corto: '' };
    try {
        const [y, m, d] = fechaStr.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        const dias = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        const diasCompletos = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const mesesCompletos = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        const dia = String(d).padStart(2, '0');
        return {
            dia,
            mes: meses[dt.getMonth()] || '',
            mesCompleto: mesesCompletos[dt.getMonth()] || '',
            anio: String(y),
            diaSemana: dias[dt.getDay()] || '',
            diaSemanaCompleto: diasCompletos[dt.getDay()] || '',
            corto: `${dias[dt.getDay()]}, ${dia} ${meses[dt.getMonth()]} ${y}`
        };
    } catch {
        return { dia: fechaStr, mes: '', anio: '', diaSemana: '', diaSemanaCompleto: '', corto: fechaStr };
    }
}

const FALLBACK_ROOM_IMG = 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80';

// Resuelve metadata editorial desde la BD del hotel con fallback al preset visual local
function obtenerPresetHotel(hotel) {
    const texto = `${hotel?.nombre || ''} ${hotel?.ciudad || ''}`.toLowerCase();
    if (texto.includes('canc')) {
        return {
            numero: '01',
            slug: 'cancun',
            imagen: IMAGENES_HOTEL.heroCosta.webp,
            alt: IMAGENES_HOTEL.heroCosta.alt,
            tag: 'Resort Insignia',
            vibe: 'Alberca infinity & Terraza con horizonte caribeño',
            amenidades: ['Playa Privada', 'Spa Cenote', 'Cena Frente al Mar'],
            clima: { temp: '28°C', condicion: 'Soleado' },
            precioDesde: 2200
        };
    }
    if (texto.includes('ejecutivo') || texto.includes('ciudad de m') || texto.includes('reforma') || texto.includes('valle')) {
        return {
            numero: '02',
            slug: 'cdmx',
            imagen: IMAGENES_HOTEL.restaurante.webp,
            alt: IMAGENES_HOTEL.restaurante.alt,
            tag: 'Distrito Financiero',
            vibe: 'Terraza gastronómica de autor & Concierge ejecutivo',
            amenidades: ['Alta Cocina', 'Business Lounge', 'Vistas a Reforma'],
            clima: { temp: '22°C', condicion: 'Templado' },
            precioDesde: 1950
        };
    }
    if (texto.includes('acapulco') || texto.includes('costa') || texto.includes('mar')) {
        return {
            numero: '03',
            slug: 'acapulco',
            imagen: IMAGENES_HOTEL.alberca.webp,
            alt: IMAGENES_HOTEL.alberca.alt,
            tag: 'Bahía Histórica',
            vibe: 'Vistas panorámicas & Atardeceres dorados en acantilado',
            amenidades: ['Club de Playa', 'Piscina Panorámica', 'Coctelería de Autor'],
            clima: { temp: '30°C', condicion: 'Cálido' },
            precioDesde: 1800
        };
    }
    if (texto.includes('guadalajara') || texto.includes('arcos')) {
        return {
            numero: '04',
            slug: 'guadalajara',
            imagen: IMAGENES_HOTEL.recepcion.webp,
            alt: IMAGENES_HOTEL.recepcion.alt,
            tag: 'Cultura & Tradición',
            vibe: 'Galería de arcos coloniales & Maderas nobles',
            amenidades: ['Patio Colonial', 'Cata de Tequila', 'Arte Mexicano'],
            clima: { temp: '26°C', condicion: 'Despejado' },
            precioDesde: 1300
        };
    }
    if (texto.includes('atlacomulco') || texto.includes('uaem')) {
        return {
            numero: '05',
            slug: 'atlacomulco',
            imagen: IMAGENES_HOTEL.habitacionEjecutiva.webp,
            alt: IMAGENES_HOTEL.habitacionEjecutiva.alt,
            tag: 'Refugio de Valle',
            vibe: 'Arquitectura sobria & Silencio para desconectar',
            amenidades: ['Jardín Zen', 'Chimenea en Suite', 'Silencio de Valle'],
            clima: { temp: '19°C', condicion: 'Fresco' },
            precioDesde: 850
        };
    }
    return {
        numero: '01',
        slug: 'destino',
        imagen: IMAGENES_HOTEL.heroCosta.webp,
        alt: hotel?.nombre || 'Hotel Paraíso',
        tag: 'Destino Paraíso',
        vibe: 'Hospitalidad y calma mexicana',
        amenidades: ['Vistas Panorámicas', 'Concierge 24/7'],
        clima: { temp: '25°C', condicion: 'Despejado' },
        precioDesde: 1200
    };
}

function obtenerPerfilHotel(hotel) {
    const preset = obtenerPresetHotel(hotel);
    return {
        ...preset,
        imagen: hotel?.imagenUrl || preset.imagen,
        fallbackImagen: preset.imagen,
        alt: hotel?.nombre ? `${hotel.nombre} en ${hotel.ciudad || 'México'}` : preset.alt,
        tag: hotel?.tagEditorial || preset.tag,
        vibe: hotel?.descripcion || preset.vibe
    };
}

function obtenerImagenHotel(hotel) {
    return obtenerPerfilHotel(hotel).imagen;
}

function obtenerPresetHabitacion(hab) {
    const tipo = (hab?.tipoHabitacion?.nombre || '').toLowerCase();
    if (tipo.includes('suite')) return IMAGENES_HOTEL.suiteVistaMar.webp;
    if (tipo.includes('familiar')) return IMAGENES_HOTEL.habitacionFamiliar.webp;
    if (tipo.includes('matrimonial') || tipo.includes('queen') || tipo.includes('king')) return IMAGENES_HOTEL.habitacionDoble.webp;
    if (tipo.includes('doble')) return IMAGENES_HOTEL.habitacionDoble.webp;
    if (tipo.includes('ejecutiv') || tipo.includes('individual') || tipo.includes('sencill')) return IMAGENES_HOTEL.habitacionEjecutiva.webp;
    return IMAGENES_HOTEL.suiteVistaMar.webp;
}

function obtenerImagenHabitacion(hab) {
    return hab?.tipoHabitacion?.imagenUrl || obtenerPresetHabitacion(hab);
}

function aplicarFallbackImagen(e, presetUrl) {
    const img = e.currentTarget;
    if (!img.dataset.fallbackStage && presetUrl && img.getAttribute('src') !== presetUrl) {
        img.dataset.fallbackStage = 'preset';
        img.src = presetUrl;
        return;
    }
    if (img.dataset.fallbackStage !== 'final') {
        img.dataset.fallbackStage = 'final';
        img.src = FALLBACK_ROOM_IMG;
    }
}

function obtenerAltHabitacion(hab) {
    const tipo = (hab?.tipoHabitacion?.nombre || '').toLowerCase();
    if (tipo.includes('suite')) return IMAGENES_HOTEL.suiteVistaMar.alt;
    if (tipo.includes('familiar')) return IMAGENES_HOTEL.habitacionFamiliar.alt;
    if (tipo.includes('matrimonial') || tipo.includes('doble')) return IMAGENES_HOTEL.habitacionDoble.alt;
    if (tipo.includes('ejecutiv') || tipo.includes('individual')) return IMAGENES_HOTEL.habitacionEjecutiva.alt;
    return `Habitación ${hab?.tipoHabitacion?.nombre || ''} de Hotel Paraíso`;
}

function obtenerSuperficieHabitacion(hab) {
    const tipo = (hab?.tipoHabitacion?.nombre || '').toLowerCase();
    if (tipo.includes('suite')) return '58 m² · Terraza privada con vista al mar';
    if (tipo.includes('familiar')) return '52 m² · Doble estancia y balcón';
    if (tipo.includes('matrimonial')) return '38 m² · Cama King Size de lino';
    if (tipo.includes('doble')) return '40 m² · 2 Camas Queen Size';
    return '30 m² · Escritorio ejecutivo y luz natural';
}

function obtenerAmenidadesHabitacion(hab) {
    const tipo = (hab?.tipoHabitacion?.nombre || '').toLowerCase();
    const base = [
        { icon: Wifi, label: 'Wi-Fi 6' },
        { icon: Wind, label: 'Clima independiente' },
        { icon: Tv, label: 'Smart TV 55"' }
    ];
    if (tipo.includes('suite')) {
        base.push({ icon: Coffee, label: 'Cafetera espresso' });
        base.push({ icon: Waves, label: 'Acceso spa' });
    } else if (tipo.includes('familiar')) {
        base.push({ icon: Utensils, label: 'Área familiar' });
        base.push({ icon: Waves, label: 'Alberca' });
    } else {
        base.push({ icon: Coffee, label: 'Cafetera en suite' });
    }
    return base;
}

// Calcula tarifa exacta del portal replicando la regla del backend (temporada alta +25% en Jul, Ago y Dic)
function calcularTarifaPortal(precioBase, entradaStr, salidaStr, cuna = false, camaExtra = false) {
    const base = Number(precioBase || 0);
    if (!entradaStr || !salidaStr || base <= 0) {
        return { noches: 1, nochesTemporadaAlta: 0, total: base, anticipo: Number((base * 0.5).toFixed(2)) };
    }
    const dIni = new Date(entradaStr + 'T12:00:00');
    const dFin = new Date(salidaStr + 'T12:00:00');
    let noches = 0;
    let nochesTemporadaAlta = 0;
    let subtotal = 0;
    for (let d = new Date(dIni); d < dFin; d.setDate(d.getDate() + 1)) {
        noches++;
        const mes = d.getMonth() + 1;
        if (mes === 7 || mes === 8 || mes === 12) {
            nochesTemporadaAlta++;
            subtotal += base * 1.25;
        } else {
            subtotal += base;
        }
    }
    if (noches === 0) {
        noches = 1;
        subtotal = base;
    }
    let extras = 0;
    if (cuna) extras += 100 * noches;
    if (camaExtra) extras += 250 * noches;
    const total = Number((subtotal + extras).toFixed(2));
    return { noches, nochesTemporadaAlta, total, anticipo: Number((total * 0.5).toFixed(2)) };
}

// Helper para formatear una fecha Date a YYYY-MM-DD en zona horaria LOCAL (evita salto de día en UTC después de las 18:00)
function obtenerFechaLocalIso(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

// Helper para sumar días a una fecha YYYY-MM-DD en hora local
function sumarDiasFecha(fechaStr, dias) {
    const base = fechaStr ? new Date(fechaStr + 'T12:00:00') : new Date();
    base.setDate(base.getDate() + Number(dias));
    return obtenerFechaLocalIso(base);
}

// Formatea fecha YYYY-MM-DD en formato legible corto ("04 Nov" o "04 Nov 2026")
function formatearFechaOcupacion(fechaStr, incluirAnio = false) {
    if (!fechaStr) return '—';
    const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const partes = String(fechaStr).split('T')[0].split('-');
    if (partes.length !== 3) return fechaStr;
    const anio = partes[0];
    const mes = meses[parseInt(partes[1], 10) - 1] || partes[1];
    const dia = partes[2];
    return incluirAnio ? `${dia} ${mes} ${anio}` : `${dia} ${mes}`;
}

// Evalúa si una habitación está libre en el rango [entradaStr, salidaStr) y calcula sus fechas de ocupación y desocupación
function evaluarDisponibilidadHabitacion(hab, entradaStr, salidaStr) {
    const estadoNorm = (hab?.estado || '').toLowerCase();
    if (estadoNorm === 'mantenimiento') {
        return {
            esVendible: false,
            disponibleEnFechas: false,
            conflicto: null,
            proximaOcupacion: null,
            fechaLiberacion: null,
            periodos: []
        };
    }

    // Rechazar fechas en el pasado o invertidas (salida <= entrada) para no mostrar "Fechas disponibles" ni habilitar el envío
    const hoyIso = obtenerFechaLocalIso();
    if (entradaStr && entradaStr < hoyIso) {
        return {
            esVendible: true,
            disponibleEnFechas: false,
            conflicto: null,
            proximaOcupacion: null,
            fechaLiberacion: hoyIso,
            errorFechas: 'La fecha de entrada no puede estar en el pasado.',
            periodos: Array.isArray(hab?.periodosOcupados) ? hab.periodosOcupados : []
        };
    }
    if (entradaStr && salidaStr && salidaStr <= entradaStr) {
        return {
            esVendible: true,
            disponibleEnFechas: false,
            conflicto: null,
            proximaOcupacion: null,
            fechaLiberacion: null,
            errorFechas: 'La fecha de salida debe ser posterior a la fecha de entrada.',
            periodos: Array.isArray(hab?.periodosOcupados) ? hab.periodosOcupados : []
        };
    }

    const periodos = Array.isArray(hab?.periodosOcupados) ? hab.periodosOcupados : [];
    const conflicto = (entradaStr && salidaStr)
        ? periodos.find(p => p.fechaEntrada && p.fechaSalida && p.fechaEntrada < salidaStr && p.fechaSalida > entradaStr) || null
        : null;

    let fechaLiberacion = conflicto
        ? conflicto.fechaSalida
        : (hab?.fechaOcupacionFin || periodos[0]?.fechaSalida || null);

    if (conflicto && fechaLiberacion) {
        let cursor = fechaLiberacion;
        for (const p of periodos) {
            if (p.fechaEntrada && p.fechaSalida && p.fechaEntrada <= cursor && p.fechaSalida > cursor) {
                cursor = p.fechaSalida;
            }
        }
        fechaLiberacion = cursor;
    }

    const proximaOcupacion = conflicto || periodos[0] || (hab?.fechaOcupacionInicio && hab?.fechaOcupacionFin ? {
        fechaEntrada: hab.fechaOcupacionInicio,
        fechaSalida: hab.fechaOcupacionFin,
        estado: hab.estadoReservaActiva || hab.estado
    } : null);

    return {
        esVendible: true,
        disponibleEnFechas: !conflicto,
        conflicto,
        proximaOcupacion,
        fechaLiberacion,
        periodos
    };
}

export default function PortalHuespedPage({ initialSection = 'explorar' }) {
    const { user, isAuthenticated, navigate, logout, updateProfile, updateToken } = useAuth();
    const [activeSection, setActiveSection] = useState(initialSection);
    const [heroIndex, setHeroIndex] = useState(0);
    const [modalRequiereSesion, setModalRequiereSesion] = useState(null);
    const [hoverHotelId, setHoverHotelId] = useState(null);
    const [autoHotelIdx, setAutoHotelIdx] = useState(0);
    const [acordeonPausado, setAcordeonPausado] = useState(false);

    const [hoteles, setHoteles] = useState([]);
    const [habitaciones, setHabitaciones] = useState([]);
    const [misReservas, setMisReservas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

    // Fechas por defecto en zona horaria local (hoy y +2 noches)
    const todayStr = obtenerFechaLocalIso();
    const defaultCheckoutStr = sumarDiasFecha(todayStr, 2);

    const [filtroHotel, setFiltroHotel] = useState('TODOS');
    const [filtroCategoria, setFiltroCategoria] = useState('TODAS');
    const [filtroCapacidad, setFiltroCapacidad] = useState(1);
    const [ordenCatalogo, setOrdenCatalogo] = useState('DESTACADOS');
    const [vistaCatalogo, setVistaCatalogo] = useState('LISTA');
    const [fechaEntrada, setFechaEntrada] = useState(todayStr);
    const [fechaSalida, setFechaSalida] = useState(defaultCheckoutStr);
    const [busquedaTexto, setBusquedaTexto] = useState('');
    const [panelBusquedaMovil, setPanelBusquedaMovil] = useState(false);

    // Filtro en Mis Reservaciones
    const [filtroEstadoReserva, setFiltroEstadoReserva] = useState('TODAS');
    const [voucherReserva, setVoucherReserva] = useState(null);
    const [reservaInstruccionesPago, setReservaInstruccionesPago] = useState(null);

    // Modal de Ficha Técnica de Habitación
    const [habitacionDetalle, setHabitacionDetalle] = useState(null);

    // Modal de Reservación (con selector interactivo de noches)
    const [habitacionSeleccionada, setHabitacionSeleccionada] = useState(null);
    const [fechaMinimaReserva, setFechaMinimaReserva] = useState(todayStr);
    const [nombrePerfil, setNombrePerfil] = useState(() => user?.nombre || '');
    const [telefonoHuesped, setTelefonoHuesped] = useState(() => user?.telefono || '');
    const [guardandoPerfil, setGuardandoPerfil] = useState(false);

    useEffect(() => {
        setNombrePerfil(user?.nombre || '');
        if (user?.telefono) {
            setTelefonoHuesped(user.telefono);
        }
    }, [user?.nombre, user?.telefono]);
    const [adultosReserva, setAdultosReserva] = useState(1);
    const [ninosReserva, setNinosReserva] = useState(0);
    const [cunaExtra, setCunaExtra] = useState(false);
    const [camaExtra, setCamaExtra] = useState(false);
    const [modalidadReserva, setModalidadReserva] = useState('PRE_RESERVA');
    const [metodoPagoReserva, setMetodoPagoReserva] = useState('TRANSFERENCIA');
    const [notasReserva, setNotasReserva] = useState('');
    const [procesandoReserva, setProcesandoReserva] = useState(false);

    // Modal para reprogramar fechas y su error inline
    const [reservaReprogramar, setReservaReprogramar] = useState(null);
    const [nuevaEntrada, setNuevaEntrada] = useState('');
    const [nuevaSalida, setNuevaSalida] = useState('');
    const [errorReprogramar, setErrorReprogramar] = useState('');
    const [extendiendoReservaId, setExtendiendoReservaId] = useState(null);

    // Modal para cancelar reservación con desglose de reembolso
    const [reservaACancelar, setReservaACancelar] = useState(null);
    const [infoReembolso, setInfoReembolso] = useState(null);
    const [cargandoReembolso, setCargandoReembolso] = useState(false);
    const [errorCancelacion, setErrorCancelacion] = useState('');
    const [cancelandoReserva, setCancelandoReserva] = useState(false);
    const [formReembolso, setFormReembolso] = useState({ titular: '', banco: '', clabe: '' });

    // Preferencias del Perfil del Huésped (persistidas en localStorage para personalizar su experiencia)
    const [prefAlmohada, setPrefAlmohada] = useState(() => localStorage.getItem('hp_pref_almohada') || 'Memory Foam Suave');
    const [prefPiso, setPrefPiso] = useState(() => localStorage.getItem('hp_pref_piso') || 'Piso Alto con Vista');
    const [prefLlegada, setPrefLlegada] = useState(() => localStorage.getItem('hp_pref_llegada') || '15:00 - 17:00 hrs');
    const [prefBebida, setPrefBebida] = useState(() => localStorage.getItem('hp_pref_bebida') || 'Agua Mineral & Cítricos');
    const [prefBanco, setPrefBanco] = useState(() => localStorage.getItem('hp_pref_banco') || 'BBVA');
    const [prefClabe, setPrefClabe] = useState(() => localStorage.getItem('hp_pref_clabe') || '012180001234567890');
    const [faqAbierto, setFaqAbierto] = useState(0);

    // Estado para cambio de contraseña en Perfil
    const [pwActual, setPwActual] = useState('');
    const [pwNueva, setPwNueva] = useState('');
    const [pwConfirmar, setPwConfirmar] = useState('');
    const [showPwActual, setShowPwActual] = useState(false);
    const [showPwNueva, setShowPwNueva] = useState(false);
    const [showPwConfirmar, setShowPwConfirmar] = useState(false);
    const [pwCargando, setPwCargando] = useState(false);
    const [pwSuccess, setPwSuccess] = useState('');
    const [pwError, setPwError] = useState('');

    const recargarReservasSilencioso = useCallback(async () => {
        try {
            if (!isAuthenticated) {
                const habsData = await getHabitaciones();
                if (habsData) setHabitaciones(habsData);
                return;
            }
            const [reservasData, habsData] = await Promise.all([
                getMisReservas(),
                getHabitaciones()
            ]);
            setMisReservas(reservasData || []);
            if (habsData) setHabitaciones(habsData);
            setVoucherReserva(prev => {
                if (!prev) return null;
                const actualizada = (reservasData || []).find(r => r.idReserva === prev.idReserva);
                return actualizada || prev;
            });
        } catch {
            // Silencioso para sincronización en segundo plano
        }
    }, [isAuthenticated]);

    useEffect(() => {
        setActiveSection(initialSection);
        if (initialSection === 'mis-reservas' && isAuthenticated) {
            recargarReservasSilencioso();
        }
    }, [initialSection, isAuthenticated, recargarReservasSilencioso]);

    // Sincronización en tiempo real: al enfocar la pestaña y por polling regular
    useEffect(() => {
        const handleFocus = () => {
            recargarReservasSilencioso();
        };
        window.addEventListener('focus', handleFocus);
        window.addEventListener('hotel:reserva-actualizada', handleFocus);

        // Polling cada 6 segundos para reflejar cancelaciones o confirmaciones del administrador
        const interval = setInterval(() => {
            recargarReservasSilencioso();
        }, 6000);

        return () => {
            window.removeEventListener('focus', handleFocus);
            window.removeEventListener('hotel:reserva-actualizada', handleFocus);
            clearInterval(interval);
        };
    }, [recargarReservasSilencioso]);

    const cargarDatos = async () => {
        setLoading(true);
        try {
            const promesas = [
                getHoteles(),
                getHabitaciones(),
                isAuthenticated ? getMisReservas() : Promise.resolve([])
            ];
            const [hotelesData, habsData, reservasData] = await Promise.all(promesas);
            setHoteles(hotelesData || []);
            setHabitaciones(habsData || []);
            setMisReservas(reservasData || []);
        } catch (err) {
            setAlertMsg({ type: 'error', text: err.message || 'No se pudo cargar el catálogo de hoteles.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        cargarDatos();
    }, [isAuthenticated]);

    const showAlert = (type, text) => {
        setAlertMsg({ type, text });
        setTimeout(() => setAlertMsg({ type: '', text: '' }), 6000);
    };

    const cambiarSeccion = (sec) => {
        setActiveSection(sec);
        if (sec === 'mis-reservas') {
            recargarReservasSilencioso();
        }
        if (sec === 'explorar') navigate('/portal-huesped');
        else if (sec === 'mis-reservas') navigate('/mis-reservas');
        else if (sec === 'experiencias') navigate('/experiencias');
        else if (sec === 'mi-perfil') navigate('/mi-perfil');
    };

    const nochesSeleccionadas = useMemo(() => {
        if (!fechaEntrada || !fechaSalida) return 1;
        const d1 = new Date(fechaEntrada + 'T12:00:00');
        const d2 = new Date(fechaSalida + 'T12:00:00');
        const diff = Math.round((d2 - d1) / (1000 * 60 * 60 * 24));
        return diff > 0 ? diff : 1;
    }, [fechaEntrada, fechaSalida]);

    const hayFiltrosActivos = (
        filtroHotel !== 'TODOS'
        || filtroCategoria !== 'TODAS'
        || Number(filtroCapacidad) !== 1
        || ordenCatalogo !== 'DESTACADOS'
        || fechaEntrada !== todayStr
        || fechaSalida !== defaultCheckoutStr
        || Boolean(busquedaTexto.trim())
    );

    const limpiarFiltrosCatalogo = () => {
        setFiltroHotel('TODOS');
        setFiltroCategoria('TODAS');
        setFiltroCapacidad(1);
        setOrdenCatalogo('DESTACADOS');
        setFechaEntrada(todayStr);
        setFechaSalida(defaultCheckoutStr);
        setBusquedaTexto('');
    };

    // Conteo de disponibles por hotel según las fechas seleccionadas
    const disponiblesPorHotelId = useMemo(() => {
        const map = {};
        habitaciones.forEach(h => {
            if (!h.hotel?.idHotel) return;
            const evalHab = evaluarDisponibilidadHabitacion(h, fechaEntrada, fechaSalida);
            if (evalHab.esVendible && evalHab.disponibleEnFechas) {
                map[h.hotel.idHotel] = (map[h.hotel.idHotel] || 0) + 1;
            }
        });
        return map;
    }, [habitaciones, fechaEntrada, fechaSalida]);

    const vendiblesPorHotelId = useMemo(() => {
        const map = {};
        habitaciones.forEach(h => {
            if (!h.hotel?.idHotel) return;
            const evalHab = evaluarDisponibilidadHabitacion(h, fechaEntrada, fechaSalida);
            if (evalHab.esVendible) {
                map[h.hotel.idHotel] = (map[h.hotel.idHotel] || 0) + 1;
            }
        });
        return map;
    }, [habitaciones, fechaEntrada, fechaSalida]);

    const precioMinimoPorHotelId = useMemo(() => {
        const map = {};
        habitaciones.forEach(h => {
            const idH = h.hotel?.idHotel;
            const p = Number(h.tipoHabitacion?.precioBase || 0);
            if (!idH || p <= 0) return;
            if (!map[idH] || p < map[idH]) {
                map[idH] = p;
            }
        });
        return map;
    }, [habitaciones]);

    // Hoteles activos sin duplicados de nombre+ciudad
    const hotelesUnicos = useMemo(() => {
        const porClave = new Map();
        hoteles.filter(h => h.activo !== false).forEach(h => {
            const clave = `${(h.nombre || '').trim().toLowerCase()}|${(h.ciudad || '').trim().toLowerCase()}`;
            const dispActual = disponiblesPorHotelId[h.idHotel] || 0;
            const existente = porClave.get(clave);
            if (!existente || dispActual > (disponiblesPorHotelId[existente.idHotel] || 0)) {
                porClave.set(clave, h);
            }
        });
        return Array.from(porClave.values()).sort(
            (a, b) => (disponiblesPorHotelId[b.idHotel] || 0) - (disponiblesPorHotelId[a.idHotel] || 0)
        );
    }, [hoteles, disponiblesPorHotelId]);

    // Rotación automática visual del acordeón de 5 hoteles (sin alterar filtroHotel hasta que el usuario elija uno)
    useEffect(() => {
        if (activeSection !== 'explorar' || hotelesUnicos.length <= 1 || filtroHotel !== 'TODOS' || acordeonPausado) {
            return undefined;
        }
        const timer = setInterval(() => {
            setAutoHotelIdx(prev => (prev + 1) % hotelesUnicos.length);
        }, 5500);
        return () => clearInterval(timer);
    }, [activeSection, hotelesUnicos.length, filtroHotel, acordeonPausado]);

    // Coincidencia de categoría flexible con todos los tipos de habitación del catálogo
    const coincideCategoriaHabitacion = (hab, categoria) => {
        if (!categoria || categoria === 'TODAS') return true;
        const nombreTipo = (hab.tipoHabitacion?.nombre || '').toLowerCase();
        if (categoria === 'SUITE') {
            return nombreTipo.includes('suite') || nombreTipo.includes('villa') || nombreTipo.includes('master') || nombreTipo.includes('penthouse') || nombreTipo.includes('presidencial');
        }
        if (categoria === 'FAMILIAR') {
            return nombreTipo.includes('familiar') || nombreTipo.includes('cuádruple') || nombreTipo.includes('cuadruple');
        }
        if (categoria === 'DOBLE') {
            return nombreTipo.includes('doble') || nombreTipo.includes('matrimonial') || nombreTipo.includes('king') || nombreTipo.includes('estándar') || nombreTipo.includes('estandar');
        }
        if (categoria === 'INDIVIDUAL') {
            return nombreTipo.includes('individual') || nombreTipo.includes('ejecutiv') || nombreTipo.includes('sencilla');
        }
        if (categoria === 'PLANTA_BAJA') return Number(hab.piso) === 1;
        return true;
    };

    // Base filtrada por hotel, capacidad y búsqueda (sin categoría) para calcular conteos por categoría
    const habitacionesBaseFiltro = useMemo(() => {
        return habitaciones.filter(hab => {
            const evalHab = evaluarDisponibilidadHabitacion(hab, fechaEntrada, fechaSalida);
            if (!evalHab.esVendible) return false;
            if (filtroHotel !== 'TODOS' && String(hab.hotel?.idHotel) !== String(filtroHotel)) {
                return false;
            }
            const cap = hab.tipoHabitacion?.capacidad || 1;
            if (cap < Number(filtroCapacidad)) {
                return false;
            }
            if (busquedaTexto.trim()) {
                const q = busquedaTexto.toLowerCase();
                const nombreTipo = (hab.tipoHabitacion?.nombre || '').toLowerCase();
                const matchHotel = (hab.hotel?.nombre || '').toLowerCase().includes(q);
                const matchCiudad = (hab.hotel?.ciudad || '').toLowerCase().includes(q);
                const matchTipo = nombreTipo.includes(q);
                const matchNum = String(hab.numero || '').toLowerCase().includes(q);
                if (!matchHotel && !matchCiudad && !matchTipo && !matchNum) return false;
            }
            return true;
        });
    }, [habitaciones, filtroHotel, filtroCapacidad, busquedaTexto, fechaEntrada, fechaSalida]);

    // Conteo en vivo de habitaciones por categoría para las píldoras del catálogo
    const conteoPorCategoria = useMemo(() => {
        const ids = ['TODAS', 'SUITE', 'FAMILIAR', 'DOBLE', 'INDIVIDUAL'];
        const counts = {};
        ids.forEach(id => {
            counts[id] = habitacionesBaseFiltro.filter(h => coincideCategoriaHabitacion(h, id)).length;
        });
        return counts;
    }, [habitacionesBaseFiltro]);

    // Filtrado y ordenamiento de habitaciones respetando el criterio elegido
    const habitacionesDisponibles = useMemo(() => {
        const filtradas = habitacionesBaseFiltro.filter(hab => coincideCategoriaHabitacion(hab, filtroCategoria));

        return [...filtradas].sort((a, b) => {
            const dispA = evaluarDisponibilidadHabitacion(a, fechaEntrada, fechaSalida).disponibleEnFechas ? 1 : 0;
            const dispB = evaluarDisponibilidadHabitacion(b, fechaEntrada, fechaSalida).disponibleEnFechas ? 1 : 0;
            // En orden por precio o capacidad, respetar primero disponibilidad solo en Destacados
            if (ordenCatalogo === 'DESTACADOS' && dispA !== dispB) return dispB - dispA;

            const pa = Number(a.tipoHabitacion?.precioBase || 0);
            const pb = Number(b.tipoHabitacion?.precioBase || 0);
            const ca = Number(a.tipoHabitacion?.capacidad || 1);
            const cb = Number(b.tipoHabitacion?.capacidad || 1);
            if (ordenCatalogo === 'PRECIO_ASC') return pa - pb;
            if (ordenCatalogo === 'PRECIO_DESC') return pb - pa;
            if (ordenCatalogo === 'CAPACIDAD') return cb - ca;
            return 0;
        });
    }, [habitacionesBaseFiltro, filtroCategoria, ordenCatalogo, fechaEntrada, fechaSalida]);

    // Cantidad real de habitaciones libres en el rango de fechas seleccionado
    const habitacionesLibresEnFechasCount = useMemo(() => {
        return habitacionesDisponibles.filter(hab =>
            evaluarDisponibilidadHabitacion(hab, fechaEntrada, fechaSalida).disponibleEnFechas
        ).length;
    }, [habitacionesDisponibles, fechaEntrada, fechaSalida]);

    // Solo mostrar la tarjeta destacada grande en modo Destacados; al ordenar por precio/capacidad mostrar todas en cuadrícula ordenada
    const suiteDestacada = useMemo(() => {
        if (ordenCatalogo !== 'DESTACADOS') return null;
        return habitacionesDisponibles.find(hab =>
            evaluarDisponibilidadHabitacion(hab, fechaEntrada, fechaSalida).disponibleEnFechas &&
            (hab.tipoHabitacion?.nombre || '').toLowerCase().includes('suite')
        )
            || habitacionesDisponibles.find(hab => evaluarDisponibilidadHabitacion(hab, fechaEntrada, fechaSalida).disponibleEnFechas)
            || habitacionesDisponibles[0]
            || null;
    }, [habitacionesDisponibles, fechaEntrada, fechaSalida, ordenCatalogo]);

    const habitacionesRestantes = useMemo(() => {
        if (!suiteDestacada) return habitacionesDisponibles;
        return habitacionesDisponibles.filter(hab => hab.idHabitacion !== suiteDestacada.idHabitacion);
    }, [habitacionesDisponibles, suiteDestacada]);

    const abrirDetalleHabitacion = (hab) => {
        // Permitir a cualquier visitante o huésped consultar la ficha completa, fotos, amenidades y detalles
        setHabitacionDetalle(hab);
    };

    const abrirModalReserva = (hab, fechaSugerida = null) => {
        setHabitacionDetalle(null);
        if (!isAuthenticated) {
            setModalRequiereSesion({
                titulo: 'Inicia sesión para reservar tu suite',
                subtitulo: `${hab?.tipoHabitacion?.nombre || 'Suite'} · ${hab?.hotel?.nombre || 'Hotel Paraíso'}`,
                motivo: 'Aparta tu suite de inmediato con 24 horas de vigencia para transferir tu anticipo sin prisas. Inicia sesión o crea tu cuenta gratuita en 1 minuto.',
                habitacion: hab
            });
            return;
        }
        let minPermitida = todayStr;

        // Si la habitación está marcada como Ocupada, su fecha mínima no puede ser antes de su desocupación
        if ((hab?.estado || '').toLowerCase() === 'ocupada' && hab?.fechaOcupacionFin) {
            if (hab.fechaOcupacionFin > minPermitida) {
                minPermitida = hab.fechaOcupacionFin;
            }
        }

        // Si se abrió desde un botón sugerido (ej: "Desde 12 Nov")
        if (fechaSugerida && fechaSugerida > minPermitida) {
            minPermitida = fechaSugerida;
        } else {
            const evalHab = evaluarDisponibilidadHabitacion(hab, fechaEntrada, fechaSalida);
            if (!evalHab.disponibleEnFechas && evalHab.fechaLiberacion && evalHab.fechaLiberacion > minPermitida) {
                minPermitida = evalHab.fechaLiberacion;
            }
        }

        setFechaMinimaReserva(minPermitida);

        let llegadaInicial = fechaSugerida || fechaEntrada;
        if (!llegadaInicial || llegadaInicial < minPermitida) {
            llegadaInicial = minPermitida;
        }

        const duracion = Math.max(nochesSeleccionadas || 2, 1);
        setFechaEntrada(llegadaInicial);
        setFechaSalida(sumarDiasFecha(llegadaInicial, duracion));
        setHabitacionSeleccionada(hab);
        setAdultosReserva(Math.min(Number(filtroCapacidad) || 1, Number(hab.tipoHabitacion?.capacidad || 2)));
        setNinosReserva(0);
        setCunaExtra(false);
        setCamaExtra(false);
        setNotasReserva('');
    };

    const cerrarModalReserva = () => {
        setHabitacionSeleccionada(null);
        setNotasReserva('');
    };

    const handleConfirmarReservacionNueva = async (e) => {
        e.preventDefault();
        if (!habitacionSeleccionada) return;
        if (!fechaEntrada || !fechaSalida || new Date(fechaSalida) <= new Date(fechaEntrada)) {
            showAlert('error', 'Selecciona una fecha de salida posterior a la fecha de entrada.');
            return;
        }
        if (!telefonoHuesped.trim()) {
            showAlert('error', 'Por favor ingresa un número de teléfono de contacto.');
            return;
        }

        const precioNoche = Number(habitacionSeleccionada.tipoHabitacion?.precioBase || 0);
        const totalEstimado = precioNoche * nochesSeleccionadas;
        const anticipoMinimo = Number((totalEstimado * 0.5).toFixed(2));

        setProcesandoReserva(true);
        try {
            const nueva = await crearReserva({
                idHabitacion: Number(habitacionSeleccionada.idHabitacion),
                nombre: user?.nombre || 'Cliente',
                email: user?.email || '',
                telefono: telefonoHuesped.trim(),
                fechaEntrada,
                fechaSalida,
                adultos: Number(adultosReserva) || 1,
                ninos: Number(ninosReserva) || 0,
                camaExtra: Boolean(camaExtra),
                cuna: Boolean(cunaExtra),
                plantaBajaSolicitada: Number(habitacionSeleccionada.piso) === 1,
                modalidad: 'PRE_RESERVA',
                horasVigencia: 24,
                anticipo: null,
                metodoPago: null,
                observaciones: notasReserva
            });
            showAlert('success', `¡Tu pre-reserva con folio ${nueva.folio || '#' + nueva.idReserva} ha sido registrada! Recuerda enviar tu comprobante de anticipo para que recepción la confirme.`);
            cerrarModalReserva();
            await cargarDatos();
            cambiarSeccion('mis-reservas');
        } catch (err) {
            showAlert('error', err.message || 'No se pudo completar la reservación.');
        } finally {
            setProcesandoReserva(false);
        }
    };

    const handleConfirmarMiReserva = (reserva) => {
        setReservaInstruccionesPago(reserva);
    };

    const handleAgregarDiaExtraHabitacion = async (hab) => {
        if (!hab || extendiendoReservaId) return;
        setExtendiendoReservaId(hab.idHabitacion);
        try {
            const actualizada = await agregarDiaExtraHabitacion(hab.idHabitacion, 1);
            showAlert(
                'success',
                `¡Se agregó +1 día extra a la Habitación #${actualizada.numero}! Nueva fecha de desocupación: ${formatearFechaOcupacion(actualizada.fechaOcupacionFin, true)} (12:00 hrs).`
            );
            await cargarDatos();
            window.dispatchEvent(new CustomEvent('hotel:refresh-notifications'));
        } catch (err) {
            showAlert('error', err.message || 'No se pudo agregar el día extra a la habitación.');
        } finally {
            setExtendiendoReservaId(null);
        }
    };

    const handleCancelarMiReserva = async (reserva) => {
        setReservaACancelar(reserva);
        setInfoReembolso(null);
        setErrorCancelacion('');
        setCargandoReembolso(true);
        setFormReembolso({
            titular: user?.nombre || '',
            banco: prefBanco || 'BBVA',
            clabe: prefClabe || '012180001234567890'
        });
        try {
            const info = await getReembolsoReserva(reserva.idReserva);
            setInfoReembolso(info);
        } catch (err) {
            setErrorCancelacion(err.message || 'No se pudo consultar el cálculo de reembolso.');
        } finally {
            setCargandoReembolso(false);
        }
    };

    const handleConfirmarCancelacion = async (e) => {
        e.preventDefault();
        if (!reservaACancelar) return;
        setCancelandoReserva(true);
        setErrorCancelacion('');
        try {
            await cancelarReserva(reservaACancelar.idReserva, formReembolso);
            const folio = reservaACancelar.folio || '#' + reservaACancelar.idReserva;
            setReservaACancelar(null);
            setInfoReembolso(null);
            showAlert('success', `Tu reservación ${folio} fue cancelada.`);
            await cargarDatos();
        } catch (err) {
            setErrorCancelacion(err.message || 'No se pudo cancelar la reservación.');
        } finally {
            setCancelandoReserva(false);
        }
    };

    const handleGuardarNuevasFechas = async (e) => {
        e.preventDefault();
        if (!reservaReprogramar) return;
        setErrorReprogramar('');
        if (!nuevaEntrada || !nuevaSalida || nuevaEntrada < todayStr) {
            setErrorReprogramar('La nueva fecha de llegada no puede estar en el pasado.');
            return;
        }
        if (nuevaSalida <= nuevaEntrada) {
            setErrorReprogramar('La fecha de salida debe ser posterior a la fecha de llegada.');
            return;
        }
        try {
            await actualizarReserva(reservaReprogramar.idReserva, {
                idHabitacion: reservaReprogramar.habitacion?.idHabitacion,
                nombre: reservaReprogramar.huesped?.nombre || user?.nombre || 'Cliente',
                telefono: reservaReprogramar.huesped?.telefono || telefonoHuesped || '',
                email: reservaReprogramar.huesped?.email || user?.email || '',
                fechaEntrada: nuevaEntrada,
                fechaSalida: nuevaSalida,
                adultos: reservaReprogramar.adultos || 1,
                ninos: reservaReprogramar.ninos || 0,
                camaExtra: Boolean(reservaReprogramar.camaExtra),
                cuna: Boolean(reservaReprogramar.cuna),
                observaciones: reservaReprogramar.observaciones || ''
            });
            showAlert('success', `Las fechas de tu reservación ${reservaReprogramar.folio || '#' + reservaReprogramar.idReserva} se actualizaron correctamente.`);
            setReservaReprogramar(null);
            cargarDatos();
        } catch (err) {
            setErrorReprogramar(err.message || 'No se pudieron actualizar las fechas.');
        }
    };

    const [perfilError, setPerfilError] = useState('');
    const [perfilSuccess, setPerfilSuccess] = useState('');

    const handleGuardarPreferenciasPerfil = async (e) => {
        e.preventDefault();
        setPerfilError('');
        setPerfilSuccess('');
        const nombreLimpio = nombrePerfil.trim();
        const telefonoLimpio = telefonoHuesped.trim();
        if (!nombreLimpio) {
            const msg = 'El nombre del titular no puede estar vacío.';
            setPerfilError(msg);
            showAlert('error', msg);
            return;
        }
        if (!/^\d{10}$/.test(telefonoLimpio)) {
            const msg = `El teléfono debe tener exactamente 10 dígitos numéricos (ingresaste ${telefonoLimpio.length}).`;
            setPerfilError(msg);
            showAlert('error', msg);
            return;
        }
        try {
            setGuardandoPerfil(true);
            await updateProfile({ nombre: nombreLimpio, telefono: telefonoLimpio });
            const msg = 'Tus datos de perfil se actualizaron correctamente.';
            setPerfilSuccess(msg);
            showAlert('success', msg);
        } catch (err) {
            const msg = err.message || 'No se pudo actualizar tu perfil.';
            setPerfilError(msg);
            showAlert('error', msg);
        } finally {
            setGuardandoPerfil(false);
        }
    };

    const handleCambiarPassword = async (e) => {
        e.preventDefault();
        setPwSuccess('');
        setPwError('');

        if (!pwActual.trim()) {
            setPwError('Por favor ingresa tu contraseña actual.');
            return;
        }
        if (!pwNueva || pwNueva.length < 8) {
            setPwError('La nueva contraseña debe contener al menos 8 caracteres.');
            return;
        }
        if (pwNueva !== pwConfirmar) {
            setPwError('Las contraseñas nuevas no coinciden. Verifícalas cuidadosamente.');
            return;
        }
        if (pwNueva === pwActual) {
            setPwError('La nueva contraseña no puede ser idéntica a tu contraseña actual.');
            return;
        }

        try {
            setPwCargando(true);
            const res = await cambiarPasswordUsuario(pwActual, pwNueva, pwConfirmar);
            if (res?.token) {
                updateToken(res.token);
            }
            setPwSuccess(res?.mensaje || '¡Contraseña actualizada exitosamente! Tu cuenta está protegida.');
            setPwActual('');
            setPwNueva('');
            setPwConfirmar('');
        } catch (err) {
            setPwError(err?.message || 'No se pudo actualizar la contraseña. Verifica que tu contraseña actual sea la correcta.');
        } finally {
            setPwCargando(false);
        }
    };

    const reservasFiltradas = useMemo(() => {
        if (filtroEstadoReserva === 'ACTIVAS') {
            return misReservas.filter(r => r.estado === 'Confirmada' || r.estado === 'Ocupada');
        }
        if (filtroEstadoReserva === 'PRE_RESERVAS') {
            return misReservas.filter(r => r.estado === 'Pre-reserva');
        }
        if (filtroEstadoReserva === 'CANCELADAS') {
            return misReservas.filter(r => r.estado === 'Cancelada' || r.estado === 'Finalizada' || r.estado === 'No-Show');
        }
        return misReservas;
    }, [misReservas, filtroEstadoReserva]);

    // Métricas para el Perfil del Viajero
    const totalNochesAcumuladas = useMemo(() => {
        return misReservas
            .filter(r => r.estado !== 'Cancelada')
            .reduce((acc, r) => acc + (Number(r.noches) || 1), 0);
    }, [misReservas]);

    const totalInvertido = useMemo(() => {
        return misReservas
            .filter(r => r.estado !== 'Cancelada')
            .reduce((acc, r) => acc + (Number(r.total) || 0), 0);
    }, [misReservas]);

    const primerNombre = useMemo(() => {
        const limpio = (user?.nombre || 'Viajero').replace(/\([^)]*\)/g, '').trim();
        const partes = limpio.split(/\s+/).filter(Boolean);
        if (partes.length >= 2 && /^(don|doña|dr\.?|dra\.?|ing\.?|lic\.?)$/i.test(partes[0])) {
            return `${partes[0]} ${partes[1]}`;
        }
        return partes[0] || 'Viajero';
    }, [user?.nombre]);

    return (
        <div className="hp-wrapper">
            {/* =================================================================
                HERO PRINCIPAL
               ================================================================= */}
            {activeSection === 'explorar' && (
                <>
                    {/* =========================================================
                        ENCABEZADO EDITORIAL UNIFICADO
                       ========================================================= */}
                    <section className="hp-hero">
                        <div className="hp-hero-content">
                            <p className="hp-hero-kicker">
                                Hola, {primerNombre}
                            </p>
                            <h1 className="hp-hero-title">
                                Explora nuestros hoteles
                            </h1>
                            <p className="hp-hero-subtitle">
                                Selecciona un destino para descubrir sus suites disponibles, amenidades exclusivas y apartado inmediato sin costo por 24 horas.
                            </p>
                        </div>
                    </section>

                    {alertMsg.text && (
                        <div className={`alert ${alertMsg.type === 'error' ? 'alert-error' : 'alert-success'}`} style={{ marginTop: '1rem', marginBottom: '1.5rem' }}>
                            <span>{alertMsg.text}</span>
                        </div>
                    )}

                    {/* =========================================================
                        DESTINOS: ACORDEÓN ARQUITECTÓNICO CON MICRO-RADAR
                       ========================================================= */}
                    {hotelesUnicos.length > 0 && (
                        <section className="hp-destinations-section">
                            {/* Acordeón Arquitectónico Híbrido con Micro-Radar Cartográfico */}
                            {(() => {
                                const irASuitesHotel = (hotelId) => {
                                    setFiltroHotel(String(hotelId));
                                    setHoverHotelId(hotelId);
                                    const catalogEl = document.querySelector('.hp-catalog-section');
                                    if (catalogEl) {
                                        catalogEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                    }
                                };

                                return (
                                    <div
                                        className="hp-accordion-container"
                                        onMouseEnter={() => setAcordeonPausado(true)}
                                        onMouseLeave={() => {
                                            setAcordeonPausado(false);
                                            setHoverHotelId(null);
                                        }}
                                    >
                                        {hotelesUnicos.map((h, idx) => {
                                            const isSel = String(filtroHotel) === String(h.idHotel);
                                            const hotelAutoId = hotelesUnicos[autoHotelIdx % hotelesUnicos.length]?.idHotel ?? hotelesUnicos[0]?.idHotel;
                                            const hotelActivoId = hoverHotelId !== null
                                                ? hoverHotelId
                                                : (filtroHotel !== 'TODOS' ? filtroHotel : hotelAutoId);
                                            const isExpanded = String(hotelActivoId) === String(h.idHotel);
                                            const mostrarProgresoAuto = isExpanded && filtroHotel === 'TODOS' && !acordeonPausado && hotelesUnicos.length > 1;
                                            const c = disponiblesPorHotelId[h.idHotel] || 0;
                                            const v = vendiblesPorHotelId[h.idHotel] || 0;
                                            const perfil = obtenerPerfilHotel(h);

                                            return (
                                                <article
                                                    key={h.idHotel}
                                                    id={`hp-hotel-panel-${h.idHotel}`}
                                                    className={`hp-accordion-panel ${isExpanded ? 'is-expanded' : 'is-collapsed'} ${isSel ? 'is-selected' : ''}`}
                                                    onMouseEnter={() => setHoverHotelId(h.idHotel)}
                                                    onClick={() => {
                                                        if (isExpanded) {
                                                            irASuitesHotel(h.idHotel);
                                                        } else {
                                                            setHoverHotelId(h.idHotel);
                                                            setFiltroHotel(String(h.idHotel));
                                                        }
                                                    }}
                                                    role="button"
                                                    tabIndex={0}
                                                    aria-expanded={isExpanded}
                                                    aria-label={`Destino ${h.ciudad}: ${h.nombre}`}
                                                    title={`Explorar suites de ${h.nombre}`}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            irASuitesHotel(h.idHotel);
                                                        }
                                                    }}
                                                >
                                                    {/* Fondo Fotográfico Inmersivo - Clic directo envía a suites */}
                                                    <img
                                                        className="hp-accordion-bg"
                                                        src={perfil.imagen}
                                                        alt={perfil.alt}
                                                        loading="lazy"
                                                        referrerPolicy="no-referrer"
                                                        onError={(e) => aplicarFallbackImagen(e, perfil.fallbackImagen)}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            irASuitesHotel(h.idHotel);
                                                        }}
                                                    />
                                                    <div className="hp-accordion-overlay-base" />

                                                    {/* Vista Colapsada (Franja Vertical en Escritorio / Cinta en Móvil) */}
                                                    {!isExpanded && (
                                                        <div className="hp-accordion-collapsed-content">
                                                            <div className="hp-accordion-collapsed-num">{String(idx + 1).padStart(2, '0')}</div>
                                                            <div className="hp-accordion-collapsed-title">{h.ciudad.toUpperCase()}</div>
                                                            <div className="hp-accordion-collapsed-tag">{perfil.tag}</div>
                                                        </div>
                                                    )}

                                                    {/* Vista Expandida (Ficha Panorámica de Lujo + Micro-Radar) */}
                                                    {isExpanded && (
                                                        <div className="hp-accordion-expanded-content">
                                                            {/* Cabecera superior del panel activo: índice, ciudad y disponibilidad en una línea limpia */}
                                                            <div className="hp-accordion-expanded-top">
                                                                <div className="hp-accordion-dest-badge-col">
                                                                    <span className="hp-accordion-dest-index">
                                                                        {String(idx + 1).padStart(2, '0')} · {h.ciudad.toUpperCase()} · {c > 0 ? `${c} ${c === 1 ? 'LIBRE' : 'LIBRES'}` : (v > 0 ? 'VER FECHAS' : 'AGOTADO')}
                                                                    </span>
                                                                    <h3 className="hp-accordion-dest-title">{h.nombre}</h3>
                                                                </div>

                                                                {/* Micro-Radar Cartográfico limpio sin etiquetas superpuestas */}
                                                                <div
                                                                    className="hp-accordion-radar-slot"
                                                                    onClick={(e) => e.stopPropagation()}
                                                                >
                                                                    <MexicoMicroMap
                                                                        activeHotel={h}
                                                                        hotels={hotelesUnicos}
                                                                        onSelectHotel={(targetHotelId) => {
                                                                            const matchH = hotelesUnicos.find(item => item.idHotel === targetHotelId);
                                                                            if (matchH) {
                                                                                setHoverHotelId(matchH.idHotel);
                                                                                setFiltroHotel(String(matchH.idHotel));
                                                                                setTimeout(() => {
                                                                                    const panel = document.getElementById(`hp-hotel-panel-${matchH.idHotel}`);
                                                                                    if (panel) {
                                                                                        panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                                                                    }
                                                                                }, 60);
                                                                            }
                                                                        }}
                                                                    />
                                                                </div>
                                                            </div>

                                                            {/* Pie inferior limpio: amenidades en 1 línea editorial + tarifa y CTA */}
                                                            <div className="hp-accordion-expanded-bottom">
                                                                <div className="hp-accordion-amenities-col">
                                                                    <p className="hp-accordion-amenities-line">
                                                                        {(perfil.amenidades || []).join(' · ')}
                                                                    </p>
                                                                </div>

                                                                <div className="hp-accordion-action-col">
                                                                    <div className="hp-accordion-price-wrap">
                                                                        <span className="hp-accordion-price-val num">
                                                                            Desde ${Number(precioMinimoPorHotelId[h.idHotel] || perfil.precioDesde).toLocaleString('es-MX')} MXN
                                                                        </span>
                                                                        <span className="hp-accordion-price-unit">/ noche</span>
                                                                    </div>

                                                                    <button
                                                                        type="button"
                                                                        className="btn btn-primary hp-accordion-cta-btn"
                                                                        onClick={(e) => {
                                                                            e.stopPropagation();
                                                                            irASuitesHotel(h.idHotel);
                                                                        }}
                                                                    >
                                                                        <span>Explorar Suites</span>
                                                                        <ArrowRight size={15} />
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {/* Barra de progreso sutil durante la rotación automática visual */}
                                                    {mostrarProgresoAuto && (
                                                        <span
                                                            key={`prog-${h.idHotel}-${autoHotelIdx}`}
                                                            className="hp-accordion-progress-bar"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                </article>
                                            );
                                        })}
                                    </div>
                                );
                            })()}
                        </section>
                    )}

                    {/* =========================================================
                        CATÁLOGO DE HABITACIONES Y SUITES
                       ========================================================= */}
                    <section className="hp-catalog-section">
                        <div className="hp-section-header">
                            <div>
                                <h2 className="hp-section-title">
                                    {filtroHotel !== 'TODOS'
                                        ? `Suites en ${hotelesUnicos.find(h => String(h.idHotel) === String(filtroHotel))?.ciudad || 'Hotel Paraíso'}`
                                        : 'Suites y espacios de descanso'}
                                </h2>
                                <p className="hp-section-desc">
                                    {filtroHotel !== 'TODOS'
                                        ? `Mostrando opciones disponibles en ${hotelesUnicos.find(h => String(h.idHotel) === String(filtroHotel))?.nombre}.`
                                        : 'Tarifas por noche con impuestos incluidos, cancelaciones claras y servicios de autor.'}
                                </p>
                            </div>
                        </div>

                        {/* Buscador de disponibilidad integrado directamente sobre el catálogo de suites */}
                        <div className="hp-search-dock" id="hp-search-dock">
                            {/* Fila táctil móvil */}
                            <div
                                className="hp-search-mobile-bar"
                                onClick={() => setPanelBusquedaMovil(prev => !prev)}
                                role="button"
                                tabIndex={0}
                                aria-expanded={panelBusquedaMovil}
                                aria-label="Modificar fechas y huéspedes"
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setPanelBusquedaMovil(prev => !prev); }}
                            >
                                <div className="hp-search-mobile-summary-text">
                                    <span className="hp-mobile-pill-item">
                                        <Calendar size={14} /> {fechaEntrada} &rarr; {fechaSalida}
                                    </span>
                                    <span className="hp-mobile-pill-item">
                                        <Users size={14} /> {filtroCapacidad} {filtroCapacidad === 1 ? 'huésped' : 'huéspedes'}
                                    </span>
                                </div>
                                <span className="btn btn-ghost hp-mobile-toggle-tag">
                                    {panelBusquedaMovil ? 'Cerrar' : 'Ajustar'}
                                </span>
                            </div>

                            {/* Campos de búsqueda */}
                            <div className={`hp-search-grid ${panelBusquedaMovil ? 'mobile-expanded' : ''}`}>
                                <div className="hp-search-field">
                                    <label htmlFor="hp-search-llegada">
                                        <Calendar size={14} /> Llegada
                                    </label>
                                    <input
                                        id="hp-search-llegada"
                                        type="date"
                                        className="hp-search-input"
                                        value={fechaEntrada}
                                        min={todayStr}
                                        onChange={(e) => {
                                            const nuevaLlegada = e.target.value;
                                            setFechaEntrada(nuevaLlegada);
                                            if (fechaSalida <= nuevaLlegada) {
                                                setFechaSalida(sumarDiasFecha(nuevaLlegada, nochesSeleccionadas));
                                            }
                                        }}
                                    />
                                </div>

                                <div className="hp-search-field">
                                    <label htmlFor="hp-search-salida">
                                        <Calendar size={14} /> Salida
                                    </label>
                                    <input
                                        id="hp-search-salida"
                                        type="date"
                                        className="hp-search-input"
                                        value={fechaSalida}
                                        min={sumarDiasFecha(fechaEntrada || todayStr, 1)}
                                        onChange={(e) => {
                                            const nuevaSalida = e.target.value;
                                            if (!nuevaSalida || nuevaSalida <= fechaEntrada) {
                                                setFechaSalida(sumarDiasFecha(fechaEntrada || todayStr, 1));
                                            } else {
                                                setFechaSalida(nuevaSalida);
                                            }
                                        }}
                                    />
                                </div>

                                <div className="hp-search-field">
                                    <label htmlFor="hp-search-huespedes">
                                        <Users size={14} /> Huéspedes
                                    </label>
                                    <select
                                        id="hp-search-huespedes"
                                        className="hp-search-select"
                                        value={filtroCapacidad}
                                        onChange={(e) => setFiltroCapacidad(Number(e.target.value))}
                                    >
                                        {[1, 2, 3, 4, 5, 6].map(n => (
                                            <option key={n} value={n}>{n} {n === 1 ? 'huésped' : 'huéspedes'}</option>
                                        ))}
                                    </select>
                                </div>

                                <div className="hp-search-field">
                                    <label htmlFor="hp-search-destino">
                                        <MapPin size={14} /> Destino
                                    </label>
                                    <select
                                        id="hp-search-destino"
                                        className="hp-search-select"
                                        value={filtroHotel}
                                        onChange={(e) => setFiltroHotel(e.target.value)}
                                    >
                                        <option value="TODOS">Todos los destinos ({hotelesUnicos.length} propiedades)</option>
                                        {hotelesUnicos.map(h => (
                                            <option key={h.idHotel} value={h.idHotel}>
                                                {h.nombre} — {h.ciudad}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Fila unificada de categorías con conteo real, disponibilidad en fechas y ordenamiento */}
                            <div className="hp-search-toolbar-row">
                                <div className="hp-category-bar">
                                    {[
                                        { id: 'TODAS', label: 'Todas las suites' },
                                        { id: 'SUITE', label: 'Suites Signature' },
                                        { id: 'FAMILIAR', label: 'Familiares' },
                                        { id: 'DOBLE', label: 'Dobles & King' },
                                        { id: 'INDIVIDUAL', label: 'Ejecutivas' }
                                    ].map(cat => {
                                        const count = conteoPorCategoria[cat.id] ?? 0;
                                        return (
                                            <button
                                                key={cat.id}
                                                type="button"
                                                className={`hp-cat-pill ${filtroCategoria === cat.id ? 'active' : ''} ${count === 0 && cat.id !== 'TODAS' ? 'is-empty' : ''}`}
                                                onClick={() => setFiltroCategoria(cat.id)}
                                            >
                                                <span>{cat.label}</span>
                                                <span className="hp-cat-pill-count num">{count}</span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div className="hp-search-toolbar-right">
                                    <span className="hp-search-inline-summary num">
                                        <Clock size={13} />
                                        {nochesSeleccionadas} {nochesSeleccionadas === 1 ? 'noche' : 'noches'} ·{' '}
                                        {habitacionesLibresEnFechasCount === habitacionesDisponibles.length ? (
                                            <><strong>{habitacionesLibresEnFechasCount}</strong> {habitacionesLibresEnFechasCount === 1 ? 'libre' : 'libres'}</>
                                        ) : (
                                            <><strong>{habitacionesLibresEnFechasCount}</strong> libres de {habitacionesDisponibles.length}</>
                                        )}
                                    </span>

                                    {hayFiltrosActivos && (
                                        <button
                                            type="button"
                                            className="hp-clear-filters-btn"
                                            onClick={limpiarFiltrosCatalogo}
                                            aria-label="Limpiar filtros"
                                            title="Limpiar filtros"
                                        >
                                            <RotateCcw size={14} />
                                        </button>
                                    )}

                                    <div className="hp-catalog-order-wrap">
                                        <SlidersHorizontal size={14} color="var(--text-muted)" />
                                        <select
                                            className="hp-catalog-order-select"
                                            value={ordenCatalogo}
                                            onChange={(e) => setOrdenCatalogo(e.target.value)}
                                            aria-label="Ordenar catálogo"
                                        >
                                            <option value="DESTACADOS">Destacados</option>
                                            <option value="PRECIO_ASC">Precio: menor a mayor</option>
                                            <option value="PRECIO_DESC">Precio: mayor a menor</option>
                                            <option value="CAPACIDAD">Mayor capacidad</option>
                                        </select>
                                    </div>

                                    {/* Selector de vista solo con íconos (Lista horizontal / Cuadrícula minimalista) */}
                                    <div className="hp-view-switcher" role="group" aria-label="Cambiar vista de habitaciones">
                                        <button
                                            type="button"
                                            className={`hp-view-btn ${vistaCatalogo === 'LISTA' ? 'is-active' : ''}`}
                                            onClick={() => setVistaCatalogo('LISTA')}
                                            aria-label="Vista en lista"
                                            aria-pressed={vistaCatalogo === 'LISTA'}
                                            title="Vista en lista"
                                        >
                                            <List size={15} />
                                        </button>
                                        <button
                                            type="button"
                                            className={`hp-view-btn ${vistaCatalogo === 'GRID' ? 'is-active' : ''}`}
                                            onClick={() => setVistaCatalogo('GRID')}
                                            aria-label="Vista en cuadrícula"
                                            aria-pressed={vistaCatalogo === 'GRID'}
                                            title="Vista en cuadrícula"
                                        >
                                            <LayoutGrid size={15} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {loading ? (
                            <div className="table-card" style={{ padding: '60px 24px', textAlign: 'center', color: 'var(--text-muted)' }}>
                                Cargando catálogo de suites...
                            </div>
                        ) : habitacionesDisponibles.length === 0 ? (
                            <div className="table-card" style={{ padding: '60px 24px', textAlign: 'center' }}>
                                <BedDouble size={44} style={{ color: 'var(--brand-terracotta)', marginBottom: 12, opacity: 0.6 }} />
                                <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginBottom: 6 }}>
                                    No hay habitaciones con estos filtros
                                </h3>
                                <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>
                                    Prueba seleccionando "Todos los destinos" o ampliando la categoría.
                                </p>
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => {
                                        setFiltroHotel('TODOS');
                                        setFiltroCategoria('TODAS');
                                        setFiltroCapacidad(1);
                                        setBusquedaTexto('');
                                    }}
                                >
                                    Restablecer filtros
                                </button>
                            </div>
                        ) : vistaCatalogo === 'LISTA' ? (
                            /* Vista 1: Lista Horizontal Boutique con entrada escalonada */
                            <div className="hp-rooms-list" key="vista-lista">
                                {habitacionesDisponibles.map((hab, idx) => {
                                    const precioNoche = Number(hab.tipoHabitacion?.precioBase || 0);
                                    const totalEstimado = precioNoche * nochesSeleccionadas;
                                    const amenidades = obtenerAmenidadesHabitacion(hab);
                                    const capacidad = hab.tipoHabitacion?.capacidad || 2;
                                    const evalHab = evaluarDisponibilidadHabitacion(hab, fechaEntrada, fechaSalida);
                                    const puedeExtender = !evalHab.disponibleEnFechas
                                        && hab.diaExtraDisponible
                                        && misReservas.some(r => r.idReserva === hab.idReservaActiva);

                                    return (
                                        <article
                                            key={hab.idHabitacion}
                                            className={`hp-room-row-card hp-room-anim-list ${!evalHab.disponibleEnFechas ? 'has-date-conflict' : ''}`}
                                            style={{ '--card-idx': Math.min(idx, 8) }}
                                        >
                                            <div className="hp-room-row-media">
                                                <img
                                                    src={obtenerImagenHabitacion(hab)}
                                                    alt={obtenerAltHabitacion(hab)}
                                                    className="hp-room-img"
                                                    loading="lazy"
                                                    referrerPolicy="no-referrer"
                                                    onError={(e) => aplicarFallbackImagen(e, obtenerPresetHabitacion(hab))}
                                                />
                                                <div className="hp-room-location-tag">
                                                    <MapPin size={12} /> {hab.hotel?.ciudad || 'México'}{isAuthenticated ? ` · Hab. ${hab.numero}` : ''}
                                                </div>
                                                {/* Solo mostrar aviso sobre la foto cuando la habitación tenga ocupación en las fechas */}
                                                {!evalHab.disponibleEnFechas && (
                                                    <span className="hp-room-status-pill is-busy">
                                                        <Clock size={11} />
                                                        Libre desde {formatearFechaOcupacion(evalHab.fechaLiberacion)}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="hp-room-row-info">
                                                <div>
                                                    <div className="hp-room-row-meta">
                                                        {evalHab.disponibleEnFechas && (
                                                            <span
                                                                className="hp-room-avail-dot"
                                                                title="Disponible para tus fechas"
                                                                aria-label="Disponible para tus fechas"
                                                            />
                                                        )}
                                                        <span className="hp-room-hotel-name">{hab.hotel?.nombre}</span>
                                                        <span>&bull;</span>
                                                        <span>Hasta {capacidad} {capacidad === 1 ? 'persona' : 'personas'}</span>
                                                        {isAuthenticated && (
                                                            <>
                                                                <span>&bull;</span>
                                                                <span>{obtenerSuperficieHabitacion(hab)}</span>
                                                            </>
                                                        )}
                                                    </div>
                                                    <h3 className="hp-room-row-title">{hab.tipoHabitacion?.nombre}</h3>
                                                </div>

                                                <div className="hp-room-amenity-pills">
                                                    {amenidades.slice(0, 4).map((a, i) => (
                                                        <span key={i} className="hp-room-amenity-chip">{a.label}</span>
                                                    ))}
                                                </div>

                                                {puedeExtender && (
                                                    <div>
                                                        <button
                                                            type="button"
                                                            className="hp-occupancy-jump-btn"
                                                            disabled={extendiendoReservaId === hab.idHabitacion}
                                                            onClick={() => handleAgregarDiaExtraHabitacion(hab)}
                                                        >
                                                            {extendiendoReservaId === hab.idHabitacion
                                                                ? 'Extendiendo...'
                                                                : `+1 Día extra (+$${Number(hab.costoDiaExtra || precioNoche).toLocaleString('es-MX')})`}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="hp-room-row-aside">
                                                <div className="hp-room-row-price">
                                                    <div className="hp-room-price-night num">
                                                        ${precioNoche.toLocaleString('es-MX', { minimumFractionDigits: 0 })} <span className="hp-unit">MXN / noche</span>
                                                    </div>
                                                    <div className="hp-room-price-total num">
                                                        Total ${totalEstimado.toLocaleString('es-MX', { minimumFractionDigits: 0 })} MXN ({nochesSeleccionadas} {nochesSeleccionadas === 1 ? 'noche' : 'noches'})
                                                    </div>
                                                </div>

                                                <div className="hp-room-row-actions">
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary"
                                                        onClick={() => abrirModalReserva(hab, !evalHab.disponibleEnFechas ? evalHab.fechaLiberacion : null)}
                                                    >
                                                        <span>
                                                            {!evalHab.disponibleEnFechas && evalHab.fechaLiberacion
                                                                ? `Desde ${formatearFechaOcupacion(evalHab.fechaLiberacion)}`
                                                                : 'Reservar ahora'}
                                                        </span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-ghost"
                                                        onClick={() => abrirDetalleHabitacion(hab)}
                                                    >
                                                        Ver detalles
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        ) : (
                            /* Vista 2: Cuadrícula Minimalista Editorial con entrada escalonada */
                            <div className="hp-rooms-grid" key="vista-grid">
                                {habitacionesDisponibles.map((hab, idx) => {
                                    const precioNoche = Number(hab.tipoHabitacion?.precioBase || 0);
                                    const totalEstimado = precioNoche * nochesSeleccionadas;
                                    const amenidades = obtenerAmenidadesHabitacion(hab);
                                    const capacidad = hab.tipoHabitacion?.capacidad || 2;
                                    const evalHab = evaluarDisponibilidadHabitacion(hab, fechaEntrada, fechaSalida);
                                    const puedeExtender = !evalHab.disponibleEnFechas
                                        && hab.diaExtraDisponible
                                        && misReservas.some(r => r.idReserva === hab.idReservaActiva);

                                    return (
                                        <article
                                            key={hab.idHabitacion}
                                            className={`hp-room-card hp-room-anim-grid ${!evalHab.disponibleEnFechas ? 'has-date-conflict' : ''}`}
                                            style={{ '--card-idx': Math.min(idx, 8) }}
                                        >
                                            <div>
                                                <div className="hp-room-media-wrap">
                                                    <img
                                                        src={obtenerImagenHabitacion(hab)}
                                                        alt={obtenerAltHabitacion(hab)}
                                                        className="hp-room-img"
                                                        loading="lazy"
                                                        referrerPolicy="no-referrer"
                                                        onError={(e) => aplicarFallbackImagen(e, obtenerPresetHabitacion(hab))}
                                                    />
                                                    <div className="hp-room-location-tag">
                                                        <MapPin size={12} /> {hab.hotel?.ciudad || 'México'}{isAuthenticated ? ` · Hab. ${hab.numero}` : ''}
                                                    </div>
                                                    {!evalHab.disponibleEnFechas && (
                                                        <span className="hp-room-status-pill is-busy">
                                                            <Clock size={11} />
                                                            Libre {formatearFechaOcupacion(evalHab.fechaLiberacion)}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="hp-room-body-minimal">
                                                    <div className="hp-room-header-meta">
                                                        <span className="hp-room-hotel-wrap">
                                                            {evalHab.disponibleEnFechas && (
                                                                <span
                                                                    className="hp-room-avail-dot"
                                                                    title="Disponible para tus fechas"
                                                                    aria-label="Disponible para tus fechas"
                                                                />
                                                            )}
                                                            <span className="hp-room-hotel-name">{hab.hotel?.nombre}</span>
                                                        </span>
                                                        <span className="hp-room-capacity">
                                                            {capacidad} {capacidad === 1 ? 'huésped' : 'huéspedes'}{isAuthenticated ? ` · ${obtenerSuperficieHabitacion(hab)}` : ''}
                                                        </span>
                                                    </div>

                                                    <h3 className="hp-room-title">{hab.tipoHabitacion?.nombre}</h3>

                                                    <div className="hp-room-amenities-inline">
                                                        {amenidades.slice(0, 3).map(a => a.label).join(' · ')}
                                                    </div>

                                                    {puedeExtender && (
                                                        <div style={{ marginTop: 8 }}>
                                                            <button
                                                                type="button"
                                                                className="hp-occupancy-jump-btn"
                                                                disabled={extendiendoReservaId === hab.idHabitacion}
                                                                onClick={() => handleAgregarDiaExtraHabitacion(hab)}
                                                            >
                                                                {extendiendoReservaId === hab.idHabitacion
                                                                    ? 'Extendiendo...'
                                                                    : `+1 Día extra (+$${Number(hab.costoDiaExtra || precioNoche).toLocaleString('es-MX')})`}
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="hp-room-footer-minimal">
                                                <div className="hp-room-price-col">
                                                    <span className="hp-room-price-night num">
                                                        ${precioNoche.toLocaleString('es-MX', { minimumFractionDigits: 0 })} <span className="hp-unit">/ noche</span>
                                                    </span>
                                                    <span className="hp-room-price-total num">
                                                        ${totalEstimado.toLocaleString('es-MX', { minimumFractionDigits: 0 })} total ({nochesSeleccionadas} n.)
                                                    </span>
                                                </div>

                                                <div className="hp-card-actions-minimal">
                                                    <button
                                                        type="button"
                                                        className="btn btn-ghost hp-btn-compact"
                                                        onClick={() => abrirDetalleHabitacion(hab)}
                                                    >
                                                        Detalles
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="btn btn-primary hp-btn-compact"
                                                        onClick={() => abrirModalReserva(hab, !evalHab.disponibleEnFechas ? evalHab.fechaLiberacion : null)}
                                                    >
                                                        <span>
                                                            {!evalHab.disponibleEnFechas && evalHab.fechaLiberacion
                                                                ? formatearFechaOcupacion(evalHab.fechaLiberacion)
                                                                : 'Reservar'}
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </section>
                </>
            )}

            {/* =================================================================
                VISTA 2: MIS RESERVACIONES E ITINERARIOS DE VIAJE
               ================================================================= */}
            {activeSection === 'mis-reservas' && (
                <section>
                    <div className="hp-section-header hp-reservas-header">
                        <div>
                            <h1 className="hp-hero-title">Mis Reservaciones</h1>
                            <p className="hp-section-desc">
                                Gestiona tus próximas estancias, descarga tu pase de abordar, confirma pre-reservas o reprograma tus fechas.
                            </p>
                        </div>
                        <div className="hp-reservas-header-actions">
                            {isAuthenticated && (
                                <button
                                    type="button"
                                    className="hp-icon-action-btn"
                                    onClick={cargarDatos}
                                    aria-label="Actualizar reservaciones"
                                    title="Actualizar reservaciones"
                                >
                                    <RefreshCw size={15} />
                                </button>
                            )}
                            <button type="button" className="btn btn-primary" onClick={() => cambiarSeccion('explorar')}>
                                <BedDouble size={16} /> Explorar hoteles
                            </button>
                        </div>
                    </div>

                    {!isAuthenticated ? (
                        <div className="table-card" style={{ padding: '56px 24px', textAlign: 'center', maxWidth: 560, margin: '0 auto' }}>
                            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--brand-terracotta-light)', color: 'var(--brand-terracotta)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                <Lock size={26} />
                            </div>
                            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--brand-ocean)', marginBottom: 8 }}>
                                Inicia sesión para consultar tus reservaciones
                            </h3>
                            <p style={{ color: 'var(--text-muted)', maxWidth: 440, margin: '0 auto 24px', fontSize: '0.95rem', lineHeight: 1.55 }}>
                                Como visitante puedes explorar nuestras propiedades y tarifas. Para gestionar tus itinerarios, pases de abordar y pre-reservas necesitas acceder a tu cuenta.
                            </p>
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                                <button type="button" className="btn btn-primary" onClick={() => navigate('/login')}>
                                    Iniciar sesión <ArrowRight size={16} />
                                </button>
                                <button type="button" className="btn btn-secondary" onClick={() => navigate('/registro')}>
                                    Crear cuenta gratis
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                    {/* Filtros por Estado unificados con el catálogo de habitaciones */}
                    <div className="hp-category-bar" style={{ marginBottom: '1.5rem' }}>
                        {[
                            { id: 'TODAS', label: 'Todas', count: misReservas.length },
                            { id: 'ACTIVAS', label: 'Activas', count: misReservas.filter(r => r.estado === 'Confirmada' || r.estado === 'Ocupada').length },
                            { id: 'PRE_RESERVAS', label: 'Por confirmar', count: misReservas.filter(r => r.estado === 'Pre-reserva').length },
                            { id: 'CANCELADAS', label: 'Historial', count: misReservas.filter(r => r.estado === 'Cancelada' || r.estado === 'Finalizada' || r.estado === 'No-Show').length }
                        ].map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                className={`hp-cat-pill ${filtroEstadoReserva === tab.id ? 'active' : ''} ${tab.count === 0 && tab.id !== 'TODAS' ? 'is-empty' : ''}`}
                                onClick={() => setFiltroEstadoReserva(tab.id)}
                            >
                                <span>{tab.label}</span>
                                <span className="hp-cat-pill-count num">{tab.count}</span>
                            </button>
                        ))}
                    </div>

                    {reservasFiltradas.length === 0 ? (
                        <div className="table-card" style={{ padding: '64px 24px', textAlign: 'center' }}>
                            <Calendar size={44} style={{ color: 'var(--brand-terracotta)', marginBottom: 14, opacity: 0.7 }} />
                            <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--brand-ocean)', marginBottom: 8 }}>
                                No hay reservaciones en esta categoría
                            </h3>
                            <p style={{ color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto 20px', fontSize: '0.94rem' }}>
                                Explora nuestras propiedades en Cancún, Ciudad de México, Guadalajara y más destinos para programar tu próxima estancia.
                            </p>
                            <button type="button" className="btn btn-primary" onClick={() => cambiarSeccion('explorar')}>
                                Explorar hoteles <ArrowRight size={16} />
                            </button>
                        </div>
                    ) : (
                        <div className="hp-boarding-list" key={filtroEstadoReserva}>
                            {reservasFiltradas.map((r, idx) => {
                                const esPreReserva = r.estado === 'Pre-reserva';
                                const esCancelada = r.estado === 'Cancelada';
                                const esFinalizada = r.estado === 'Finalizada';
                                const esOcupada = r.estado === 'Ocupada';
                                const esActiva = !esCancelada && !esFinalizada && r.estado !== 'No-Show';
                                const estadoClase = esCancelada || r.estado === 'No-Show'
                                    ? 'cancelada'
                                    : esPreReserva
                                        ? 'prereserva'
                                        : esOcupada
                                            ? 'ocupada'
                                            : esFinalizada
                                                ? 'finalizada'
                                                : 'confirmada';
                                const saldoPendiente = Math.max(Number(r.total || 0) - Number(r.anticipo || 0), 0);
                                const llegada = formatFechaItinerario(r.fechaEntrada);
                                const salida = formatFechaItinerario(r.fechaSalida);
                                return (
                                    <article
                                        key={r.idReserva}
                                        className={`hp-boarding-pass hp-room-anim-list is-status-${estadoClase}`}
                                        style={{ '--card-idx': Math.min(idx, 8) }}
                                    >
                                        {/* Sección 1: Portada Fotográfica de la Suite */}
                                        <div className="hp-boarding-media">
                                            <img
                                                src={obtenerImagenHabitacion(r.habitacion)}
                                                alt={r.habitacion?.tipoHabitacion?.nombre || 'Suite de hotel'}
                                                className="hp-boarding-img"
                                                loading="lazy"
                                                referrerPolicy="no-referrer"
                                                onError={(e) => aplicarFallbackImagen(e, obtenerPresetHabitacion(r.habitacion))}
                                            />
                                            <div className="hp-boarding-media-badge">
                                                <MapPin size={12} />
                                                <span>{r.habitacion?.hotel?.ciudad || 'Costa Mexicana'}</span>
                                            </div>
                                        </div>

                                        {/* Sección 2: Itinerario y Ruta de Vuelo/Estancia */}
                                        <div className="hp-boarding-body">
                                            <div>
                                                <div className="hp-boarding-hotel-kicker">
                                                    <Hotel size={13} />
                                                    <span>{r.habitacion?.hotel?.nombre || 'Hotel Paraíso'} · {r.habitacion?.hotel?.ciudad || 'México'}</span>
                                                </div>
                                                <h3 className="hp-boarding-room-title">
                                                    {r.habitacion?.tipoHabitacion?.nombre || 'Suite'} — Habitación <span className="num">{r.habitacion?.numero}</span>
                                                </h3>
                                            </div>

                                            {/* Módulo de Itinerario de Estancia (Check-in, Noches y Check-out) */}
                                            <div className="hp-boarding-route">
                                                <div className="hp-itin-station hp-itin-station-in">
                                                    <div className="hp-itin-station-header">
                                                        <span className="hp-itin-pill-tag hp-itin-pill-in">CHECK-IN</span>
                                                        <span className="hp-itin-station-time">
                                                            <Clock size={11} /> 15:00 hrs
                                                        </span>
                                                    </div>
                                                    <div className="hp-itin-station-content">
                                                        <div className="hp-itin-day-number num">{llegada.dia}</div>
                                                        <div className="hp-itin-meta">
                                                            <div className="hp-itin-month-year">{llegada.mes} {llegada.anio}</div>
                                                            <div className="hp-itin-weekday">{llegada.diaSemanaCompleto}</div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="hp-itin-connector-col">
                                                    <div className="hp-itin-track-line">
                                                        <span className="hp-itin-track-dot" />
                                                        <div className="hp-itin-track-dash" />
                                                        <ArrowRight size={13} className="hp-itin-track-arrow" />
                                                    </div>
                                                    <div className="hp-itin-nights-badge">
                                                        <Moon size={12} className="hp-itin-moon" />
                                                        <span className="num"><strong>{r.noches || 1}</strong> {r.noches === 1 ? 'noche' : 'noches'}</span>
                                                    </div>
                                                </div>

                                                <div className="hp-itin-station hp-itin-station-out">
                                                    <div className="hp-itin-station-header right">
                                                        <span className="hp-itin-station-time">
                                                            <Clock size={11} /> 12:00 hrs
                                                        </span>
                                                        <span className="hp-itin-pill-tag hp-itin-pill-out">CHECK-OUT</span>
                                                    </div>
                                                    <div className="hp-itin-station-content right">
                                                        <div className="hp-itin-meta right">
                                                            <div className="hp-itin-month-year">{salida.mes} {salida.anio}</div>
                                                            <div className="hp-itin-weekday">{salida.diaSemanaCompleto}</div>
                                                        </div>
                                                        <div className="hp-itin-day-number num">{salida.dia}</div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Huéspedes y Especificaciones */}
                                            <div className="hp-boarding-specs-row">
                                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                                                    <Users size={14} color="var(--brand-terracotta)" />
                                                    {/* Pluralización correcta en singular y plural */}
                                                    {(() => {
                                                        const adultos = r.adultos || 1;
                                                        const ninos = r.ninos || 0;
                                                        const totalHuespedes = adultos + ninos;
                                                        return (
                                                            <>
                                                                <strong className="num">{totalHuespedes}</strong> {totalHuespedes === 1 ? 'huésped' : 'huéspedes'} ({adultos} {adultos === 1 ? 'adulto' : 'adultos'}{ninos ? `, ${ninos} ${ninos === 1 ? 'niño' : 'niños'}` : ''})
                                                            </>
                                                        );
                                                    })()}
                                                </span>
                                                <span>•</span>
                                                <span>Piso <strong className="num">{r.habitacion?.piso || 1}</strong></span>
                                                {r.cuna && <span className="hp-modal-pill-tag">Cuna de cortesía</span>}
                                                {r.camaExtra && <span className="hp-modal-pill-tag">Cama extra</span>}
                                            </div>

                                            {/* Aviso de desocupación en Mis Reservaciones */}
                                            {esActiva && (
                                                <div className={`hp-boarding-checkout-notice ${r.porDesocuparse ? 'is-soon' : ''}`}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontWeight: 600 }}>
                                                        <Bell size={14} />
                                                        <span>
                                                            {r.porDesocuparse
                                                                ? `Aviso: Tu habitación está próxima a desocuparse el ${formatearFechaOcupacion(r.fechaSalida, true)} a las 12:00 hrs.`
                                                                : `Fecha programada de desocupación: ${formatearFechaOcupacion(r.fechaSalida, true)} a las 12:00 hrs.`}
                                                        </span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Sección 3: Talón / Cupón Perforado (Stub) con Folio y Acciones Contextuales */}
                                        <div className="hp-boarding-stub">
                                            <div className="hp-boarding-stub-top">
                                                <div className="hp-boarding-stub-header-row">
                                                    <span className="hp-boarding-folio-tag">FOLIO</span>
                                                    <span className={`hp-boarding-status-inline is-${estadoClase}`}>
                                                        <span className="hp-boarding-status-dot" aria-hidden="true" />
                                                        <span>{r.estado}</span>
                                                    </span>
                                                </div>
                                                <div className="hp-boarding-folio-value num">
                                                    {r.folio || `#${r.idReserva}`}
                                                </div>
                                            </div>

                                            {/* Desglose Financiero con tokens cálidos de marca */}
                                            <div className="hp-boarding-finance-block">
                                                <div className="hp-boarding-finance-kicker">
                                                    Total de estancia
                                                </div>
                                                <div className="hp-boarding-finance-total">
                                                    $<span className="num">{Number(r.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })}</span> <span className="hp-boarding-currency">MXN</span>
                                                </div>
                                                <div className="hp-boarding-finance-detail">
                                                    <span>Anticipo:</span>
                                                    <strong style={{ color: Number(r.anticipo || 0) > 0 ? 'var(--brand-palm, #2d5a43)' : 'var(--text-muted)' }} className="num">
                                                        ${Number(r.anticipo || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                    </strong>
                                                </div>
                                                {esCancelada ? (
                                                    r.observaciones ? (() => {
                                                        const partesObs = String(r.observaciones).split('|').map(s => s.trim()).filter(Boolean);
                                                        const motivoLimpio = partesObs.length > 1 ? partesObs[partesObs.length - 1] : partesObs[0];
                                                        return (
                                                            <div className="hp-boarding-cancel-note">
                                                                <span className="hp-boarding-cancel-label">Motivo</span>
                                                                <span>{motivoLimpio}</span>
                                                            </div>
                                                        );
                                                    })() : null
                                                ) : (
                                                    <div className="hp-boarding-finance-detail">
                                                        <span>Restante al Check-in:</span>
                                                        <strong style={{ color: saldoPendiente > 0 ? 'var(--brand-terracotta)' : 'var(--brand-palm, #2d5a43)' }} className="num">
                                                            ${saldoPendiente.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                        </strong>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Acciones Contextuales */}
                                            <div className="hp-boarding-actions">
                                                {/* En reservas canceladas el comprobante es discreto; en activas/pre-reservas es primario */}
                                                <button
                                                    type="button"
                                                    className={`hp-boarding-btn ${esCancelada || esFinalizada ? 'hp-boarding-btn-secondary' : 'hp-boarding-btn-primary'}`}
                                                    onClick={() => setVoucherReserva(r)}
                                                >
                                                    <FileText size={14} /> {esCancelada ? 'Ver comprobante' : 'Pase de abordar / Voucher'}
                                                </button>

                                                {esPreReserva ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="hp-boarding-btn hp-boarding-btn-amber"
                                                            onClick={() => handleConfirmarMiReserva(r)}
                                                        >
                                                            <HelpCircle size={14} /> ¿Cómo confirmar con anticipo?
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="hp-boarding-btn hp-boarding-btn-secondary"
                                                            onClick={() => {
                                                                setReservaReprogramar(r);
                                                                setNuevaEntrada(r.fechaEntrada);
                                                                setNuevaSalida(r.fechaSalida);
                                                            }}
                                                        >
                                                            <Edit3 size={14} /> Reprogramar fechas
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="hp-boarding-btn hp-boarding-btn-danger"
                                                            onClick={() => handleCancelarMiReserva(r)}
                                                        >
                                                            <XCircle size={14} /> Cancelar pre-reserva
                                                        </button>
                                                    </>
                                                ) : esActiva ? (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className="hp-boarding-btn hp-boarding-btn-secondary"
                                                            onClick={() => {
                                                                setReservaReprogramar(r);
                                                                setNuevaEntrada(r.fechaEntrada);
                                                                setNuevaSalida(r.fechaSalida);
                                                            }}
                                                        >
                                                            <Edit3 size={14} /> Cambiar fechas
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className="hp-boarding-btn hp-boarding-btn-danger"
                                                            onClick={() => handleCancelarMiReserva(r)}
                                                        >
                                                            <XCircle size={14} /> Cancelar estancia
                                                        </button>
                                                    </>
                                                ) : esFinalizada ? (
                                                    <div className="hp-boarding-ended-note">
                                                        Estancia finalizada
                                                    </div>
                                                ) : null}
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                        </>
                    )}
                </section>
            )}

            {/* =================================================================
                VISTA 3: MI PERFIL DEL HUÉSPED (INFORMACIÓN ERGONÓMICA Y SEGURA)
               ================================================================= */}
            {activeSection === 'mi-perfil' && (
                <section>
                    <div className="hp-guide-header">
                        <h1 className="hp-hero-title">Mi Perfil</h1>
                        <p className="hp-section-desc">
                            Administra tu información personal, datos de contacto y credenciales de acceso.
                        </p>
                    </div>

                    {!isAuthenticated ? (
                        <div className="table-card" style={{ padding: '56px 24px', textAlign: 'center', maxWidth: 560, margin: '0 auto' }}>
                            <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--brand-terracotta-light)', color: 'var(--brand-terracotta)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                <User size={26} />
                            </div>
                            <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--brand-ocean)', marginBottom: 8 }}>
                                Tu perfil de huésped está protegido
                            </h3>
                            <p style={{ color: 'var(--text-muted)', maxWidth: 440, margin: '0 auto 24px', fontSize: '0.95rem', lineHeight: 1.55 }}>
                                Inicia sesión o regístrate para configurar tus datos de contacto y credenciales de acceso.
                            </p>
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                                <button type="button" className="btn btn-primary" onClick={() => navigate('/login')}>
                                    Iniciar sesión <ArrowRight size={16} />
                                </button>
                                <button type="button" className="btn btn-secondary" onClick={() => navigate('/registro')}>
                                    Crear cuenta
                                </button>
                            </div>
                        </div>
                    ) : (
                    <div className="hp-profile-clean-card">
                        <div className="hp-profile-header-strip">
                            <div className="hp-profile-avatar">
                                {(user?.nombre || 'H')[0].toUpperCase()}
                            </div>
                            <div className="hp-profile-main-meta">
                                <h2 className="hp-profile-name">{user?.nombre || 'Huésped Distinguido'}</h2>
                                <div className="hp-profile-email">
                                    <Mail size={14} /> {user?.email}
                                </div>
                                <div className="hp-profile-status-line">
                                    <span className="hp-profile-verified-inline">
                                        <span className="hp-room-avail-dot" aria-hidden="true" />
                                        Correo verificado
                                    </span>
                                    <span className="hp-profile-sep" aria-hidden="true">&middot;</span>
                                    <span className="num">
                                        {misReservas.length} {misReservas.length === 1 ? 'reservación' : 'reservaciones'}
                                    </span>
                                    {totalNochesAcumuladas > 0 && (
                                        <>
                                            <span className="hp-profile-sep" aria-hidden="true">&middot;</span>
                                            <span className="num">
                                                {totalNochesAcumuladas} {totalNochesAcumuladas === 1 ? 'noche acumulada' : 'noches acumuladas'}
                                            </span>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className="hp-profile-form-body">
                            {/* Bloque 1: Información Personal y Teléfono de Contacto */}
                            <form onSubmit={handleGuardarPreferenciasPerfil} className="hp-profile-subblock">
                                <div className="hp-profile-block-heading">
                                    <span className="hp-editorial-icon-badge"><User size={16} /></span>
                                    <div>
                                        <h3 className="hp-profile-form-title">Información de Contacto</h3>
                                        <p className="hp-profile-block-desc">Datos asociados a tus itinerarios y notificaciones de estancia.</p>
                                    </div>
                                </div>
                                
                                <div className="hp-profile-fields-grid">
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label" htmlFor="perfil-nombre">Nombre del Titular</label>
                                        <input
                                            id="perfil-nombre"
                                            type="text"
                                            className="form-input"
                                            value={nombrePerfil}
                                            onChange={e => setNombrePerfil(e.target.value)}
                                            maxLength={120}
                                            required
                                        />
                                    </div>
                                    <div className="form-group" style={{ marginBottom: 0 }}>
                                        <label className="form-label" htmlFor="perfil-email">Correo Electrónico (no editable)</label>
                                        <input id="perfil-email" type="email" className="form-input hp-input-readonly" value={user?.email || ''} disabled />
                                    </div>
                                    {/* Clase responsiva para ocupar 2 columnas en desktop y 1 en móvil */}
                                    <div className="form-group hp-profile-field-full" style={{ marginBottom: 0 }}>
                                        <label className="form-label" htmlFor="perfil-telefono">Teléfono de Contacto (10 dígitos)</label>
                                        <input
                                            id="perfil-telefono"
                                            type="tel"
                                            inputMode="numeric"
                                            className="form-input"
                                            value={telefonoHuesped}
                                            onChange={e => {
                                                setTelefonoHuesped(e.target.value.replace(/\D/g, '').slice(0, 10));
                                                if (perfilError) setPerfilError('');
                                                if (perfilSuccess) setPerfilSuccess('');
                                            }}
                                            placeholder="Ej. 5512345678"
                                            maxLength={10}
                                            aria-invalid={telefonoHuesped.length > 0 && telefonoHuesped.length < 10}
                                            style={telefonoHuesped.length > 0 && telefonoHuesped.length < 10 ? { borderColor: '#dc2626' } : undefined}
                                            required
                                        />
                                        {telefonoHuesped.length > 0 && telefonoHuesped.length < 10 && (
                                            <p
                                                role="alert"
                                                style={{
                                                    margin: '6px 0 0',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 600,
                                                    color: '#b91c1c',
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: '6px'
                                                }}
                                            >
                                                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                                                <span>
                                                    Debe contener 10 dígitos ({telefonoHuesped.length}/10 — faltan {10 - telefonoHuesped.length}).
                                                </span>
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {perfilError && (
                                    <div className="alert-banner alert-error" role="alert" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
                                        <AlertCircle size={16} /> <span>{perfilError}</span>
                                    </div>
                                )}
                                {perfilSuccess && (
                                    <div className="alert-banner alert-success" role="status" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
                                        <CheckCircle2 size={16} /> <span>{perfilSuccess}</span>
                                    </div>
                                )}

                                <div className="hp-profile-contact-actions">
                                    <button type="submit" className="btn btn-primary hp-profile-save-btn" disabled={guardandoPerfil}>
                                        <CheckCircle2 size={16} /> {guardandoPerfil ? 'Guardando...' : 'Guardar datos de contacto'}
                                    </button>
                                </div>
                            </form>

                            {/* Separador sutil */}
                            <hr className="hp-profile-divider" />

                            {/* Bloque 2: Seguridad y Cambio de Contraseña */}
                            <div className="hp-profile-subblock">
                                <div className="hp-profile-block-heading">
                                    <span className="hp-editorial-icon-badge"><KeyRound size={16} /></span>
                                    <div>
                                        <h3 className="hp-profile-form-title">Seguridad y Cambio de Contraseña</h3>
                                        <p className="hp-profile-block-desc">
                                            Actualiza tu clave de acceso ingresando tu contraseña actual y la nueva dos veces.
                                        </p>
                                    </div>
                                </div>

                                {/* Mensajes de Confirmación o Error */}
                                {pwSuccess && (
                                    <div className="hp-profile-alert hp-profile-alert-success" role="alert">
                                        <CheckCircle2 size={18} />
                                        <div>
                                            <strong>¡Contraseña actualizada!</strong>
                                            <div>{pwSuccess}</div>
                                        </div>
                                    </div>
                                )}
                                {pwError && (
                                    <div className="hp-profile-alert hp-profile-alert-danger" role="alert">
                                        <AlertCircle size={18} />
                                        <div>
                                            <strong>Atención</strong>
                                            <div>{pwError}</div>
                                        </div>
                                    </div>
                                )}

                                <form onSubmit={handleCambiarPassword} className="hp-profile-pw-form">
                                    <div className="form-group" style={{ marginBottom: '1.15rem' }}>
                                        <label className="form-label" htmlFor="perfil-pw-actual">Contraseña Actual</label>
                                        <div className="hp-pw-input-wrap">
                                            <input
                                                id="perfil-pw-actual"
                                                type={showPwActual ? 'text' : 'password'}
                                                className="form-input"
                                                placeholder="Ingresa tu contraseña actual"
                                                value={pwActual}
                                                onChange={e => { setPwActual(e.target.value); setPwError(''); setPwSuccess(''); }}
                                                required
                                            />
                                            <button
                                                type="button"
                                                className="hp-pw-eye-btn"
                                                onClick={() => setShowPwActual(!showPwActual)}
                                                tabIndex={-1}
                                                title={showPwActual ? 'Ocultar contraseña' : 'Ver contraseña'}
                                            >
                                                {showPwActual ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="hp-profile-fields-grid" style={{ marginBottom: 0 }}>
                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <label className="form-label" htmlFor="perfil-pw-nueva">Nueva Contraseña (mínimo 8 caracteres)</label>
                                            <div className="hp-pw-input-wrap">
                                                <input
                                                    id="perfil-pw-nueva"
                                                    type={showPwNueva ? 'text' : 'password'}
                                                    className="form-input"
                                                    placeholder="Mínimo 8 caracteres"
                                                    value={pwNueva}
                                                    onChange={e => { setPwNueva(e.target.value); setPwError(''); setPwSuccess(''); }}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    className="hp-pw-eye-btn"
                                                    onClick={() => setShowPwNueva(!showPwNueva)}
                                                    tabIndex={-1}
                                                    title={showPwNueva ? 'Ocultar contraseña' : 'Ver contraseña'}
                                                >
                                                    {showPwNueva ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                        </div>

                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <label className="form-label" htmlFor="perfil-pw-confirmar">Confirmar Nueva Contraseña</label>
                                            <div className="hp-pw-input-wrap">
                                                <input
                                                    id="perfil-pw-confirmar"
                                                    type={showPwConfirmar ? 'text' : 'password'}
                                                    className="form-input"
                                                    placeholder="Repite tu nueva contraseña"
                                                    value={pwConfirmar}
                                                    onChange={e => { setPwConfirmar(e.target.value); setPwError(''); setPwSuccess(''); }}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    className="hp-pw-eye-btn"
                                                    onClick={() => setShowPwConfirmar(!showPwConfirmar)}
                                                    tabIndex={-1}
                                                    title={showPwConfirmar ? 'Ocultar contraseña' : 'Ver contraseña'}
                                                >
                                                    {showPwConfirmar ? <EyeOff size={16} /> : <Eye size={16} />}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Indicador de coincidencia en vivo */}
                                    {pwNueva && pwConfirmar && (
                                        <div className={`hp-pw-match-badge ${pwNueva === pwConfirmar ? 'match' : 'mismatch'}`}>
                                            {pwNueva === pwConfirmar ? (
                                                <>
                                                    <CheckCircle2 size={14} /> Las nuevas contraseñas coinciden
                                                </>
                                            ) : (
                                                <>
                                                    <AlertCircle size={14} /> Las nuevas contraseñas aún no coinciden
                                                </>
                                            )}
                                        </div>
                                    )}

                                    <div className="hp-profile-pw-action-row">
                                        <button
                                            type="submit"
                                            className="btn btn-secondary hp-profile-pw-submit"
                                            disabled={pwCargando}
                                        >
                                            <Lock size={15} />
                                            <span>{pwCargando ? 'Actualizando contraseña...' : 'Actualizar contraseña'}</span>
                                        </button>
                                    </div>
                                </form>
                            </div>

                            {/* Pie de tarjeta con opción de Cerrar Sesión */}
                            <div className="hp-profile-footer-strip">
                                <button
                                    type="button"
                                    className="hp-profile-logout-btn"
                                    onClick={logout}
                                >
                                    <LogOut size={16} />
                                    <span>Cerrar sesión</span>
                                </button>
                            </div>
                        </div>
                    </div>
                    )}
                </section>
            )}

            {/* =================================================================
                VISTA 4: GUÍA DEL HUÉSPED, SERVICIOS Y POLÍTICAS (LECTURA EDITORIAL)
               ================================================================= */}
            {activeSection === 'experiencias' && (
                <section className="hp-editorial-guide">
                    {/* Cabecera Editorial alineada con Explorar Hoteles y Mis Reservaciones */}
                    <div className="hp-guide-header">
                        <h1 className="hp-hero-title">Guía y Políticas</h1>
                        <p className="hp-section-desc">
                            Conoce nuestros horarios de llegada y salida, modalidades de reservación, políticas de reembolso y respuestas rápidas para tu estancia.
                        </p>
                    </div>

                    {/* 01: Llegada y Salida */}
                    <article className="hp-editorial-chapter">
                        <div>
                            <div className="hp-editorial-chapter-kicker">01 · Llegada y Salida</div>
                            <h2 className="hp-editorial-chapter-title">El Ritual de Llegada y Despedida</h2>
                            <p className="hp-editorial-chapter-text">
                                Diseñamos los tiempos de recepción para asegurar que tu suite sea preparada con minuciosidad, garantizando ventilación natural, ropa de cama fresca y amenidades listas.
                            </p>
                            <ul className="hp-editorial-checklist">
                                <li className="hp-editorial-check-item">
                                    <span className="hp-editorial-icon-badge"><Clock size={16} /></span>
                                    <div>
                                        <strong>Llegada (Check-in): a partir de las 15:00 hrs.</strong>
                                        <div className="hp-editorial-check-desc">
                                            Recepción abierta las 24 horas. Si llegas antes, puedes disfrutar de la alberca o dejar tu equipaje en custodia.
                                        </div>
                                    </div>
                                </li>
                                <li className="hp-editorial-check-item">
                                    <span className="hp-editorial-icon-badge"><Clock size={16} /></span>
                                    <div>
                                        <strong>Salida (Check-out): hasta las 12:00 hrs.</strong>
                                        <div className="hp-editorial-check-desc">
                                            Permite a nuestro personal de camarería realizar la limpieza profunda de cada suite para los siguientes viajeros.
                                        </div>
                                    </div>
                                </li>
                                <li className="hp-editorial-check-item">
                                    <span className="hp-editorial-icon-badge"><ShieldCheck size={16} /></span>
                                    <div>
                                        <strong>Custodia de equipaje de cortesía.</strong>
                                        <div className="hp-editorial-check-desc">
                                            Resguardamos tus pertenencias sin costo antes de tu Check-in o después de tu Check-out.
                                        </div>
                                    </div>
                                </li>
                            </ul>
                        </div>
                        <figure className="hp-editorial-card-figure">
                            <img
                                src={IMAGENES_HOTEL.recepcion.webp}
                                alt={IMAGENES_HOTEL.recepcion.alt}
                                className="hp-editorial-card-img"
                                loading="lazy"
                            />
                            <figcaption className="hp-editorial-figure-caption">
                                Lobby abierto de arquitectura costera en Hotel Paraíso · Atención continua 24/7.
                            </figcaption>
                        </figure>
                    </article>

                    {/* 02: Reservaciones */}
                    <article className="hp-editorial-chapter reverse">
                        <figure className="hp-editorial-card-figure">
                            <img
                                src={IMAGENES_HOTEL.restaurante.webp}
                                alt={IMAGENES_HOTEL.restaurante.alt}
                                className="hp-editorial-card-img"
                                loading="lazy"
                            />
                            <figcaption className="hp-editorial-figure-caption">
                                Terraza gastronómica y descanso frente a la costa del Pacífico.
                            </figcaption>
                        </figure>
                        <div>
                            <div className="hp-editorial-chapter-kicker">02 · Reservaciones</div>
                            <h2 className="hp-editorial-chapter-title">Modalidades de Reservación</h2>
                            <p className="hp-editorial-chapter-text">
                                Creemos en dar certidumbre a tus planes de viaje. Ofrecemos dos modalidades claras para que asegures tu estancia sin presiones innecesarias.
                            </p>
                            <ul className="hp-editorial-checklist">
                                <li className="hp-editorial-check-item">
                                    <span className="hp-editorial-icon-badge"><CalendarCheck size={16} /></span>
                                    <div>
                                        <strong>Pre-reserva (apartado sin costo por 24 horas):</strong>
                                        <div className="hp-editorial-check-desc">
                                            Bloquea tu suite favorita en nuestro sistema de inmediato. Cuentas con 24 horas para transferir tu anticipo del 50% y enviar el comprobante a recepción.
                                        </div>
                                    </div>
                                </li>
                                <li className="hp-editorial-check-item">
                                    <span className="hp-editorial-icon-badge"><CheckCircle2 size={16} /></span>
                                    <div>
                                        <strong>Reservación confirmada (con 50% de anticipo):</strong>
                                        <div className="hp-editorial-check-desc">
                                            Una vez validado el anticipo, tu fecha queda garantizada con tarifa asegurada y pase de abordar digital.
                                        </div>
                                    </div>
                                </li>
                                <li className="hp-editorial-check-item">
                                    <span className="hp-editorial-icon-badge"><Award size={16} /></span>
                                    <div>
                                        <strong>Liquidación restante al Check-in:</strong>
                                        <div className="hp-editorial-check-desc">
                                            El 50% restante se liquida al momento de tu registro en recepción (efectivo, débito o crédito).
                                        </div>
                                    </div>
                                </li>
                            </ul>
                        </div>
                    </article>

                    {/* 03: Cancelaciones y Reembolsos */}
                    <div className="hp-guide-section-block">
                        <div className="hp-editorial-chapter-kicker">03 · Cancelaciones</div>
                        <h2 className="hp-editorial-chapter-title">Política Transparente de Cancelación y Reembolso</h2>
                        <p className="hp-editorial-chapter-text" style={{ maxWidth: '65ch' }}>
                            Entendemos que los imprevistos suceden. Nuestra política de cancelación opera en tramos de tiempo claros, devolviendo tu anticipo directamente a la CLABE bancaria que indiques al cancelar.
                        </p>

                        <div className="hp-refund-timeline">
                            <div className="hp-refund-tier is-tier-full">
                                <div className="hp-refund-pct num">100%</div>
                                <div className="hp-refund-label">Más de 72 horas antes</div>
                                <div className="hp-refund-desc">
                                    Reembolso íntegro de la totalidad de tu anticipo si cancelas con al menos 3 días de antelación al día de llegada.
                                </div>
                            </div>

                            <div className="hp-refund-tier is-tier-half">
                                <div className="hp-refund-pct num">50%</div>
                                <div className="hp-refund-label">Entre 24 y 72 horas antes</div>
                                <div className="hp-refund-desc">
                                    Reembolso de la mitad del anticipo cubierto. La otra mitad amortiza el bloqueo de habitación reservada.
                                </div>
                            </div>

                            <div className="hp-refund-tier is-tier-none">
                                <div className="hp-refund-pct num">0%</div>
                                <div className="hp-refund-label">Menos de 24 horas o No-show</div>
                                <div className="hp-refund-desc">
                                    Sin reembolso debido al compromiso de inventario y preparación exclusiva de la suite en el hotel.
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 04: Preguntas Frecuentes */}
                    <div style={{ marginBottom: '3rem' }}>
                        <div className="hp-editorial-chapter-kicker">04 · Preguntas Frecuentes</div>
                        <h2 className="hp-editorial-chapter-title">Dudas comunes de nuestros huéspedes</h2>
                        <p className="hp-editorial-chapter-text" style={{ maxWidth: '65ch' }}>
                            Respuestas claras sobre reservaciones directas, amenidades e itinerarios.
                        </p>

                        <div className="hp-editorial-faq">
                            {[
                                {
                                    q: '¿Puedo reprogramar las fechas de mi estancia sin costo adicional?',
                                    a: 'Sí. Desde tu módulo "Mis Reservaciones" puedes pulsar el botón "Cambiar fechas" en cualquier momento previo a tu llegada. La modificación no conlleva penalización alguna, quedando sujeta únicamente a la disponibilidad del hotel en las nuevas fechas.'
                                },
                                {
                                    q: '¿Qué incluye la tarifa mostrada en el catálogo de habitaciones?',
                                    a: 'Todas las tarifas publicadas ya incluyen impuestos hoteleros, acceso ilimitado a albercas, conexión Wi-Fi 6 de fibra óptica en toda la propiedad, servicio diario de camarería y bebida de bienvenida al momento del Check-in.'
                                },
                                {
                                    q: '¿Cómo confirmo una pre-reserva una vez realizado el anticipo bancario?',
                                    a: 'Transfiere el 50% del total a la cuenta oficial del hotel e informa a recepción enviando tu comprobante junto con tu número de folio (vía WhatsApp o correo electrónico). El personal administrativo validará el depósito y tu reservación pasará de inmediato a estado "Confirmada".'
                                },
                                {
                                    q: '¿Cómo funciona el Asistente de Recepción?',
                                    a: 'Nuestro Asistente de Recepción (disponible en el botón flotante inferior derecho) consulta en tiempo real el catálogo de Hotel Paraíso. Puedes preguntarle por disponibilidad de suites, cotizaciones exactas por fecha, amenidades y guiarte para registrar una pre-reserva.'
                                },
                                {
                                    q: '¿Se admiten cunas para bebés o camas adicionales en las habitaciones?',
                                    a: 'Sí. Al realizar tu reservación puedes solicitar cuna de bebé sin costo adicional. Si requieres cama extra, puedes marcar la casilla correspondiente para que nuestra camarería la acondicione antes de tu llegada.'
                                },
                                {
                                    q: '¿Dónde recibo mi reembolso en caso de cancelación oportuna?',
                                    a: 'Al cancelar tu reservación desde "Mis Reservaciones" podrás capturar el titular, banco y CLABE interbancaria de 18 dígitos donde deseas recibir tu devolución. La dispersión suele reflejarse entre 24 y 48 horas hábiles.'
                                }
                            ].map((item, idx) => {
                                const abierto = faqAbierto === idx;
                                return (
                                    <div
                                        key={idx}
                                        className={`hp-editorial-faq-item ${abierto ? 'open' : ''}`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => setFaqAbierto(abierto ? -1 : idx)}
                                            className="hp-editorial-faq-trigger"
                                            aria-expanded={abierto}
                                        >
                                            <span>{item.q}</span>
                                            <span className={`hp-faq-plus-icon ${abierto ? 'is-open' : ''}`} aria-hidden="true">
                                                <Plus size={18} />
                                            </span>
                                        </button>
                                        {abierto && (
                                            <div className="hp-editorial-faq-content">
                                                {item.a}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </section>
            )}

            {/* =================================================================
                MODAL 1: FICHA TÉCNICA DE HABITACIÓN (EDITORIAL & ARQUITECTÓNICA)
               ================================================================= */}
            <Modal
                isOpen={Boolean(habitacionDetalle)}
                onClose={() => setHabitacionDetalle(null)}
                title={habitacionDetalle ? habitacionDetalle.tipoHabitacion?.nombre : ''}
                subtitle={habitacionDetalle ? `${habitacionDetalle.hotel?.nombre} · Habitación ${habitacionDetalle.numero} · ${habitacionDetalle.hotel?.ciudad}` : ''}
                icon={BedDouble}
                maxWidth="620px"
            >
                {habitacionDetalle && (
                    <div className="hp-modal-ficha">
                        {/* Imagen grande en proporción 16:10 */}
                        <div className="hp-modal-ficha-media">
                            <img
                                src={obtenerImagenHabitacion(habitacionDetalle)}
                                alt={obtenerAltHabitacion(habitacionDetalle)}
                                className="hp-modal-ficha-img"
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={(e) => aplicarFallbackImagen(e, obtenerPresetHabitacion(habitacionDetalle))}
                            />
                            <div className="hp-modal-ficha-badge-bar">
                                <span className="hp-modal-pill-tag">
                                    <MapPin size={12} /> {habitacionDetalle.hotel?.ciudad || 'Costa del Pacífico'}
                                </span>
                                <span className="hp-modal-pill-tag">
                                    Piso {habitacionDetalle.piso} · Suite #{habitacionDetalle.numero}
                                </span>
                            </div>
                        </div>

                        <p className="hp-modal-ficha-desc">
                            {habitacionDetalle.tipoHabitacion?.descripcion || 'Espacio amplio concebido para el descanso sereno, con luz natural abundante, acabados en madera noble, ropa de cama de lino fresco y atmósfera que dialoga con el entorno natural.'}
                        </p>

                        {/* Metadatos arquitectónicos y de estancia */}
                        <div className="hp-modal-specs-grid">
                            <div className="hp-modal-spec-item">
                                <span className="hp-modal-spec-label">Capacidad</span>
                                <span className="hp-modal-spec-value">Hasta {habitacionDetalle.tipoHabitacion?.capacidad || 2} personas</span>
                            </div>
                            <div className="hp-modal-spec-item">
                                <span className="hp-modal-spec-label">Superficie</span>
                                <span className="hp-modal-spec-value">{obtenerSuperficieHabitacion(habitacionDetalle)}</span>
                            </div>
                            <div className="hp-modal-spec-item">
                                <span className="hp-modal-spec-label">Check-in / Out</span>
                                <span className="hp-modal-spec-value">15:00 h / 12:00 h</span>
                            </div>
                            <div className="hp-modal-spec-item">
                                <span className="hp-modal-spec-label">Propiedad</span>
                                <span className="hp-modal-spec-value">{habitacionDetalle.hotel?.direccion || habitacionDetalle.hotel?.nombre}</span>
                            </div>
                        </div>

                        {/* Amenidades en lista limpia */}
                        <div className="hp-modal-amenities-wrap">
                            <h4 className="hp-modal-block-title">Amenidades en la suite</h4>
                            <div className="hp-modal-amenities-clean-list">
                                {obtenerAmenidadesHabitacion(habitacionDetalle).map((am, i) => {
                                    const Icon = am.icon;
                                    return (
                                        <div key={i} className="hp-modal-amenity-pill">
                                            <Icon size={14} className="hp-modal-amenity-icon" />
                                            <span>{am.label}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Disponibilidad en Ficha Técnica con confidencialidad para huéspedes */}
                        {(() => {
                            const evalDet = evaluarDisponibilidadHabitacion(habitacionDetalle, fechaEntrada, fechaSalida);
                            if (evalDet.disponibleEnFechas) {
                                return (
                                    <div className="hp-room-occupancy-banner is-free">
                                        <div className="hp-occupancy-row-main">
                                            <CheckCircle2 size={15} />
                                            <span><strong>Disponible:</strong> Lista para reservar en tus fechas de estancia.</span>
                                        </div>
                                    </div>
                                );
                            }
                            return (
                                <div className="hp-room-occupancy-banner is-occupied">
                                    <div className="hp-occupancy-row-main">
                                        <Clock size={15} />
                                        <span>
                                            <strong>Próxima disponibilidad:</strong> Disponible a partir del <strong className="num">{formatearFechaOcupacion(evalDet.fechaLiberacion, true)}</strong> (Check-in 15:00 hrs).
                                        </span>
                                    </div>
                                </div>
                            );
                        })()}

                        {/* Política de cancelación clara */}
                        <div className="hp-modal-policy-card">
                            <ShieldCheck size={20} className="hp-modal-policy-icon" />
                            <div>
                                <h4 className="hp-modal-policy-title">Cancelación flexible garantizada</h4>
                                <p className="hp-modal-policy-text">
                                    Reembolso del 100% de cualquier anticipo cubierto si cancelas con al menos 72 horas de anticipación a la fecha de llegada (15:00 hrs). Sin penalizaciones ni cargos ocultos.
                                </p>
                            </div>
                        </div>

                        {/* Pie de ficha con tarifa por noche y botón Reservar */}
                        <div className="hp-modal-footer-bar">
                            <div className="hp-modal-price-col">
                                <span className="hp-modal-price-value num">
                                    ${Number(habitacionDetalle.tipoHabitacion?.precioBase || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN <span className="hp-modal-price-unit">/ noche</span>
                                </span>
                                <span className="hp-modal-price-note">
                                    Impuestos incluidos · Tarifa preferencial directa
                                </span>
                            </div>

                            <div className="hp-modal-action-btns">
                                <button
                                    type="button"
                                    className="btn btn-ghost"
                                    onClick={() => setHabitacionDetalle(null)}
                                >
                                    Cerrar ficha
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => {
                                        const evalDet = evaluarDisponibilidadHabitacion(habitacionDetalle, fechaEntrada, fechaSalida);
                                        const habParaModal = habitacionDetalle;
                                        setHabitacionDetalle(null);
                                        abrirModalReserva(habParaModal, !evalDet.disponibleEnFechas ? evalDet.fechaLiberacion : null);
                                    }}
                                >
                                    <span>
                                        {!evaluarDisponibilidadHabitacion(habitacionDetalle, fechaEntrada, fechaSalida).disponibleEnFechas && evaluarDisponibilidadHabitacion(habitacionDetalle, fechaEntrada, fechaSalida).fechaLiberacion
                                            ? `Disponible desde ${formatearFechaOcupacion(evaluarDisponibilidadHabitacion(habitacionDetalle, fechaEntrada, fechaSalida).fechaLiberacion)}`
                                            : 'Reservar'}
                                    </span>
                                    <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </Modal>

            {/* =================================================================
                MODAL 2: RESERVACIÓN CON FECHAS, RESUMEN FINANCIERO Y CTA CLARO
               ================================================================= */}
            <Modal
                isOpen={Boolean(habitacionSeleccionada)}
                onClose={cerrarModalReserva}
                title={habitacionSeleccionada ? `Reservar ${habitacionSeleccionada.tipoHabitacion?.nombre}` : ''}
                subtitle={habitacionSeleccionada ? `${habitacionSeleccionada.hotel?.nombre} · Habitación ${habitacionSeleccionada.numero}` : ''}
                icon={CalendarCheck}
                maxWidth="580px"
            >
                {habitacionSeleccionada && (
                    <form className="hp-modal-reserva" onSubmit={handleConfirmarReservacionNueva}>
                        {/* Selector de Fechas y Duración */}
                        <div className="hp-reserva-dates-dock">
                            <div className="hp-reserva-dates-header">
                                <span className="hp-reserva-kicker">Fechas de estancia</span>
                                <span className="hp-reserva-duration-chip num">
                                    <Clock size={13} /> {nochesSeleccionadas} {nochesSeleccionadas === 1 ? 'noche' : 'noches'}
                                </span>
                            </div>

                            <div className="hp-reserva-grid-2col">
                                <div className="form-group">
                                    <label className="form-label" htmlFor="hp-modal-fecha-in">
                                        <Calendar size={13} /> Llegada (Check-in 15:00)
                                    </label>
                                    <input
                                        id="hp-modal-fecha-in"
                                        type="date"
                                        className="form-input"
                                        value={fechaEntrada}
                                        min={fechaMinimaReserva}
                                        onChange={(e) => {
                                            let nueva = e.target.value;
                                            if (nueva && nueva < fechaMinimaReserva) {
                                                nueva = fechaMinimaReserva;
                                            }
                                            setFechaEntrada(nueva);
                                            setFechaSalida(sumarDiasFecha(nueva, nochesSeleccionadas));
                                        }}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label" htmlFor="hp-modal-fecha-out">
                                        <Calendar size={13} /> Salida (Check-out 12:00)
                                    </label>
                                    <input
                                        id="hp-modal-fecha-out"
                                        type="date"
                                        className="form-input"
                                        value={fechaSalida}
                                        min={sumarDiasFecha(fechaEntrada || fechaMinimaReserva, 1)}
                                        onChange={(e) => setFechaSalida(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            {/* Validación de disponibilidad en vivo con confidencialidad para huéspedes */}
                            {(() => {
                                const evalModal = evaluarDisponibilidadHabitacion(habitacionSeleccionada, fechaEntrada, fechaSalida);
                                if (!evalModal.disponibleEnFechas) {
                                    return (
                                        <div className="hp-room-occupancy-banner is-occupied" style={{ marginTop: 12 }}>
                                            <div className="hp-occupancy-row-main">
                                                <Clock size={14} />
                                                <span>
                                                    <strong>No disponible para las fechas seleccionadas.</strong>
                                                </span>
                                            </div>
                                            <div className="hp-occupancy-row-sub" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                                                <span>
                                                    Disponible a partir del <strong className="num">{formatearFechaOcupacion(evalModal.fechaLiberacion, true)}</strong> (Check-in 15:00 hrs).
                                                </span>
                                                {evalModal.fechaLiberacion && (
                                                    <button
                                                        type="button"
                                                        className="hp-occupancy-jump-btn"
                                                        onClick={() => {
                                                            const dur = Math.max(nochesSeleccionadas || 2, 1);
                                                            setFechaMinimaReserva(evalModal.fechaLiberacion);
                                                            setFechaEntrada(evalModal.fechaLiberacion);
                                                            setFechaSalida(sumarDiasFecha(evalModal.fechaLiberacion, dur));
                                                        }}
                                                    >
                                                        Elegir desde {formatearFechaOcupacion(evalModal.fechaLiberacion, true)}
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    );
                                }
                                return (
                                    <div className="hp-room-occupancy-banner is-free" style={{ marginTop: 12 }}>
                                        <div className="hp-occupancy-row-main">
                                            <CheckCircle2 size={14} />
                                            <span>
                                                <strong>Fechas disponibles:</strong> Del <span className="num">{formatearFechaOcupacion(fechaEntrada, true)}</span> al <span className="num">{formatearFechaOcupacion(fechaSalida, true)}</span>.
                                            </span>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Desglose Financiero con .num (incluye recargo de temporada alta +25% en Jul, Ago y Dic) */}
                        {(() => {
                            const precioNoche = Number(habitacionSeleccionada.tipoHabitacion?.precioBase || 0);
                            const calc = calcularTarifaPortal(precioNoche, fechaEntrada, fechaSalida, cunaExtra, camaExtra);
                            const totalEstimado = calc.total;
                            const anticipo = calc.anticipo;

                            return (
                                <div className="hp-reserva-pricing-breakdown">
                                    <div className="hp-reserva-price-row">
                                        <span>Tarifa por noche ({calc.noches} {calc.noches === 1 ? 'noche' : 'noches'})</span>
                                        <span className="num">${precioNoche.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
                                    </div>
                                    {calc.nochesTemporadaAlta > 0 && (
                                        <div className="hp-reserva-price-row">
                                            <span>Recargo temporada alta (+25% · {calc.nochesTemporadaAlta} {calc.nochesTemporadaAlta === 1 ? 'noche' : 'noches'})</span>
                                            <span className="hp-reserva-included-tag">Aplicado</span>
                                        </div>
                                    )}
                                    <div className="hp-reserva-price-row">
                                        <span>Impuestos y servicios hoteleros</span>
                                        <span className="hp-reserva-included-tag">Incluidos</span>
                                    </div>
                                    <div className="hp-reserva-price-row total">
                                        <span>Total de la estancia</span>
                                        <span className="num">${totalEstimado.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</span>
                                    </div>
                                    {modalidadReserva === 'CONFIRMADA' ? (
                                        <div className="hp-reserva-anticipo-row">
                                            <span>Anticipo del 50% requerido hoy:</span>
                                            <strong className="num">${anticipo.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong>
                                        </div>
                                    ) : (
                                        <div className="hp-reserva-prereserva-note">
                                            Aparta ahora sin desembolso. Tu reserva queda garantizada por 24 horas para liquidar.
                                        </div>
                                    )}
                                </div>
                            );
                        })()}

                        {/* Campos de Huéspedes y Teléfono */}
                        <div className="hp-reserva-grid-2col">
                            <div className="form-group">
                                <label className="form-label" htmlFor="hp-modal-huespedes">
                                    <Users size={13} /> Adultos (Máx. {habitacionSeleccionada.tipoHabitacion?.capacidad || 2})
                                </label>
                                <select
                                    id="hp-modal-huespedes"
                                    className="form-select"
                                    value={adultosReserva}
                                    onChange={e => setAdultosReserva(Number(e.target.value))}
                                >
                                    {Array.from({ length: habitacionSeleccionada.tipoHabitacion?.capacidad || 2 }, (_, i) => i + 1).map(n => (
                                        <option key={n} value={n}>{n} {n === 1 ? 'adulto' : 'adultos'}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="hp-modal-tel">
                                    <Phone size={13} /> Teléfono de contacto *
                                </label>
                                <input
                                    id="hp-modal-tel"
                                    type="tel"
                                    className="form-input"
                                    placeholder="Ej. 55 1234 5678"
                                    value={telefonoHuesped}
                                    onChange={e => setTelefonoHuesped(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {/* Modalidad informativa */}
                        <div style={{
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: 'var(--radius-sm)',
                            padding: '12px 14px',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 10,
                            fontSize: '0.82rem',
                            color: '#475569',
                            lineHeight: 1.4
                        }}>
                            <Clock size={18} style={{ color: 'var(--brand-terracotta)', flexShrink: 0, marginTop: 2 }} />
                            <div>
                                <strong style={{ color: '#0f172a', display: 'block', marginBottom: 2 }}>
                                    Apartado con Pre-reserva (Vigencia de 24 horas)
                                </strong>
                                Tu suite quedará bloqueada en el sistema. Para confirmar definitivamente tu estancia, deberás transferir el anticipo del 50% y enviar el comprobante a recepción para su validación administrativa.
                            </div>
                        </div>

                        {/* Opciones de confort */}
                        <div className="hp-reserva-checkboxes-row">
                            <label className="hp-reserva-checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={cunaExtra}
                                    onChange={e => setCunaExtra(e.target.checked)}
                                />
                                <span>Solicitar cuna para bebé (sin cargo adicional)</span>
                            </label>
                            <label className="hp-reserva-checkbox-label">
                                <input
                                    type="checkbox"
                                    checked={camaExtra}
                                    onChange={e => setCamaExtra(e.target.checked)}
                                />
                                <span>Solicitar cama extra</span>
                            </label>
                        </div>

                        {/* Peticiones especiales */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="hp-modal-notas">
                                Notas o peticiones de descanso (opcional)
                            </label>
                            <input
                                id="hp-modal-notas"
                                type="text"
                                className="form-input"
                                placeholder="Ej. Almohadas de pluma, piso alto, llegada vespertina..."
                                value={notasReserva}
                                onChange={e => setNotasReserva(e.target.value)}
                            />
                        </div>

                        {/* Botones de acción del Modal */}
                        <div className="hp-reserva-actions">
                            <button
                                type="button"
                                className="btn btn-ghost"
                                onClick={cerrarModalReserva}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={procesandoReserva || !evaluarDisponibilidadHabitacion(habitacionSeleccionada, fechaEntrada, fechaSalida).disponibleEnFechas}
                            >
                                {procesandoReserva ? (
                                    'Registrando estancia...'
                                ) : (
                                    <>
                                        <span>
                                            Apartar suite por {nochesSeleccionadas} {nochesSeleccionadas === 1 ? 'noche' : 'noches'}
                                        </span>
                                        <ArrowRight size={16} />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* =================================================================
                MODAL 3: COMPROBANTE DIGITAL / PASE DE ABORDAR EDITORIAL
               ================================================================= */}
            <Modal
                isOpen={Boolean(voucherReserva)}
                onClose={() => setVoucherReserva(null)}
                title={voucherReserva ? (voucherReserva.estado === 'Cancelada' ? `Comprobante · ${voucherReserva.folio || `#${voucherReserva.idReserva}`}` : `Pase de Abordar · ${voucherReserva.folio || `#${voucherReserva.idReserva}`}`) : ''}
                subtitle={voucherReserva ? `${voucherReserva.habitacion?.hotel?.nombre || 'Hotel Paraíso'} · ${voucherReserva.habitacion?.hotel?.ciudad || 'México'}` : ''}
                icon={FileText}
                maxWidth="490px"
            >
                {voucherReserva && (() => {
                    const estadoV = voucherReserva.estado || '';
                    const esCancV = estadoV === 'Cancelada' || estadoV === 'No-Show';
                    const esPreV = estadoV === 'Pre-reserva';
                    const esOcupV = estadoV === 'Ocupada';
                    const esFinV = estadoV === 'Finalizada';
                    const estadoClaseV = esCancV ? 'cancelada' : esPreV ? 'prereserva' : esOcupV ? 'ocupada' : esFinV ? 'finalizada' : 'confirmada';
                    const fIn = formatFechaItinerario(voucherReserva.fechaEntrada);
                    const fOut = formatFechaItinerario(voucherReserva.fechaSalida);
                    const partesObsV = String(voucherReserva.observaciones || '').split('|').map(s => s.trim()).filter(Boolean);
                    const motivoV = partesObsV.length > 1 ? partesObsV[partesObsV.length - 1] : partesObsV[0];

                    return (
                        <div className="hp-voucher-body">
                            {/* Cabecera cálida arena alineada con el portal */}
                            <div className={`hp-voucher-hero is-status-${estadoClaseV}`}>
                                <div className="hp-voucher-hero-top">
                                    <span className="hp-voucher-hotel-kicker">
                                        {voucherReserva.habitacion?.hotel?.nombre} · {voucherReserva.habitacion?.hotel?.ciudad}
                                    </span>
                                    <span className={`hp-boarding-status-inline is-${estadoClaseV}`}>
                                        <span className="hp-boarding-status-dot" aria-hidden="true" />
                                        <span>{estadoV}</span>
                                    </span>
                                </div>

                                <div className="hp-voucher-room-row">
                                    <h3 className="hp-voucher-room-title">
                                        {voucherReserva.habitacion?.tipoHabitacion?.nombre || 'Suite'}
                                    </h3>
                                    {voucherReserva.habitacion?.numero && (
                                        <span className="hp-voucher-room-num num">Hab. {voucherReserva.habitacion.numero}</span>
                                    )}
                                </div>

                                <div className="hp-voucher-guest-line">
                                    <span>Titular: <strong>{user?.nombre}</strong></span>
                                    {user?.email && <span className="hp-voucher-guest-email">{user.email}</span>}
                                </div>
                            </div>

                            {/* Itinerario y resumen financiero con fechas legibles */}
                            <div className="hp-voucher-grid">
                                <div className="hp-voucher-cell">
                                    <span className="hp-voucher-cell-label">Check-in · 15:00 hrs</span>
                                    <strong className="hp-voucher-cell-val num">{fIn.dia} {fIn.mes} {fIn.anio}</strong>
                                </div>
                                <div className="hp-voucher-cell">
                                    <span className="hp-voucher-cell-label">Check-out · 12:00 hrs</span>
                                    <strong className="hp-voucher-cell-val num">{fOut.dia} {fOut.mes} {fOut.anio}</strong>
                                </div>
                                <div className="hp-voucher-cell">
                                    <span className="hp-voucher-cell-label">Total de estancia</span>
                                    <strong className="hp-voucher-cell-val num">
                                        ${Number(voucherReserva.total || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                                    </strong>
                                </div>
                                <div className="hp-voucher-cell">
                                    <span className="hp-voucher-cell-label">Anticipo registrado</span>
                                    <strong
                                        className="hp-voucher-cell-val num"
                                        style={{ color: Number(voucherReserva.anticipo || 0) > 0 ? 'var(--brand-palm, #2d5a43)' : 'var(--text-muted)' }}
                                    >
                                        ${Number(voucherReserva.anticipo || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MXN
                                    </strong>
                                </div>
                            </div>

                            {esCancV && motivoV && (
                                <div className="hp-boarding-cancel-note" style={{ marginBottom: 14 }}>
                                    <span className="hp-boarding-cancel-label">Motivo</span>
                                    <span>{motivoV}</span>
                                </div>
                            )}

                            {/* Pie limpio con clave digital */}
                            <div className="hp-voucher-folio-footer">
                                <span className="hp-voucher-folio-label">Clave digital</span>
                                <span className="hp-voucher-folio-code num">
                                    {voucherReserva.folio || `#${voucherReserva.idReserva}`} · Hotel Paraíso
                                </span>
                            </div>

                            <div className="modal-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => setVoucherReserva(null)}>
                                    Cerrar
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => imprimirComprobanteReserva(voucherReserva)}
                                >
                                    <Printer size={15} />
                                    <span>Imprimir comprobante PDF</span>
                                </button>
                            </div>
                        </div>
                    );
                })()}
            </Modal>

            {/* =================================================================
                MODAL 3B: INSTRUCCIONES PARA CONFIRMAR PRE-RESERVA CON ANTICIPO
               ================================================================= */}
            <Modal
                isOpen={Boolean(reservaInstruccionesPago)}
                onClose={() => setReservaInstruccionesPago(null)}
                title={reservaInstruccionesPago ? `Confirmar Pre-reserva · ${reservaInstruccionesPago.folio || `#${reservaInstruccionesPago.idReserva}`}` : ''}
                subtitle="Validación de anticipo del 50% para garantizar tu estancia"
                icon={ShieldCheck}
                maxWidth="460px"
            >
                {reservaInstruccionesPago && (() => {
                    const total = Number(reservaInstruccionesPago.total || reservaInstruccionesPago.costoTotal || 0);
                    const anticipo = Number(reservaInstruccionesPago.anticipoRequerido || (total * 0.5));
                    return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            <div style={{
                                background: '#eef6f1',
                                border: '1px solid #c6e0d0',
                                borderRadius: 12,
                                padding: '14px 16px'
                            }}>
                                <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: '#2d5a43', letterSpacing: '0.04em' }}>
                                    Anticipo requerido (50%)
                                </div>
                                <div className="num" style={{ fontSize: '1.4rem', fontWeight: 800, color: '#16324f', marginTop: 2 }}>
                                    ${anticipo.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                                </div>
                                <div style={{ fontSize: '0.76rem', color: '#475569', marginTop: 2 }}>
                                    Total de la estancia: <strong className="num">${total.toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</strong>
                                </div>
                            </div>

                            <div style={{
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                borderRadius: 12,
                                padding: '12px 14px',
                                fontSize: '0.82rem',
                                color: '#334155',
                                lineHeight: 1.55
                            }}>
                                <strong style={{ color: '#0f172a', display: 'block', marginBottom: 6 }}>
                                    Pasos para confirmar tu suite:
                                </strong>
                                <div>1. Realiza tu transferencia bancaria o pago en mostrador por el <strong>50% de anticipo</strong> indicando tu folio <strong className="num">{reservaInstruccionesPago.folio}</strong>.</div>
                                <div style={{ marginTop: 4 }}>2. Envía tu comprobante a recepción; nuestro personal validará el depósito y actualizará tu estado a <strong>Confirmada</strong>.</div>
                                <div style={{ marginTop: 4 }}>3. El 50% restante se liquida al realizar tu Check-in (15:00 hrs).</div>
                            </div>

                            <div className="modal-actions">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => imprimirComprobanteReserva(reservaInstruccionesPago)}
                                >
                                    <Printer size={15} />
                                    <span>Imprimir ficha PDF</span>
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary"
                                    onClick={() => setReservaInstruccionesPago(null)}
                                >
                                    Entendido
                                </button>
                            </div>
                        </div>
                    );
                })()}
            </Modal>

            {/* =================================================================
                MODAL 4: REPROGRAMAR FECHAS
               ================================================================= */}
            <Modal
                isOpen={Boolean(reservaReprogramar)}
                onClose={() => { setReservaReprogramar(null); setErrorReprogramar(''); }}
                title={reservaReprogramar ? `Cambiar fechas (${reservaReprogramar.folio || '#' + reservaReprogramar.idReserva})` : ''}
                subtitle="Selecciona tus nuevas fechas de llegada y salida"
                icon={Calendar}
                maxWidth="440px"
            >
                {reservaReprogramar && (
                    <form onSubmit={handleGuardarNuevasFechas} className="modal-form">
                        {errorReprogramar && (
                            <div className="alert alert-error">
                                <Info size={16} />
                                <span>{errorReprogramar}</span>
                            </div>
                        )}
                        <div className="form-group">
                            <label className="form-label">Nueva Fecha de Llegada *</label>
                            <input
                                type="date"
                                className="form-input"
                                value={nuevaEntrada}
                                onChange={e => setNuevaEntrada(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Nueva Fecha de Salida *</label>
                            <input
                                type="date"
                                className="form-input"
                                value={nuevaSalida}
                                onChange={e => setNuevaSalida(e.target.value)}
                                required
                            />
                        </div>
                        <div className="modal-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setReservaReprogramar(null)}>
                                Cancelar
                            </button>
                            <button type="submit" className="btn btn-primary">
                                Guardar Nuevas Fechas
                            </button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* =================================================================
                MODAL 5: CANCELAR RESERVACIÓN CON POLÍTICA Y MONTO DE REEMBOLSO
               ================================================================= */}
            <Modal
                isOpen={Boolean(reservaACancelar)}
                onClose={() => !cancelandoReserva && setReservaACancelar(null)}
                title={reservaACancelar ? `Cancelar reservación — ${reservaACancelar.folio || '#' + reservaACancelar.idReserva}` : ''}
                subtitle="Revisión de política de cancelación y reembolso"
                icon={XCircle}
                maxWidth="480px"
            >
                {reservaACancelar && (
                    <form onSubmit={handleConfirmarCancelacion} className="modal-form">
                        {errorCancelacion && (
                            <div className="alert alert-error">
                                <Info size={16} />
                                <span>{errorCancelacion}</span>
                            </div>
                        )}

                        <div style={{
                            background: 'var(--bg-surface)', border: '1px solid var(--border-default)',
                            borderRadius: 12, padding: '12px 14px', fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.6
                        }}>
                            <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: 4 }}>Política de Reembolso:</strong>
                            <div>&bull; 72 h o más antes del check-in: <b>100% de reembolso</b></div>
                            <div>&bull; Entre 48 y 72 h antes del check-in: <b>50% de reembolso</b></div>
                            <div>&bull; Menos de 48 h antes del check-in: <b>Sin reembolso (0%)</b></div>
                        </div>

                        {cargandoReembolso ? (
                            <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)', textAlign: 'center', padding: '12px 0' }}>
                                Calculando monto de reembolso...
                            </div>
                        ) : infoReembolso && (
                            <div style={{
                                background: 'var(--color-warning-bg)', border: '1px solid var(--color-warning-border)',
                                borderRadius: 12, padding: '12px 14px', fontSize: '0.9rem', color: 'var(--text-primary)', lineHeight: 1.6
                            }}>
                                <div>Anticipo pagado: <b>${Number(reservaACancelar.anticipo || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN</b></div>
                                <div>
                                    Reembolso según política: <b>{infoReembolso.porcentaje}%</b> &rarr;{' '}
                                    <b style={{ color: 'var(--color-success)' }}>
                                        ${Number(infoReembolso.monto || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN
                                    </b>
                                </div>
                                {Number(infoReembolso.monto) > 0 && (
                                    <div style={{ fontSize: '0.78rem', color: 'var(--color-warning)', marginTop: 4 }}>
                                        El reembolso se dispersará a la cuenta bancaria indicada a continuación.
                                    </div>
                                )}
                            </div>
                        )}

                        {infoReembolso && Number(infoReembolso.monto) > 0 && (
                            <>
                                <div className="form-group">
                                    <label className="form-label">Titular de la cuenta *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        required
                                        value={formReembolso.titular}
                                        onChange={(e) => setFormReembolso({ ...formReembolso, titular: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Banco *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        required
                                        value={formReembolso.banco}
                                        onChange={(e) => setFormReembolso({ ...formReembolso, banco: e.target.value })}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">CLABE (18 dígitos) *</label>
                                    <input
                                        type="text"
                                        className="form-input"
                                        required
                                        maxLength={18}
                                        inputMode="numeric"
                                        value={formReembolso.clabe}
                                        onChange={(e) => setFormReembolso({ ...formReembolso, clabe: e.target.value.replace(/\D/g, '') })}
                                    />
                                </div>
                            </>
                        )}

                        <div className="modal-actions">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                onClick={() => setReservaACancelar(null)}
                                disabled={cancelandoReserva}
                            >
                                Volver
                            </button>
                            <button
                                type="submit"
                                className="btn btn-danger"
                                disabled={cancelandoReserva || cargandoReembolso || !infoReembolso}
                            >
                                <XCircle size={16} />
                                <span>{cancelandoReserva ? 'Cancelando...' : 'Confirmar cancelación'}</span>
                            </button>
                        </div>
                    </form>
                )}
            </Modal>

            {/* =================================================================
                MODAL: ACCESO EXCLUSIVO / INICIAR SESIÓN PARA RESERVAR
               ================================================================= */}
            <Modal
                isOpen={Boolean(modalRequiereSesion)}
                onClose={() => setModalRequiereSesion(null)}
                title={modalRequiereSesion?.titulo || 'Inicia sesión para reservar'}
                subtitle={modalRequiereSesion?.subtitulo || 'Hotel Paraíso · Costa & Hospitalidad'}
                icon={Lock}
                maxWidth="480px"
            >
                {modalRequiereSesion && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 16, paddingTop: 4 }}>
                        {modalRequiereSesion.habitacion && (
                            <div className="hp-auth-modal-suite-preview">
                                <img
                                    src={obtenerImagenHabitacion(modalRequiereSesion.habitacion)}
                                    alt={obtenerAltHabitacion(modalRequiereSesion.habitacion)}
                                    className="hp-auth-modal-suite-thumb"
                                    referrerPolicy="no-referrer"
                                    onError={(e) => aplicarFallbackImagen(e, obtenerPresetHabitacion(modalRequiereSesion.habitacion))}
                                />
                                <div className="hp-auth-modal-suite-info">
                                    <div className="hp-auth-modal-suite-name">
                                        {modalRequiereSesion.habitacion.tipoHabitacion?.nombre}
                                    </div>
                                    <div className="hp-auth-modal-suite-loc">
                                        <MapPin size={12} /> {modalRequiereSesion.habitacion.hotel?.nombre} · {modalRequiereSesion.habitacion.hotel?.ciudad}
                                    </div>
                                    <div className="hp-auth-modal-suite-price">
                                        ${Number(modalRequiereSesion.habitacion.tipoHabitacion?.precioBase || 0).toLocaleString('es-MX', { minimumFractionDigits: 2 })} MXN <span className="hp-price-unit">/ noche</span>
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="hp-auth-modal-guarantees-card">
                            <div className="hp-auth-modal-guarantee-row">
                                <CheckCircle2 size={16} className="hp-guarantee-icon" />
                                <span><strong>Apartado garantizado por 24 horas</strong> sin cobro inmediato con folio oficial.</span>
                            </div>
                            <div className="hp-auth-modal-guarantee-row">
                                <CheckCircle2 size={16} className="hp-guarantee-icon" />
                                <span><strong>Asistencia personalizada 24/7</strong> con nuestro Concierge IA y gestión de itinerarios.</span>
                            </div>
                        </div>

                        <div className="hp-auth-modal-footer-distributed">
                            <div className="hp-auth-modal-btn-row">
                                <button
                                    type="button"
                                    className="btn btn-secondary hp-auth-action-btn"
                                    onClick={() => {
                                        setModalRequiereSesion(null);
                                        navigate('/registro');
                                    }}
                                >
                                    <UserPlus size={15} />
                                    <span>Crear cuenta</span>
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary hp-auth-action-btn"
                                    onClick={() => {
                                        setModalRequiereSesion(null);
                                        navigate('/login');
                                    }}
                                >
                                    <LogIn size={15} />
                                    <span>Iniciar sesión</span>
                                    <ArrowRight size={15} />
                                </button>
                            </div>
                            <button
                                type="button"
                                className="hp-auth-modal-cancel-link"
                                onClick={() => setModalRequiereSesion(null)}
                            >
                                Seguir explorando sin iniciar sesión
                            </button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
}
