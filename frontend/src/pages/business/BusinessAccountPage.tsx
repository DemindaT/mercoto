import { Mail, Pencil, Shield, User } from 'lucide-react'
import { ProfileDetailsCard } from '../../components/profile/ProfileDetailsCard'
import { useToast } from '../../components/ui/ToastProvider'
import { useApp } from '../../context/AppContext'
import { getNameParts, getProfileInitial } from '../../lib/profile'
import '../../business/business-profile.css'

export function BusinessAccountPage() {
  const { user, updateProfile } = useApp()
  const toast = useToast()

  if (!user) return null

  const { firstName, lastName } = getNameParts(user)
  const displayName =
    [firstName, lastName].filter(Boolean).join(' ') || user.name
  const initial = getProfileInitial(user)

  const handleSave = (patch: Parameters<typeof updateProfile>[0]) => {
    updateProfile(patch)
    toast.success('Profile updated', {
      message: 'Your personal details have been saved.',
    })
  }

  return (
    <div className="biz-profile-page biz-account-page">
      <div className="biz-profile-page__mesh" aria-hidden />

      <div className="biz-profile-page__inner">
        <header className="biz-profile-page__head">
          <div className="biz-profile-page__head-copy">
            <p className="biz-profile-page__eyebrow">Account</p>
            <h1 className="business-page-title">Your profile</h1>
          </div>
        </header>

        <div className="biz-account-page__panel biz-profile-card biz-profile-card--wide">
          <div className="biz-account-hero">
            <div className="biz-account-hero__avatar-wrap">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt=""
                  className="biz-account-hero__avatar-img"
                />
              ) : (
                <span className="biz-account-hero__avatar-fallback" aria-hidden>
                  {initial}
                </span>
              )}
              <button
                type="button"
                className="biz-account-hero__avatar-edit"
                aria-label="Change profile photo"
              >
                <Pencil size={14} strokeWidth={2} aria-hidden />
              </button>
            </div>

            <div className="biz-account-hero__copy">
              <h2 className="biz-account-hero__name">{displayName}</h2>
              <p className="biz-account-hero__email">
                <Mail size={14} strokeWidth={2} aria-hidden />
                {user.email}
              </p>
              <div className="biz-account-hero__badges">
                <span className="biz-account-hero__badge">
                  <User size={13} strokeWidth={2} aria-hidden />
                  Personal account
                </span>
                <span className="biz-account-hero__badge biz-account-hero__badge--muted">
                  <Shield size={13} strokeWidth={2} aria-hidden />
                  Secured login
                </span>
              </div>
            </div>
          </div>

          <div className="biz-account-page__divider" aria-hidden />

          <ProfileDetailsCard
            user={user}
            onSave={handleSave}
            variant="business"
            showIdentity={false}
          />
        </div>
      </div>
    </div>
  )
}
