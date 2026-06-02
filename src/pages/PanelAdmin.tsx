import { useAutenticacion } from '@/hooks/useAutenticacion'
import './PanelAdmin.css'

export function PanelAdmin() {
  const { perfilAdmin } = useAutenticacion()

  const nombreCompleto = perfilAdmin
    ? `${perfilAdmin.nombre} ${perfilAdmin.apellido}`
    : 'Usuario'

  const rol = perfilAdmin?.rol ?? 'Sin rol'

  const saludo = () => {
    const hora = new Date().getHours()
    if (hora < 12) return 'Buenos días'
    if (hora < 18) return 'Buenas tardes'
    return 'Buenas noches'
  }

  return (
    <div className="panel pagina-enter">
      <div className="panel__bienvenida">
        <h1>{saludo()}, {perfilAdmin?.nombre}</h1>
        <p>Este es el panel de administración de tu local.</p>
      </div>

      <div className="panel__grid">
        <div className="panel__tarjeta">
          <div className="panel__tarjeta-icono">📋</div>
          <div className="panel__tarjeta-contenido">
            <h3>Órdenes</h3>
            <p>Gestión de órdenes del local</p>
          </div>
          <span className="panel__tarjeta-badge">Próximamente</span>
        </div>

        <div className="panel__tarjeta">
          <div className="panel__tarjeta-icono">🍔</div>
          <div className="panel__tarjeta-contenido">
            <h3>Menú</h3>
            <p>Administración de productos</p>
          </div>
          <span className="panel__tarjeta-badge">Próximamente</span>
        </div>

        <div className="panel__tarjeta">
          <div className="panel__tarjeta-icono">📊</div>
          <div className="panel__tarjeta-contenido">
            <h3>Stock</h3>
            <p>Control de inventario y mermas</p>
          </div>
          <span className="panel__tarjeta-badge">Próximamente</span>
        </div>

        <div className="panel__tarjeta">
          <div className="panel__tarjeta-icono">💰</div>
          <div className="panel__tarjeta-contenido">
            <h3>Caja</h3>
            <p>Sesiones de caja y facturación</p>
          </div>
          <span className="panel__tarjeta-badge">Próximamente</span>
        </div>
      </div>

      <div className="panel__info-sesion">
        <div className="panel__info-item">
          <span className="panel__info-label">Nombre:</span>
          <span className="panel__info-valor">{nombreCompleto}</span>
        </div>
        <div className="panel__info-item">
          <span className="panel__info-label">Rol:</span>
          <span className="panel__info-rol">{rol}</span>
        </div>
      </div>
    </div>
  )
}