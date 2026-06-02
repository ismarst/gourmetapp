import { createContext, useEffect, useState, useCallback, useRef } from 'react'
import type { ReactNode } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { clienteSupabase } from '@/lib/supabase/cliente'

// Tipo derivado de la tabla usuarios_administrativos
export interface UsuarioAdmin {
  id: string
  inquilino_id: string
  nombre: string
  apellido: string
  rol: 'admin' | 'cajero' | 'cocina'
  activo: boolean
}

interface EstadoAutenticacion {
  sesion: Session | null
  usuario: User | null
  perfilAdmin: UsuarioAdmin | null
  cargando: boolean
  iniciarSesion: (email: string, password: string) => Promise<{ error: string | null }>
  cerrarSesion: () => Promise<void>
}

export const AutenticacionContexto = createContext<EstadoAutenticacion | undefined>(undefined)

// Helper: obtener perfil administrativo desde la tabla local
async function obtenerPerfilAdmin(usuarioId: string): Promise<UsuarioAdmin | null> {
  const { data, error } = await clienteSupabase
    .from('usuarios_administrativos')
    .select('id, inquilino_id, nombre, apellido, rol, activo')
    .eq('id', usuarioId)
    .single()

  if (error || !data) {
    console.error('Error al obtener perfil administrativo:', error?.message)
    return null
  }

  return data as UsuarioAdmin
}

interface Props {
  children: ReactNode
}

export function ProveedorAutenticacion({ children }: Props) {
  const [sesion, setSesion] = useState<Session | null>(null)
  const [usuario, setUsuario] = useState<User | null>(null)
  const [perfilAdmin, setPerfilAdmin] = useState<UsuarioAdmin | null>(null)
  const [cargando, setCargando] = useState(true)

  // Ref para bloquear onAuthStateChange hasta que getSession termine
  const inicializado = useRef(false)

  useEffect(() => {
    let mounted = true
    inicializado.current = false // Reset para StrictMode en desarrollo

    // 1. Obtener sesión inicial — ÚNICO controlador de cargando
    clienteSupabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!mounted) return

      setSesion(session)
      setUsuario(session?.user ?? null)

      if (session?.user) {
        const perfil = await obtenerPerfilAdmin(session.user.id)
        if (mounted) setPerfilAdmin(perfil)
      }

      if (mounted) {
        setCargando(false)
        inicializado.current = true
      }
    })

    // 2. Listener solo para cambios POST-inicialización
    // Ignora INITIAL_SESSION para evitar re-ejecuciones
    const { data: { subscription } } = clienteSupabase.auth.onAuthStateChange(
      async (_evento, sessionActual) => {
        if (!inicializado.current) return // Bloquear hasta que getSession termine

        setSesion(sessionActual)
        setUsuario(sessionActual?.user ?? null)

        if (sessionActual?.user) {
          const perfil = await obtenerPerfilAdmin(sessionActual.user.id)
          setPerfilAdmin(perfil)
        } else {
          setPerfilAdmin(null)
        }
      }
    )

    // 3. Cleanup
    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, []) // Sin dependencias → solo se ejecuta una vez

  // Iniciar sesión con email/password
  const iniciarSesion = useCallback(async (email: string, password: string) => {
    const { error } = await clienteSupabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return { error: error.message }
    }

    return { error: null }
  }, [])

  // Cerrar sesión
  const cerrarSesion = useCallback(async () => {
    await clienteSupabase.auth.signOut()
    setPerfilAdmin(null)
  }, [])

  return (
    <AutenticacionContexto.Provider
      value={{ sesion, usuario, perfilAdmin, cargando, iniciarSesion, cerrarSesion }}
    >
      {children}
    </AutenticacionContexto.Provider>
  )
}