import React, { useState, useRef, useEffect } from 'react';
import {
    Hotel, Compass, CalendarCheck, BookOpen, User, LogOut,
    LogIn, UserPlus, ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ChatWidget from '../components/ChatWidget';
import NotificationBell from '../components/NotificationBell';
import './GuestLayout.css';

function limpiarTextoCorrupto(texto) {
    if (!texto) return '';
    return texto
        .replace(/Ã¡/g, 'á')
        .replace(/Ã©/g, 'é')
        .replace(/Ã­/g, 'í')
        .replace(/Ã³/g, 'ó')
        .replace(/Ãº/g, 'ú')
        .replace(/Ã±/g, 'ñ');
}

function obtenerIniciales(nombre) {
    const limpio = limpiarTextoCorrupto(nombre || 'Usuario').trim();
    const partes = limpio.split(/\s+/);
    if (partes.length >= 2) {
        return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return limpio.slice(0, 2).toUpperCase();
}

export default function GuestLayout({ children, activeTab, setActiveTab }) {
    const { user, isAuthenticated, logout, navigate, routePath } = useAuth();
    const [menuAbierto, setMenuAbierto] = useState(false);
    const [cuentaAbierta, setCuentaAbierta] = useState(false);
    const [conScroll, setConScroll] = useState(false);
    const [indicadorNav, setIndicadorNav] = useState({ left: 0, width: 0, visible: false });
    const headerRef = useRef(null);
    const cuentaRef = useRef(null);
    const tabRefs = useRef({});

    const huespedNavItems = [
        {
            id: 'portal-huesped',
            path: '/portal-huesped',
            label: 'Explorar Hoteles',
            desc: 'Descubre nuestras propiedades, tarifas y suites en México',
            icon: Compass,
            publico: true
        },
        {
            id: 'mis-reservas',
            path: '/mis-reservas',
            label: 'Mis Reservaciones',
            desc: 'Consulta tu itinerario, comprobantes PDF y pre-reservas',
            icon: CalendarCheck,
            publico: false
        },
        {
            id: 'experiencias',
            path: '/experiencias',
            label: 'Guía y Políticas',
            desc: 'Horarios de estancia, garantías y políticas de reembolso',
            icon: BookOpen,
            publico: true
        },
        {
            id: 'mi-perfil',
            path: '/mi-perfil',
            label: 'Mi Perfil',
            desc: 'Administra tus datos de contacto y seguridad de cuenta',
            icon: User,
            publico: false
        }
    ];

    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setMenuAbierto(false);
                setCuentaAbierta(false);
            }
        };
        const handleClickOutside = (e) => {
            if (cuentaRef.current && !cuentaRef.current.contains(e.target)) {
                setCuentaAbierta(false);
            }
        };
        const handleScroll = () => {
            setConScroll(window.scrollY > 8);
        };
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('mousedown', handleClickOutside);
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    // Calcular posición y ancho de la cápsula deslizante para la pestaña activa
    useEffect(() => {
        const actualizarIndicador = () => {
            const btn = tabRefs.current[activeTab];
            if (btn) {
                setIndicadorNav({
                    left: btn.offsetLeft,
                    width: btn.offsetWidth,
                    visible: true
                });
            } else {
                setIndicadorNav(prev => ({ ...prev, visible: false }));
            }
        };

        actualizarIndicador();
        window.addEventListener('resize', actualizarIndicador);
        if (document.fonts?.ready) {
            document.fonts.ready.then(actualizarIndicador).catch(() => {});
        }
        return () => window.removeEventListener('resize', actualizarIndicador);
    }, [activeTab, isAuthenticated]);

    const handleTabClick = (item) => {
        setMenuAbierto(false);
        setCuentaAbierta(false);
        if (setActiveTab) setActiveTab(item.id);
        navigate(item.path);
    };

    // Mostrar nombre limpio sin sufijos entre paréntesis como "(Huésped)"
    const nombreMostrar = (limpiarTextoCorrupto(user?.nombre) || 'Huésped')
        .replace(/\s*\([^)]*\)/g, '')
        .trim() || 'Huésped';

    const isAuthScreen = ['/login', '/registro', '/verificar-correo', '/recuperar-password'].includes(routePath);

    if (isAuthScreen) {
        return (
            <div className="auth-surface-wrapper" data-surface="brand" style={{ minHeight: '100vh', background: 'var(--brand-sand-light)', color: 'var(--text-primary)' }}>
                {children}
            </div>
        );
    }

    return (
        <div className="app-layout guest-layout-container" data-surface="brand">
            <div
                className={`guest-drawer-backdrop ${menuAbierto ? 'is-open' : ''}`}
                onClick={() => setMenuAbierto(false)}
                aria-hidden="true"
            />

            {/* Cabecera Boutique Editorial de 62px (Opción 1) */}
            <header
                ref={headerRef}
                className={`guest-navbar ${menuAbierto ? 'is-open' : ''} ${conScroll ? 'is-scrolled' : ''}`}
            >
                <div className="guest-navbar-inner">
                    {/* Izquierda: Monograma HP + Marca */}
                    <div className="guest-navbar-left">
                        <button
                            type="button"
                            className="guest-brand-wordmark"
                            onClick={() => {
                                setMenuAbierto(false);
                                setCuentaAbierta(false);
                                if (setActiveTab) setActiveTab('portal-huesped');
                                navigate('/portal-huesped');
                            }}
                        >
                            {/* Emblema unificado con /login: icono Hotel sobre degradado terracota */}
                            <div className="guest-brand-emblem" aria-hidden="true">
                                <Hotel size={18} />
                            </div>
                            <div>
                                <div className="guest-brand-title">Hotel Paraíso</div>
                                <div className="guest-brand-subtitle">Costa &amp; Hospitalidad</div>
                            </div>
                        </button>
                    </div>

                    {/* Centro: Cápsula agrupada con indicador deslizante animado */}
                    <nav className="guest-navbar-desktop-nav" aria-label="Navegación principal">
                        <span
                            className="guest-nav-sliding-pill"
                            style={{
                                transform: `translateX(${indicadorNav.left}px)`,
                                width: `${indicadorNav.width}px`,
                                opacity: indicadorNav.visible ? 1 : 0
                            }}
                            aria-hidden="true"
                        />
                        {huespedNavItems
                            .filter(item => item.id !== 'mi-perfil' && (isAuthenticated || item.publico))
                            .map((item) => {
                                const Icon = item.icon;
                                const isActive = activeTab === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        ref={(el) => {
                                            if (el) tabRefs.current[item.id] = el;
                                            else delete tabRefs.current[item.id];
                                        }}
                                        type="button"
                                        className={`guest-desktop-nav-link ${isActive ? 'is-active' : ''}`}
                                        onClick={() => handleTabClick(item)}
                                    >
                                        <Icon size={15} />
                                        <span>{item.label}</span>
                                    </button>
                                );
                            })}
                    </nav>

                    {/* Derecha: Notificaciones + Menú desplegable de cuenta */}
                    <div className="guest-navbar-actions">
                        {isAuthenticated && user ? (
                            <>
                                <NotificationBell isAdminSurface={false} />
                                <div ref={cuentaRef} className="guest-account-dropdown-wrap">
                                    <button
                                        type="button"
                                        className={`guest-user-chip ${cuentaAbierta ? 'is-open' : ''} ${activeTab === 'mi-perfil' ? 'is-profile-active' : ''}`}
                                        onClick={() => setCuentaAbierta((prev) => !prev)}
                                        aria-expanded={cuentaAbierta}
                                        aria-haspopup="menu"
                                    >
                                        <div className="guest-user-avatar">
                                            {obtenerIniciales(nombreMostrar)}
                                        </div>
                                        <div className="guest-user-meta">
                                            <div className="guest-user-name">{nombreMostrar}</div>
                                        </div>
                                        <ChevronDown size={14} className="guest-user-chevron" />
                                    </button>

                                    {cuentaAbierta && (
                                        <div className="guest-account-menu" role="menu" aria-label="Menú de huésped">
                                            <div className="guest-account-menu-header">
                                                <div className="guest-account-menu-name">{nombreMostrar}</div>
                                                <div className="guest-account-menu-email">{user.email}</div>
                                                <span className="guest-account-menu-status">
                                                    <span className="guest-account-status-dot" aria-hidden="true" />
                                                    Huésped verificado
                                                </span>
                                            </div>
                                            <div className="guest-account-menu-divider" />
                                            <button
                                                type="button"
                                                role="menuitem"
                                                className="guest-account-menu-item"
                                                onClick={() => handleTabClick(huespedNavItems[1])}
                                            >
                                                <CalendarCheck size={14} />
                                                <span>Mis Reservaciones</span>
                                            </button>
                                            <button
                                                type="button"
                                                role="menuitem"
                                                className="guest-account-menu-item"
                                                onClick={() => handleTabClick(huespedNavItems[3])}
                                            >
                                                <User size={14} />
                                                <span>Mi Perfil y Contraseña</span>
                                            </button>
                                            <div className="guest-account-menu-divider" />
                                            <button
                                                type="button"
                                                role="menuitem"
                                                className="guest-account-menu-item is-logout"
                                                onClick={() => {
                                                    setCuentaAbierta(false);
                                                    logout();
                                                }}
                                            >
                                                <LogOut size={14} />
                                                <span>Cerrar sesión</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </>
                        ) : (
                            <div className="guest-visitor-auth-btns">
                                <button
                                    type="button"
                                    className="btn btn-secondary guest-auth-btn-login"
                                    onClick={() => navigate('/login')}
                                >
                                    <LogIn size={14} />
                                    <span>Iniciar Sesión</span>
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-primary guest-auth-btn-reg"
                                    onClick={() => navigate('/registro')}
                                >
                                    <UserPlus size={14} />
                                    <span>Crear Cuenta</span>
                                </button>
                            </div>
                        )}

                        {/* Botón unificado en móvil: [≡ JM] cuando hay sesión, o solo [≡] si es visitante */}
                        <button
                            type="button"
                            className={`guest-hamburger-btn ${isAuthenticated && user ? 'has-user-pill' : ''} ${menuAbierto ? 'is-open' : ''}`}
                            onClick={() => setMenuAbierto((prev) => !prev)}
                            aria-expanded={menuAbierto}
                            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú y cuenta'}
                        >
                            <span className="hamburger-box" aria-hidden="true">
                                <span className="hamburger-line" />
                                <span className="hamburger-line" />
                                <span className="hamburger-line" />
                            </span>
                            {isAuthenticated && user && (
                                <span className="guest-mobile-pill-avatar" aria-hidden="true">
                                    {obtenerIniciales(nombreMostrar)}
                                </span>
                            )}
                        </button>
                    </div>
                </div>

                {/* Panel Desplegable Móvil — Estilo Editorial Boutique Minimalista */}
                <nav
                    className={`guest-nav-drawer ${menuAbierto ? 'is-open' : ''}`}
                    aria-label="Navegación general"
                >
                    <div className="guest-nav-drawer-inner">
                        {/* Cabecera de cuenta en arena cálida (alineada con el menú de escritorio) */}
                        {isAuthenticated && user && (
                            <div className="guest-mobile-user-header">
                                <div className="guest-mobile-user-avatar" aria-hidden="true">
                                    {obtenerIniciales(nombreMostrar)}
                                </div>
                                <div className="guest-mobile-user-info">
                                    <div className="guest-mobile-user-name">{nombreMostrar}</div>
                                    <div className="guest-mobile-user-email">{user.email}</div>
                                    <span className="guest-account-menu-status">
                                        <span className="guest-account-status-dot" aria-hidden="true" />
                                        Huésped verificado
                                    </span>
                                </div>
                            </div>
                        )}

                        {/* Lista limpia de navegación en 1 línea por opción */}
                        <div className="guest-mobile-menu-list">
                            {huespedNavItems
                                .filter(item => isAuthenticated || item.publico)
                                .map((item) => {
                                    const Icon = item.icon;
                                    const isActive = activeTab === item.id;
                                    return (
                                        <button
                                            key={item.id}
                                            type="button"
                                            className={`guest-mobile-nav-item ${isActive ? 'active' : ''}`}
                                            onClick={() => handleTabClick(item)}
                                        >
                                            <Icon size={17} className="guest-mobile-nav-svg" />
                                            <span className="guest-mobile-nav-title">{item.label}</span>
                                            {isActive && (
                                                <span className="guest-mobile-nav-active-dot" aria-hidden="true" />
                                            )}
                                        </button>
                                    );
                                })}
                        </div>

                        {isAuthenticated && user ? (
                            <div className="guest-mobile-drawer-footer">
                                <button
                                    type="button"
                                    className="guest-mobile-logout-row"
                                    onClick={() => {
                                        setMenuAbierto(false);
                                        logout();
                                    }}
                                >
                                    <LogOut size={16} />
                                    <span>Cerrar sesión</span>
                                </button>
                            </div>
                        ) : (
                            <div className="guest-mobile-drawer-auth-prompt">
                                <span className="guest-mobile-auth-text">
                                    Acceso Huéspedes
                                </span>
                                <div className="guest-mobile-auth-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        onClick={() => { setMenuAbierto(false); navigate('/login'); }}
                                    >
                                        <LogIn size={14} /> Iniciar Sesión
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        onClick={() => { setMenuAbierto(false); navigate('/registro'); }}
                                    >
                                        <UserPlus size={14} /> Crear Cuenta
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </nav>
            </header>

            <main className="main-content guest-main-content" style={{ flex: 1 }}>
                {children}
            </main>

            {isAuthenticated && <ChatWidget />}

            <footer className="app-footer guest-footer">
                <div className="guest-footer-inner">
                    <span style={{ color: 'var(--brand-ocean)', fontWeight: 600 }}>
                        Hotel Paraíso &bull; Colección de Hospitalidad Mexicana
                    </span>
                    <span style={{ color: 'var(--text-muted)' }}>
                        &copy; {new Date().getFullYear()} Hotel Paraíso
                    </span>
                </div>
            </footer>
        </div>
    );
}
