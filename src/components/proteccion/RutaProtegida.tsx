import { Navigate } from 'react-router-dom'
import type { ReactNode } from 'react'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { PantallaCarga } from '@/components/ui/PantallaCarga'

interface Props {
  children: ReactNode
}

export function RutaProtegida({ children }: Props) {
  const { sesion, cargando } = useAutenticacion()

  if (cargando) {
    return <PantallaCarga texto="Verificando sesión..." />
  }

  if (!sesion) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}