import { useAutenticacion } from '@/hooks/useAutenticacion'
import {
  ClipboardList,
  DollarSign,
  Receipt,
  UtensilsCrossed,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  Clock,
} from 'lucide-react'
import './Reportes.css'

export function Reportes() {
  const { perfilAdmin } = useAutenticacion()

  const hora = new Date().getHours()
  const saludo =
    hora < 12 ? 'Buenos días' : hora < 18 ? 'Buenas tardes' : 'Buenas noches'

  const nombre = perfilAdmin?.nombre ?? 'Admin'

  return (
    <div className="reportes pagina-enter">
      {/* ── Encabezado ── */}
      <header className="reportes__encabezado">
        <div>
          <h1 className="reportes__titulo">Reportes</h1>
          <p className="reportes__subtitulo">
            {saludo}, {nombre}. Este es el resumen de tu local.
          </p>
        </div>
        <div className="reportes__periodo">
          <Clock size={16} />
          <span>Hoy — {new Date().toLocaleDateString('es-PY')}</span>
        </div>
      </header>

      {/* ── KPI Cards ── */}
      <section className="reportes__kpis">
        <div className="reportes__kpi">
          <div className="reportes__kpi-icono reportes__kpi-icono--ordenes">
            <ClipboardList size={22} />
          </div>
          <div className="reportes__kpi-contenido">
            <span className="reportes__kpi-valor">—</span>
            <span className="reportes__kpi-label">Órdenes Hoy</span>
          </div>
          <div className="reportes__kpi-tendencia reportes__kpi-tendencia--neutral">
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div className="reportes__kpi">
          <div className="reportes__kpi-icono reportes__kpi-icono--ingresos">
            <DollarSign size={22} />
          </div>
          <div className="reportes__kpi-contenido">
            <span className="reportes__kpi-valor">₲ —</span>
            <span className="reportes__kpi-label">Ingresos del Día</span>
          </div>
          <div className="reportes__kpi-tendencia reportes__kpi-tendencia--neutral">
            <ArrowUpRight size={14} />
          </div>
        </div>

        <div className="reportes__kpi">
          <div className="reportes__kpi-icono reportes__kpi-icono--ticket">
            <Receipt size={22} />
          </div>
          <div className="reportes__kpi-contenido">
            <span className="reportes__kpi-valor">₲ —</span>
            <span className="reportes__kpi-label">Ticket Promedio</span>
          </div>
          <div className="reportes__kpi-tendencia reportes__kpi-tendencia--neutral">
            <TrendingUp size={14} />
          </div>
        </div>

        <div className="reportes__kpi">
          <div className="reportes__kpi-icono reportes__kpi-icono--menu">
            <UtensilsCrossed size={22} />
          </div>
          <div className="reportes__kpi-contenido">
            <span className="reportes__kpi-valor">—</span>
            <span className="reportes__kpi-label">Ítems en Menú</span>
          </div>
          <div className="reportes__kpi-tendencia reportes__kpi-tendencia--neutral">
            <TrendingDown size={14} />
          </div>
        </div>
      </section>

      {/* ── Grid principal ── */}
      <section className="reportes__grid">
        {/* Gráfico principal placeholder */}
        <div className="reportes__grafico-principal">
          <div className="reportes__placeholder-encabezado">
            <h3>Volumen de Ventas</h3>
            <span className="reportes__placeholder-badge">Próximamente</span>
          </div>
          <div className="reportes__placeholder-grafico">
            <div className="reportes__placeholder-barras">
              <div className="reportes__placeholder-barra" style={{ height: '40%' }} />
              <div className="reportes__placeholder-barra" style={{ height: '65%' }} />
              <div className="reportes__placeholder-barra" style={{ height: '55%' }} />
              <div className="reportes__placeholder-barra" style={{ height: '80%' }} />
              <div className="reportes__placeholder-barra" style={{ height: '45%' }} />
              <div className="reportes__placeholder-barra" style={{ height: '70%' }} />
              <div className="reportes__placeholder-barra" style={{ height: '90%' }} />
            </div>
            <div className="reportes__placeholder-eje-x">
              <span>Lun</span>
              <span>Mar</span>
              <span>Mié</span>
              <span>Jue</span>
              <span>Vie</span>
              <span>Sáb</span>
              <span>Dom</span>
            </div>
          </div>
        </div>

        {/* Panel lateral */}
        <div className="reportes__panel-lateral">
          {/* Órdenes recientes */}
          <div className="reportes__widget">
            <div className="reportes__placeholder-encabezado">
              <h3>Órdenes Recientes</h3>
              <span className="reportes__placeholder-badge">Próximamente</span>
            </div>
            <div className="reportes__placeholder-lista">
              {[1, 2, 3].map((i) => (
                <div key={i} className="reportes__placeholder-item">
                  <div className="reportes__placeholder-linea reportes__placeholder-linea--corta" />
                  <div className="reportes__placeholder-linea reportes__placeholder-linea--media" />
                </div>
              ))}
            </div>
          </div>

          {/* Top productos */}
          <div className="reportes__widget">
            <div className="reportes__placeholder-encabezado">
              <h3>Top Productos</h3>
              <span className="reportes__placeholder-badge">Próximamente</span>
            </div>
            <div className="reportes__placeholder-lista">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="reportes__placeholder-item">
                  <div className="reportes__placeholder-linea reportes__placeholder-linea--media" />
                  <div className="reportes__placeholder-linea reportes__placeholder-linea--corta" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}