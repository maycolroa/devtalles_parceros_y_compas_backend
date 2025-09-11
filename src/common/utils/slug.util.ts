/**
 * Genera un slug válido a partir de un texto
 * @param text - El texto a convertir en slug
 * @returns string - El slug generado
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase() // Convertir a minúsculas
    .trim() // Eliminar espacios en blanco al inicio y final
    .normalize('NFD') // Normalizar caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '') // Eliminar acentos
    .replace(/[^a-z0-9\s-]/g, '') // Eliminar caracteres especiales excepto espacios y guiones
    .replace(/\s+/g, '-') // Reemplazar espacios con guiones
    .replace(/-+/g, '-') // Reemplazar múltiples guiones con uno solo
    .replace(/^-+|-+$/g, ''); // Eliminar guiones al inicio y final
}

/**
 * Genera un slug único añadiendo un sufijo numérico si es necesario
 * @param baseSlug - El slug base
 * @param checkExistence - Función async que verifica si el slug existe
 * @returns Promise<string> - El slug único generado
 */
export async function generateUniqueSlug(
  baseSlug: string,
  checkExistence: (slug: string) => Promise<boolean>,
): Promise<string> {
  let slug = baseSlug;
  let counter = 1;

  // Verificar si el slug base ya existe
  while (await checkExistence(slug)) {
    slug = `${baseSlug}-${counter}`;
    counter++;
  }

  return slug;
}
