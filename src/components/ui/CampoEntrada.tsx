import type { InputHTMLAttributes } from 'react'
import './CampoEntrada.css'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  etiqueta: string
  error?: string
}

export function CampoEntrada({ etiqueta, error, id, className = '', ...rest }: Props) {
  const campoId = id || etiqueta.toLowerCase().replace(/\s+/g, '-')

  return (
    <div className={`campo ${error ? 'campo--error' : ''} ${className}`}>
      <label className="campo__etiqueta" htmlFor={campoId}>
        {etiqueta}
      </label>
      <input
        className="campo__input"
        id={campoId}
        {...rest}
      />
      {error && <span className="campo__error">{error}</span>}
    </div>
  )
}