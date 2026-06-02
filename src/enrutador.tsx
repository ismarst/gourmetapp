import { createBrowserRouter } from 'react-router-dom'
import { Login } from '@/pages/Login'
import { PanelAdmin } from '@/pages/PanelAdmin'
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
        element: <PanelAdmin />,
      },
      {
        path: 'panel',
        element: <PanelAdmin />,
      },
    ],
  },
])