-- =====================================================
-- FIX: Corregir recursión infinita en políticas RLS
-- Problema: Las políticas consultan usuarios_administrativos
-- desde dentro de políticas de la misma tabla → recursión.
-- Solución: Función SECURITY DEFINER que bypassea RLS.
-- =====================================================

-- ─────────────────────────────────────────────
-- 1. ELIMINAR políticas conflictivas
-- ─────────────────────────────────────────────
DROP POLICY IF EXISTS "inquilinos_select_propio" ON public.inquilinos;
DROP POLICY IF EXISTS "usuarios_admin_select_mismo_inquilino" ON public.usuarios_administrativos;
DROP POLICY IF EXISTS "usuarios_admin_update_propio" ON public.usuarios_administrativos;
DROP POLICY IF EXISTS "usuarios_admin_insert_por_admin" ON public.usuarios_administrativos;
DROP POLICY IF EXISTS "usuarios_admin_delete_por_admin" ON public.usuarios_administrativos;

-- ─────────────────────────────────────────────
-- 2. CREAR función segura (SECURITY DEFINER)
--    Ejecuta con permisos de superuser → no dispara RLS
-- ─────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.fn_obtener_inquilino_id()
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
DECLARE
    v_inquilino_id UUID;
BEGIN
    SELECT inquilino_id INTO v_inquilino_id
    FROM public.usuarios_administrativos
    WHERE id = auth.uid()
    LIMIT 1;

    RETURN v_inquilino_id;
END;
$$;

COMMENT ON FUNCTION public.fn_obtener_inquilino_id() IS
    'Retorna el inquilino_id del usuario autenticado actual. '
    'Usa SECURITY DEFINER para evitar recursión en políticas RLS.';

-- ─────────────────────────────────────────────
-- 3. RECREAR políticas usando la función segura
-- ─────────────────────────────────────────────

-- ▸ INQUILINOS: usuario autenticado solo ve SU propio inquilino
CREATE POLICY "inquilinos_select_propio"
    ON public.inquilinos
    FOR SELECT
    TO authenticated
    USING (id = public.fn_obtener_inquilino_id());

-- ▸ USUARIOS ADMIN: solo ve su propio perfil (lectura)
CREATE POLICY "usuarios_admin_select_propio"
    ON public.usuarios_administrativos
    FOR SELECT
    TO authenticated
    USING (id = auth.uid());

-- ▸ USUARIOS ADMIN: solo puede editar SU propio perfil
CREATE POLICY "usuarios_admin_update_propio"
    ON public.usuarios_administrativos
    FOR UPDATE
    TO authenticated
    USING (id = auth.uid())
    WITH CHECK (id = auth.uid());

-- ▸ USUARIOS ADMIN: solo un admin puede insertar nuevos usuarios en su inquilino
CREATE POLICY "usuarios_admin_insert_por_admin"
    ON public.usuarios_administrativos
    FOR INSERT
    TO authenticated
    WITH CHECK (
        inquilino_id = public.fn_obtener_inquilino_id()
        AND EXISTS (
            SELECT 1
            FROM public.usuarios_administrativos ua
            WHERE ua.id = auth.uid()
              AND ua.rol = 'admin'
        )
    );

-- ▸ USUARIOS ADMIN: solo un admin puede eliminar usuarios de su inquilino
CREATE POLICY "usuarios_admin_delete_por_admin"
    ON public.usuarios_administrativos
    FOR DELETE
    TO authenticated
    USING (
        id <> auth.uid()
        AND inquilino_id = public.fn_obtener_inquilino_id()
        AND EXISTS (
            SELECT 1
            FROM public.usuarios_administrativos ua
            WHERE ua.id = auth.uid()
              AND ua.rol = 'admin'
        )
    );