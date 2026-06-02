import { RouterProvider } from 'react-router-dom'
import { ProveedorAutenticacion } from '@/contexts/AutenticacionContexto'
import { useAutenticacion } from '@/hooks/useAutenticacion'
import { PantallaCarga } from '@/components/ui/PantallaCarga'
import { enrutador } from '@/enrutador'

function AppContenido() {
  const { cargando } = useAutenticacion()

  if (cargando) {
    return <PantallaCarga />
  }

  return <RouterProvider router={enrutador} />
}

function App() {
  return (
    <ProveedorAutenticacion>
      <AppContenido />
    </ProveedorAutenticacion>
  )
}

export default App
