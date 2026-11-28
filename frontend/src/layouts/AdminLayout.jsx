import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
    Hotel, BedDouble, Building2, Tag, CalendarPlus, Zap,
    Users, LogOut, ChevronDown, TrendingUp, FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import ChatWidget from '../components/ChatWidget';
import NotificationBell from '../components/NotificationBell';
import './AdminLayout.css';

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
    const limpio = limpiarTextoCorrupto(nombre).trim();
    if (!limpio) return 'HP';
    const partes = limpio.split(/\s+/);
    if (partes.length >= 2) {
        return (partes[0][0] + partes[1][0]).toUpperCase();
    }
    return limpio.slice(0, 2).toUpperCase();
}

export default function AdminLayout({ children, activeTab, setActiveTab }) {
    const { user, isAuthenticated, logout, navigate, isGerente, isRecepcionista, isAdmin } = useAuth();
    const [menuAbierto, setMenuAbierto] = useState(false);
    const menuRef = useRef(null);

    // Cerrar el menú de perfil al hacer clic fuera o con Escape
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) {
                setMenuAbierto(false);
            }
        };
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setMenuAbierto(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, []);

    // Grupos de navegación por dominio según el rol autenticado
    const adminNavGroups = useMemo(() => {
        const rol = user?.rol;

        if (rol === 'RECEPCIONISTA') {
            return [
                [
                    { id: 'reservas', path: '/reservas', label: 'Reservaciones', icon: CalendarPlus },
                    { id: 'habitaciones', path: '/habitaciones', label: 'Habitaciones', icon: BedDouble },
                ],
            ];
        }

        if (rol === 'GERENTE') {
            return [
                [
                    { id: 'dashboard', path: '/dashboard', label: 'Finanzas', icon: TrendingUp },
                    { id: 'informes', path: '/informes', label: 'Informes', icon: FileText },
                ],
                [
                    { id: 'reservas', path: '/reservas', label: 'Reservaciones', icon: CalendarPlus },
                    { id: 'habitaciones', path: '/habitaciones', label: 'Habitaciones', icon: BedDouble },
                ],
                [
                    { id: 'hoteles', path: '/hoteles', label: 'Hoteles', icon: Building2 },
                    { id: 'tipos', path: '/tipos', label: 'Categorías', icon: Tag },
                    { id: 'consultas', path: '/consultas', label: 'Consultas Rápidas', icon: Zap },
                    { id: 'usuarios', path: '/usuarios', label: 'Usuarios', icon: Users },
                ],
            ];
        }

        // ADMINISTRADOR: Operación técnica e infraestructura (Sin Finanzas, Sin Informes, Sin Usuarios)
        return [
            [
                { id: 'reservas', path: '/reservas', label: 'Reservaciones', icon: CalendarPlus },
                { id: 'habitaciones', path: '/habitaciones', label: 'Habitaciones', icon: BedDouble },
            ],
            [
                { id: 'hoteles', path: '/hoteles', label: 'Hoteles', icon: Building2 },
                { id: 'tipos', path: '/tipos', label: 'Categorías', icon: Tag },
                { id: 'consultas', path: '/consultas', label: 'Consultas Rápidas', icon: Zap },
            ],
        ];
    }, [user?.rol]);

    const handleTabClick = (item) => {
        setMenuAbierto(false);
        if (setActiveTab) setActiveTab(item.id);
        navigate(item.path);
    };

    const nombreMostrar = limpiarTextoCorrupto(user?.nombre) || 'Personal';
    const iniciales = obtenerIniciales(user?.nombre);

    const etiquetaRol = (() => {
        if (user?.rol === 'GERENTE') return 'Gerencia General';
        if (user?.rol === 'RECEPCIONISTA') return 'Recepción';
        if (user?.rol === 'ADMINISTRADOR') return 'Administración TI';
        return user?.rol || 'Staff';
    })();

    return (
        <div className="app-layout admin-layout-container" data-surface="product">
            {/* Barra Superior: Cabecera Océano Ejecutiva + Subbarra Editorial Agrupada */}
            <header className="admin-navbar">
                <div className="admin-topbar">
                    <div className="admin-topbar-inner">
                        <div className="admin-brand-group">
                            <button
                                type="button"
                                className="admin-wordmark"
                                onClick={() => navigate(isGerente ? '/dashboard' : '/reservas')}
                                aria-label="Ir al inicio de Gestión Hotelera"
                            >
                                {/* Emblema unificado con el ícono de hotel en lugar del monograma HP */}
                                <span className="admin-monogram" aria-hidden="true">
                                    <Hotel size={17} />
                                </span>
                                <span className="admin-wordmark-brand">Hotel Paraíso</span>
                                <span className="admin-wordmark-sep" aria-hidden="true">/</span>
                                <span className="admin-wordmark-context">Gestión Hotelera</span>
                            </button>
                        </div>

                        {isAuthenticated && user && (
                            <div className="admin-topbar-actions">
                                <NotificationBell isAdminSurface={true} />
                                <div ref={menuRef} className="admin-account-wrapper">
                                    <button
                                        type="button"
                                        className={`admin-account-trigger ${menuAbierto ? 'is-open' : ''}`}
                                        onClick={() => setMenuAbierto((prev) => !prev)}
                                        aria-expanded={menuAbierto}
                                        aria-haspopup="menu"
                                    >
                                        <span className="admin-account-avatar" aria-hidden="true">
                                            {iniciales}
                                        </span>
                                        <span className="admin-account-name">{nombreMostrar}</span>
                                        <ChevronDown size={14} className="admin-account-chevron" aria-hidden="true" />
                                    </button>

                                    {menuAbierto && (
                                        <div className="admin-account-menu" role="menu" aria-label="Menú de cuenta">
                                            <div className="admin-account-data">
                                                <div className="admin-account-data-name">{nombreMostrar}</div>
                                                <div className="admin-account-data-email">{user.email}</div>
                                                <div className="admin-account-data-role">
                                                    {etiquetaRol}
                                                </div>
                                            </div>
                                            <div className="admin-account-divider" role="separator" />
                                            <button
                                                type="button"
                                                role="menuitem"
                                                className="admin-account-logout"
                                                onClick={() => {
                                                    setMenuAbierto(false);
                                                    logout();
                                                }}
                                            >
                                                <LogOut size={15} aria-hidden="true" />
                                                <span>Cerrar sesión</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <nav className="admin-subnav" aria-label="Navegación administrativa">
                    <div className="admin-subnav-inner">
                        {adminNavGroups.map((grupo, idx) => (
                            <React.Fragment key={idx}>
                                {idx > 0 && <span className="admin-nav-divider" aria-hidden="true" />}
                                <div className="admin-nav-group">
                                    {grupo.map((item) => {
                                        const Icon = item.icon;
                                        const isActive = activeTab === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                className={`admin-tab-btn ${isActive ? 'is-active' : ''}`}
                                                aria-current={isActive ? 'page' : undefined}
                                                onClick={() => handleTabClick(item)}
                                            >
                                                <Icon size={14} aria-hidden="true" />
                                                <span>{item.label}</span>
                                            </button>
                                        );
                                    })}
                                </div>
                            </React.Fragment>
                        ))}
                    </div>
                </nav>
            </header>

            {/* Contenido Operativo */}
            <main className="main-content admin-main-content">
                {children}
            </main>

            {/* Asistente Virtual para Administración */}
            {isAuthenticated && <ChatWidget />}

            {/* Footer Operativo */}
            <footer className="app-footer admin-footer">
                <div className="footer-content">
                    <span className="admin-footer-brand">Hotel Paraíso / Gestión Hotelera</span>
                    <span className="footer-muted">&copy; {new Date().getFullYear()} Sistema de Gestión Hotelera</span>
                </div>
            </footer>
        </div>
    );
}
