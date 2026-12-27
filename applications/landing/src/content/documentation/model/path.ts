export function makePagePath(slug: string): string {
  return slug ? `/documentation/${slug}` : "/documentation";
}
