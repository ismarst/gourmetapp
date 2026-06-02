import { useContext } from 'react'
import { AutenticacionContexto } from '@/contexts/AutenticacionContexto'

/**
 * Hook de conveniencia para acceder al contexto de autenticación.
 * Debe usarse dentro de un ProveedorAutenticacion.
 */
export function useAutenticacion() {
  const contexto = useContext(AutenticacionContexto)

  if (contexto === undefined) {
    throw new Error(
      'useAutenticacion debe usarse dentro de un ProveedorAutenticacion. ' +
      'Envolvé tu componente con <ProveedorAutenticacion>.'
    )
  }

  return contexto
}