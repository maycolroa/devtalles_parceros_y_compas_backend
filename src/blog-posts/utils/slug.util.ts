/**
 * Genera un slug amigable para URLs a partir de un texto
 * @param text - Texto del cual generar el slug
 * @returns Slug en formato lowercase con guiones
 */
export function generateSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      // Reemplazar espacios con guiones
      .replace(/\s+/g, '-')
      // Remover caracteres especiales y acentos
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Mantener solo letras, números y guiones
      .replace(/[^a-z0-9-]/g, '')
      // Remover guiones múltiples
      .replace(/-+/g, '-')
      // Remover guiones al inicio y final
      .replace(/^-+|-+$/g, '')
  );
}
