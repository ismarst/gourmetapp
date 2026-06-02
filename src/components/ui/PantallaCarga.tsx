import './PantallaCarga.css'

interface Props {
  texto?: string
}

export function PantallaCarga({ texto = 'Cargando...' }: Props) {
  return (
    <div className="carga">
      <div className="carga__contenido">
        <div className="carga__spinner" />
        <p className="carga__texto">{texto}</p>
      </div>
    </div>
  )
}