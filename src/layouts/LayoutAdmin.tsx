import { Outlet } from 'react-router-dom'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { Boton } from '@/components/ui/Boton'
import './LayoutAdmin.css'

export function LayoutAdmin() {
  const { perfilAdmin, cerrarSesion } = useAutenticacion()

  const nombreCompleto = perfilAdmin
    ? `${perfilAdmin.nombre} ${perfilAdmin.apellido}`
    : 'Cargando...'

  const nombreInquilino = perfilAdmin?.inquilino_id
    ? 'La Parrilla Demo' // Se resolverá con query real en fases siguientes
    : 'Cargando...'

  const rol = perfilAdmin?.rol ?? ''

  const iniciales = perfilAdmin
    ? `${perfilAdmin.nombre[0]}${perfilAdmin.apellido[0]}`
    : '..'

  return (
    <div className="layout-admin">
      {/* ── Header ── */}
      <header className="layout-admin__header">
        <div className="layout-admin__header-izq">
          <div className="layout-admin__marca">
            <span className="layout-admin__marca-icono">🍽</span>
            <span className="layout-admin__marca-texto">GourmetApp</span>
          </div>
          <span className="layout-admin__inquilino-nombre">{nombreInquilino}</span>
        </div>

        <div className="layout-admin__header-der">
          <div className="layout-admin__usuario">
            <div className="layout-admin__avatar">{iniciales}</div>
            <div className="layout-admin__usuario-info">
              <span className="layout-admin__usuario-nombre">{nombreCompleto}</span>
              <span className="layout-admin__usuario-rol">{rol}</span>
            </div>
          </div>
          <Boton
            variante="fantasma"
            tamano="sm"
            onClick={cerrarSesion}
            title="Cerrar sesión"
          >
            Salir
          </Boton>
        </div>
      </header>

      {/* ── Contenido principal ── */}
      <main className="layout-admin__contenido">
        <Outlet />
      </main>
    </div>
  )
}