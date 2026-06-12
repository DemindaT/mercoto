import type { AuthUserDto } from '../api/client'
import type { UserProfile } from '../data/catalog'
import { PROFILE_AVATAR } from '../data/home'

export function mapAuthUserToProfile(user: AuthUserDto): UserProfile {
  const fullName = (user.fullName || user.email || 'User').trim()
  const parts = fullName.split(/\s+/)
  const firstName = parts[0] ?? ''
  const lastName = parts.slice(1).join(' ')

  return {
    id: user.id,
    name: fullName,
    firstName: firstName || undefined,
    lastName: lastName || undefined,
    email: user.email,
    avatarUrl: user.avatarUrl ?? PROFILE_AVATAR,
    authProvider: 'google',
  }
}
