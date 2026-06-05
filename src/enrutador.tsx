import { createBrowserRouter } from 'react-router-dom'
import { Login } from '@/pages/Login'
import { Reportes } from '@/pages/Reportes'
import { LayoutAdmin } from '@/layouts/LayoutAdmin'
import { RutaProtegida } from '@/components/proteccion/RutaProtegida'

export const enrutador = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <RutaProtegida>
        <LayoutAdmin />
      </RutaProtegida>
    ),
    children: [
      {
        index: true,
        element: <Reportes />,
      },
      {
        path: 'panel',
        element: <Reportes />,
      },
    ],
  },
])
