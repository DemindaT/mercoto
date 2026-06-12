import type { UserProfile } from '../data/catalog'

export function getNameParts(user: UserProfile): { firstName: string; lastName: string } {
  if (user.firstName || user.lastName) {
    return {
      firstName: user.firstName ?? '',
      lastName: user.lastName ?? '',
    }
  }
  const parts = user.name.trim().split(/\s+/)
  return {
    firstName: parts[0] ?? '',
    lastName: parts.slice(1).join(' '),
  }
}

export function getProfileInitial(user: UserProfile): string {
  const { firstName, lastName } = getNameParts(user)
  const letter = (firstName[0] ?? lastName[0] ?? user.name[0] ?? '?').toUpperCase()
  return letter
}

export function displayProfileValue(value?: string | null): string {
  const trimmed = value?.trim()
  return trimmed ? trimmed : '—'
}
