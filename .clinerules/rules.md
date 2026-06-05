# Reglas del Espacio de Trabajo: GourmetApp

## 1. Visión y Contexto del SaaS
GourmetApp es un SaaS multi-tenant y multi-dominio enfocado en el sector gastronómico. Centraliza la gestión operativa interna de los locales de comida (punto de venta, stock, mermas y facturación). El local puede realizar las órdenes desde su interfaz web POS interna, y el cliente o consumidor cuenta con un canal de venta directo mediante una interfaz web móvil (delivery, retiro/takeout o consumo en el local).

## 2. Reglas Estrictas de Desarrollo e Infraestructura
- **Stack Tecnológico:** Vite + TypeScript + React para el frontend. El despliegue final se realiza como archivos estáticos puros (HTML, CSS, JS) en un cPanel / Shared Hosting (Apache). Toda la lógica corre en el cliente.
- **Backend y Base de Datos:** Supabase (PostgreSQL, Autenticación y RLS). El aislamiento de datos se manejará mediante Row-Level Security (RLS) filtrando por el identificador del local (inquilino).
- **Estrategia de Entornos (Local vs Cloud):** Todo el desarrollo, base de datos, políticas de seguridad y pruebas funcionales se realizarán estrictamente en el **entorno local del desarrollador (localhost)**. No se tocarán servidores de producción hasta que el sistema esté completamente testeado.
- **Gestión de Base de Datos (Supabase CLI Local):** El agente debe gestionar la base de datos localmente utilizando el contenedor local (`supabase start`). Deberá crear y mantener el histórico de modificaciones estructurado en la carpeta `supabase/migrations/` y ejecutar la generación automática de tipos de TypeScript basados en la base de datos local para mantener el frontend 100% sincronizado. El despliegue a Supabase Cloud se planificará al final.
- **REGLA CRÍTICA POST-MAY-2026 (Permisos API):** Debido a las actualizaciones de políticas de Supabase, toda nueva tabla creada en el esquema público requerirá obligatoriamente sentencias explícitas de `GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE... TO anon, authenticated;` ANTES de configurar las políticas RLS. De lo contrario, la API PostgREST bloqueará el acceso desde el frontend.
- **Idioma del Código:** El nombre de las tablas, columnas, funciones de base de datos, tipos de TypeScript y variables principales deben estar estrictamente en ESPAÑOL.
- **Terminología Obligatoria:** Queda terminantemente prohibido usar las palabras "pedido" o "pedidos". En su lugar, se debe utilizar única y exclusivamente **"orden"** u **"ordenes"**.
- **Estándar de Fechas:** Las fechas presentadas de cara al usuario en cualquier interfaz visual deben seguir estrictamente el formato **DD-MM-YYYY**. La lógica interna y el almacenamiento en base de datos mantienen el estándar de PostgreSQL / ISO (`YYYY-MM-DD`).
- **Estilo de Interfaz:** Diseño limpio, moderno, premium y adaptable (mobile-first), utilizando variables CSS para el manejo dinámico de temas (colores y logo según el inquilino). Componentes modulares y reactividad nativa de React, evitando la manipulación manual del DOM.

## 3. Requerimientos de Entidades Operativas
El agente de IA deberá diseñar y proponer los scripts SQL de migración para Supabase que modelen y resuelvan las siguientes entidades en español, conectándolas de manera relacional según la fase de desarrollo activa:
- **Inquilinos (Locales):** Identificación de comercios, subdominios y dominios personalizados, white-label (incluyendo logotipo parametrizado) y activación de módulos opcionales para cada Inquilino.
- **Usuarios Administrativos:** Personal interno vinculado a un inquilino, con roles específicos (`admin`, `cajero`, `cocina`).
- **Clientes (Red Unificada):** Datos globales de consumidores, independientes de un local específico, para permitir la persistencia global del ecosistema.
- **Productos / Menú:** Catálogo de comida, precios, categorías, control de stock y soporte para variantes o modificadores dinámicos (salsas, agregados).
- **Sesiones de Caja (Turnos):** Control de apertura, transacciones y cierre de caja chica por turno operativo.
- **Ordenes e Ítems:** Transacciones multidestino (POS del local e interfaces web del cliente), canales de consumo, estados de preparación (visibles en tiempo real por el consumidor desde su perfil), subtotales, impuestos e histórico de precios.
- **Registro de Mermas:** Control de desperdicios asociados a un producto, con especificación de motivos cuantitativos y usuario administrativo responsable.

## 4. Detalles Operativos y Flujos Críticos
- **El Token Escalable:** Al finalizar una orden web por primera vez o antes de realizar su orden, el consumidor se registra con Nombre, Apellido, Dirección, Email y Teléfono (métodos únicos de recuperación). El sistema genera un `token_escalable` único que se guarda en el `localStorage` del dispositivo. Al ingresar a la web de cualquier otro local de la plataforma, el sistema detecta el token y precarga sus datos automáticamente de forma global.
- **Gestión de Mesas:** Soporta `web_mesa_directa` (el cliente está sentado en el local y especifica su mesa obligatoriamente) y `web_mesa_reserva` (el cliente ordena desde afuera para consumir al llegar; la mesa se asigna físicamente en la tablet del local al ingresar).
- **Alertas del Local (n8n + Telegram):** Al insertarse una nueva orden con estado pendiente, un *Database Webhook* de Supabase se dispara hacia una VPS externa con n8n. n8n procesa la información y envía una notificación push estructurada en texto plano a un Bot/Canal de Telegram del local. En paralelo, el panel operativo del local carga la nueva orden de forma automática mediante **Supabase Realtime** sin necesidad de hacer *Refresh (F5)*.
- **Facturación Electrónica (FE):** El módulo de FE enviará las órdenes aprobadas mediante peticiones HTTP (fetch) externas hacia un motor de facturación independiente conectado al SIFEN/DNIT. Los datos deben ser estrictamente validados por TypeScript antes del envío.

## 5. Criterios de Seguridad y Blindaje
- **Gestión de Credenciales:** Queda prohibido almacenar llaves privadas (`service_role_key` o credenciales de la API de FE) en el frontend. Las credenciales públicas esenciales (`anon_key` y URL de Supabase) se manejan mediante variables de entorno en desarrollo (`.env.local`) y se excluyen de Git.
- **Políticas RLS:** Todas las tablas operativas de los comercios deben estar estrictamente blindadas mediante RLS filtrando por el identificador del inquilino. La tabla global de clientes debe permitir consultas desde la web pública únicamente si el navegador demuestra conocer el identificador único (`token_escalable`) guardado en su sesión local.
- **Firma de Webhooks:** El canal de comunicación entre Supabase local y la VPS que corre n8n debe estar autenticado mediante una firma digital o clave secreta en las cabeceras.
- **Configuración de Servidor (cPanel):** El agente debe generar un archivo `.htaccess` para Apache que fuerce HTTPS, bloquee el acceso web directo a archivos sensibles (`.env`, `.sql`, `.md`, `.json`), y configure las reglas de reescritura de rutas (`mod_rewrite`) para redirigir de forma segura cualquier URL interna de la SPA hacia el `index.html`.
- **Registro de Cambios Fuertes (`CHANGELOG.md`):** El agente debe actualizar el archivo `CHANGELOG.md` en la raíz del proyecto únicamente cuando se realice cambios estructurales severos (creación/modificación de tablas SQL, nuevas rutas core o lógica de Contextos globales) y solo si el usuario solicita el registro de los cambios pero al finalizar con éxito un cambio "fuerte" el agente debe recordarle al usuario para registrar o no el cambio. Los cambios estéticos menores de UI no se registran aquí.
- **Sincronización con Git:** El agente tiene prohibido realizar commits automáticos, pero al finalizar con éxito una fase o hito, debe recordarle al usuario en texto plano que realice el `git commit` y `git push` correspondiente para mantener el repositorio de GitHub al día, si el usuario acepta y autoriza el agente realizará el commit/push de forma autónoma.

## 6. Plan de Ejecución Modular (Fases de Desarrollo)
El agente operará de manera incremental. En cada fase, el rol de **Plan** propondrá la arquitectura de código y el script SQL de migración correspondiente. El usuario testeará localmente, solicitará iteraciones si es necesario y confirmará explícitamente el éxito de la fase antes de que el agente pueda proponer o escribir código de la siguiente.

- **Fase 1 (Entorno Local):** Módulo de Infraestructura Base e Interfaz de Autenticación (Login Gastronómico para usuarios administrativos con roles).
- **Fase 2 (Entorno Local):** Módulo de Gestión de Menú (Estructura de Ingredientes/Insumos -> Productos -> Categorías y Variantes) y Control de Stock/Mermas bajo multi-tenancy.
- **Fase 3 (Entorno Local):** Interfaz del Consumidor Web (Detección de dominio/inquilino, Carrito de compras, Lógica de Mesas y el Flujo del Token Escalable).
- **Fase 4 (Entorno Local):** Automatización de Alertas (Configuración del Webhook de Supabase local a n8n y formato de mensajes para Telegram).
- **Fase 5 (Entorno Local):** Panel de Gestión del Local (POS táctil para cajeros, Apertura/Cierre de Caja, suscripción Realtime local para órdenes entrantes y formato de comanda para cocina).
- **Fase 6 (Entorno Local):** Módulo de Integración con la API externa de Facturación Electrónica (Validación de esquemas e integración con SIFEN/DNIT).
- **Fase 7 (Paso a Producción):** Compilación final del frontend (`npm run build`), despliegue de archivos estáticos en cPanel con su `.htaccess`, y ejecución de las migraciones acumuladas hacia Supabase Cloud mediante la CLI.
