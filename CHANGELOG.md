# 🗒️ Changelog - GourmetApp

Este archivo registra únicamente los cambios estructurales, arquitectónicos y de base de datos del proyecto.

## [0.1.0] - 02-06-2026
### 🏗️ Añadido (Fase 1)
- Estructura base del proyecto limpia inicializada con Vite + React + TypeScript.
- Configuración inicial del backend local con Supabase CLI y contenedores Docker activos.
- Dependencias core instaladas: `@supabase/supabase-js` y `react-router-dom`.
- Nuevas reglas de espacio de trabajo `.clinerules` optimizadas para desarrollo secuencial.

---

## [0.2.0] - 02-06-2026
### 🏗️ Añadido (Fase 1 — Infraestructura Base e Interfaz de Autenticación)

#### Base de Datos (Supabase Local)
- **Migración `20260602000000`:** Creación de tabla `inquilinos` (tenants) y `usuarios_administrativos` con FK a `auth.users`, constraint de roles (`admin`, `cajero`, `cocina`), índices de performance, función `fn_actualizar_timestamp()` con triggers, GRANTs explícitos a `anon`/`authenticated` (post-mayo 2026) y políticas RLS iniciales.
- **Migración `20260602000001`:** Corrección de recursión infinita en políticas RLS. Se creó función `fn_obtener_inquilino_id()` con `SECURITY DEFINER` para bypassear RLS en subqueries. Reescritura de todas las políticas de `inquilinos` y `usuarios_administrativos`.
- **Seed `supabase/seed.sql`:** Datos de prueba con inquilino "La Parrilla Demo" y usuario admin (`admin@laparrillademo.com`). Incluye inserción en `auth.users`, `auth.identities` (requerido por `signInWithPassword`) y `usuarios_administrativos`.
- **Tipos TypeScript** generados automáticamente en `src/types/baseDatos.ts` desde la base de datos local.

#### Configuración de Entorno
- Alias de path `@/` → `./src/` configurado en `vite.config.ts` y `tsconfig.app.json`.
- Archivo `.env.local` con variables `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` (excluido de Git).

#### Estructura de Frontend (`src/`)
- `lib/supabase/cliente.ts` — Singleton del cliente Supabase tipado.
- `types/baseDatos.ts` — Tipos generados por Supabase CLI.
- `styles/variables.css` — Sistema de diseño CSS (60+ variables de tema, white-label para inquilinos).
- `styles/global.css` — Reset CSS + tipografía Inter + utilidades base.
- `contexts/AutenticacionContexto.tsx` — Provider global de autenticación con `getSession()` como fuente de verdad y ref de inicialización para evitar race conditions con `onAuthStateChange`.
- `hooks/useAutenticacion.ts` — Hook de conveniencia para consumir el contexto de auth.
- `components/ui/Boton.tsx` — Componente atómico (4 variantes, 3 tamaños, spinner).
- `components/ui/CampoEntrada.tsx` — Input con label y error visual.
- `components/ui/PantallaCarga.tsx` — Spinner full-screen.
- `components/proteccion/RutaProtegida.tsx` — Guard de rutas con redirect a `/login`.
- `pages/Login.tsx` — Formulario de login gastronómico (mobile-first, premium).
- `pages/PanelAdmin.tsx` — Dashboard con saludo, grid de módulos y info de sesión.
- `layouts/LayoutAdmin.tsx` — Shell con header (marca, inquilino, avatar, rol, cerrar sesión) y `<Outlet />`.
- `enrutador.tsx` — React Router v7: `/login` (público) + `/` y `/panel` (protegidos).
- `App.tsx` — Composición con `ProveedorAutenticacion` + `AppContenido` (retrasa `RouterProvider` hasta resolver auth).
- `main.tsx` — Punto de entrada con imports de estilos globales.

#### Correcciones de Ciclo de Vida (Debug)
- **RLS recursión infinita:** Las políticas originales consultaban `usuarios_administrativos` desde dentro de sus propias políticas, causando recursión. Solución: función `SECURITY DEFINER` que bypassea RLS.
- **Auth race condition:** `onAuthStateChange` disparaba `INITIAL_SESSION` concurrentemente con `getSession()`, impidiendo que `cargando` llegara a `false`. Solución: ref `inicializado` que bloquea el listener hasta que `getSession()` termine, y `useEffect` sin dependencias.
- **setState durante render:** `Login.tsx` usaba `navigate()` imperativo durante la fase de render. Solución: componente `<Navigate>` declarativo de React Router.
- **RouterProvider prematuro:** El router se montaba antes de resolver la sesión. Solución: componente `AppContenido` que muestra `PantallaCarga` hasta que `cargando = false`.
