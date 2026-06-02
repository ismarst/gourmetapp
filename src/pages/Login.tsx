import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { Boton } from '@/components/ui/Boton'
import { CampoEntrada } from '@/components/ui/CampoEntrada'
import './Login.css'

export function Login() {
  const navigate = useNavigate()
  const { iniciarSesion, sesion } = useAutenticacion()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [cargando, setcargando] = useState(false)

  // Si ya hay sesión activa, redirigir al panel (declarativo, no durante render)
  if (sesion) {
    return <Navigate to="/panel" replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email.trim() || !password.trim()) {
      setError('Completá todos los campos.')
      return
    }

    setcargando(true)
    const resultado = await iniciarSesion(email, password)
    setcargando(false)

    if (resultado.error) {
      setError('Credenciales incorrectas. Verificá tu email y contraseña.')
    } else {
      navigate('/panel', { replace: true })
    }
  }

  return (
    <div className="login">
      <div className="login__contenedor">
        <div className="login__header">
          <div className="login__logo">
            <span className="login__logo-icono">🍽</span>
          </div>
          <h1 className="login__titulo">GourmetApp</h1>
          <p className="login__subtitulo">Panel de administración</p>
        </div>

        <form className="login__formulario" onSubmit={handleSubmit}>
          {error && (
            <div className="login__alerta" role="alert">
              {error}
            </div>
          )}

          <CampoEntrada
            etiqueta="Email"
            type="email"
            placeholder="admin@tulocal.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

          <CampoEntrada
            etiqueta="Contraseña"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />

          <Boton
            type="submit"
            variante="primario"
            tamano="lg"
            cargando={cargando}
            className="btn--block"
          >
            Iniciar sesión
          </Boton>
        </form>

        <p className="login__footer">
          Acceso exclusivo para personal autorizado
        </p>
      </div>
    </div>
  )
}