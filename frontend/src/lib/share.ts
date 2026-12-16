/** The link a student sends to a friend. `ref=friend` marks visits that came from a share. */
export function shareUrl(origin: string = window.location.origin): string {
  return `${origin}/?ref=friend`
}
