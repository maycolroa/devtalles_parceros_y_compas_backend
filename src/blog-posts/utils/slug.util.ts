/**
 * Generates a URL-friendly slug from a text string
 * @param text - Text from which to generate the slug
 * @returns Slug in lowercase format with hyphens
 */
export function generateSlug(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      // Replace spaces with hyphens
      .replace(/\s+/g, '-')
      // Remove special characters and accents
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      // Keep only letters, numbers, and hyphens
      .replace(/[^a-z0-9-]/g, '')
      // Remove multiple hyphens
      .replace(/-+/g, '-')
      // Remove hyphens at the beginning and end
      .replace(/^-+|-+$/g, '')
  );
}
