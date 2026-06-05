import { useState, useCallback } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import {
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  Package,
  TrendingDown,
  DollarSign,
  LogOut,
  ChefHat,
  Menu,
  X,
  PanelRightOpen,
  PanelRightClose,
} from 'lucide-react'
import './LayoutAdmin.css'

const NAVEGACION = [
  { ruta: '/panel', etiqueta: 'Reportes', icono: LayoutDashboard },
  { ruta: '/ordenes', etiqueta: 'Órdenes', icono: ClipboardList, proximamente: true },
  { ruta: '/menu', etiqueta: 'Menú', icono: UtensilsCrossed, proximamente: true },
  { ruta: '/stock', etiqueta: 'Stock', icono: Package, proximamente: true },
  { ruta: '/mermas', etiqueta: 'Mermas', icono: TrendingDown, proximamente: true },
  { ruta: '/caja', etiqueta: 'Caja', icono: DollarSign, proximamente: true },
]

export function LayoutAdmin() {
  const { perfilAdmin, cerrarSesion } = useAutenticacion()
  const ubicacion = useLocation()
  const [sidepanelAbierto, setSidepanelAbierto] = useState(false)

  const cerrarSidepanel = useCallback(() => setSidepanelAbierto(false), [])
  const toggleSidepanel = useCallback(() => setSidepanelAbierto((v) => !v), [])

  const nombreCompleto = perfilAdmin
    ? `${perfilAdmin.nombre} ${perfilAdmin.apellido}`
    : 'Cargando...'

  const nombreInquilino = perfilAdmin?.inquilino_id
    ? 'La Parrilla Demo'
    : 'Cargando...'

  const rol = perfilAdmin?.rol ?? ''

  const iniciales = perfilAdmin
    ? `${perfilAdmin.nombre[0]}${perfilAdmin.apellido[0]}`
    : '..'

  const rutaActiva = ubicacion.pathname

  const renderNavItems = (cerrarAlNavegar: boolean) => (
    <nav className="layout-admin__nav">
      {NAVEGACION.map((item) => {
        const Icono = item.icono
        const activa = rutaActiva === item.ruta ||
          (item.ruta === '/panel' && rutaActiva === '/')
        return (
          <button
            key={item.ruta}
            className={`layout-admin__nav-item ${activa ? 'layout-admin__nav-item--activo' : ''} ${item.proximamente ? 'layout-admin__nav-item--deshabilitado' : ''}`}
            disabled={item.proximamente}
            title={item.proximamente ? `${item.etiqueta} — Próximamente` : item.etiqueta}
            onClick={cerrarAlNavegar ? cerrarSidepanel : undefined}
          >
            <Icono size={20} />
            <span className="layout-admin__nav-label">{item.etiqueta}</span>
            {item.proximamente && (
              <span className="layout-admin__nav-badge">Soon</span>
            )}
          </button>
        )
      })}
    </nav>
  )

  return (
    <div className="layout-admin">
      {/* ── Header superior ── */}
      <header className="layout-admin__header">
        <div className="layout-admin__header-izq">
          {/* Botón hamburguesa (solo mobile) */}
          <button
            className="layout-admin__hamburguesa"
            onClick={toggleSidepanel}
            aria-label="Abrir menú de navegación"
          >
            <Menu size={22} />
          </button>
          <span className="layout-admin__inquilino-nombre">{nombreInquilino}</span>
        </div>
        <div className="layout-admin__header-der">
          {/* Botón toggle sidepanel (solo tablet) */}
          <button
            className="layout-admin__toggle-sidepanel"
            onClick={toggleSidepanel}
            aria-label={sidepanelAbierto ? 'Colapsar panel' : 'Expandir panel'}
            title={sidepanelAbierto ? 'Colapsar panel' : 'Expandir panel'}
          >
            {sidepanelAbierto ? (
              <PanelRightClose size={20} />
            ) : (
              <PanelRightOpen size={20} />
            )}
          </button>
          <div className="layout-admin__usuario">
            <div className="layout-admin__avatar">{iniciales}</div>
            <div className="layout-admin__usuario-info">
              <span className="layout-admin__usuario-nombre">{nombreCompleto}</span>
              <span className="layout-admin__usuario-rol">{rol}</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Cuerpo: contenido + sidepanel ── */}
      <div className="layout-admin__cuerpo">
        {/* Contenido principal (izquierda) */}
        <main className="layout-admin__contenido">
          <Outlet />
        </main>

        {/* Sidepanel derecho — desktop */}
        <aside className={`layout-admin__sidepanel layout-admin__sidepanel--desktop ${sidepanelAbierto ? 'colapsado' : ''}`}>
          <div className="layout-admin__sidepanel-top">
            <div className="layout-admin__marca">
              <div className="layout-admin__marca-icono">
                <ChefHat size={24} />
              </div>
              <span className="layout-admin__marca-texto">GourmetApp</span>
            </div>
            {renderNavItems(false)}
          </div>
          <div className="layout-admin__sidepanel-footer">
            <button
              className="layout-admin__nav-item layout-admin__nav-item--salir"
              onClick={cerrarSesion}
              title="Cerrar sesión"
            >
              <LogOut size={20} />
              <span className="layout-admin__nav-label">Salir</span>
            </button>
          </div>
        </aside>

        {/* Overlay + Drawer para mobile/tablet */}
        <div
          className={`layout-admin__overlay ${sidepanelAbierto ? 'layout-admin__overlay--visible' : ''}`}
          onClick={cerrarSidepanel}
        />
        <aside className={`layout-admin__sidepanel layout-admin__sidepanel--drawer ${sidepanelAbierto ? 'layout-admin__sidepanel--abierto' : ''}`}>
          <div className="layout-admin__sidepanel-top">
            <div className="layout-admin__marca">
              <div className="layout-admin__marca-icono">
                <ChefHat size={24} />
              </div>
              <span className="layout-admin__marca-texto">GourmetApp</span>
              <button
                className="layout-admin__cerrar-drawer"
                onClick={cerrarSidepanel}
                aria-label="Cerrar menú"
              >
                <X size={20} />
              </button>
            </div>
            {renderNavItems(true)}
          </div>
          <div className="layout-admin__sidepanel-footer">
            <button
              className="layout-admin__nav-item layout-admin__nav-item--salir"
              onClick={cerrarSesion}
              title="Cerrar sesión"
            >
              <LogOut size={20} />
              <span className="layout-admin__nav-label">Salir</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}