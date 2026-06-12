import { Link } from 'react-router-dom'
import { loginPathWithRedirect } from '../lib/auth'
import { AccountLayout } from '../components/layout/AccountLayout'
import { ProfileDetailsCard } from '../components/profile/ProfileDetailsCard'
import { useApp } from '../context/AppContext'

export function ProfilePage() {
  const { user, isAuthenticated, updateProfile } = useApp()

  if (!isAuthenticated || !user) {
    return (
      <AccountLayout>
        <div className="py-16 text-center">
          <p className="text-lg font-semibold">Sign in to view your profile</p>
          <Link to={loginPathWithRedirect('/profile')} className="btn-primary mt-6 inline-block">
            Log in
          </Link>
        </div>
      </AccountLayout>
    )
  }

  return (
    <AccountLayout contentWide>
      <div className="profile-page">
        <h1 className="profile-page__title">Profile</h1>
        <div className="profile-page__grid profile-page__grid--single">
          <ProfileDetailsCard user={user} onSave={updateProfile} />
        </div>
      </div>
    </AccountLayout>
  )
}
