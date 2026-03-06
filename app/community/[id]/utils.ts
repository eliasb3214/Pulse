export function getInitial(value: string | null | undefined) {
  return value?.trim().charAt(0).toUpperCase() || 'U'
}
