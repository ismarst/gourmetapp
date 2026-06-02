import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './Boton.css'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: 'primario' | 'secundario' | 'peligro' | 'fantasma'
  tamano?: 'sm' | 'md' | 'lg'
  cargando?: boolean
  icono?: ReactNode
  children: ReactNode
}

export function Boton({
  variante = 'primario',
  tamano = 'md',
  cargando = false,
  icono,
  children,
  disabled,
  className = '',
  ...rest
}: Props) {
  const clases = [
    'btn',
    `btn--${variante}`,
    `btn--${tamano}`,
    cargando ? 'btn--cargando' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <button
      className={clases}
      disabled={disabled || cargando}
      {...rest}
    >
      {cargando ? (
        <span className="btn__spinner" />
      ) : icono ? (
        <span className="btn__icono">{icono}</span>
      ) : null}
      <span className="btn__texto">{children}</span>
    </button>
  )
}