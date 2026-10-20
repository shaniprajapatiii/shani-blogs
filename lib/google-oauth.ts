export function getGoogleRedirectUri(request: Request): string {
  return new URL("/api/auth/google/callback", request.url).toString();
}
