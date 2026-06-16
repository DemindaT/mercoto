import { useCallback, useEffect, useMemo, useState } from 'react'
import { Mail, UserPlus, Users } from 'lucide-react'
import {
  api,
  type ApiTeamJoinRequest,
  type ApiTeamMember,
  type BusinessAccountDetail,
} from '../../api/client'
import { LoadingScreen } from '../../components/ui/LoadingScreen'
import { useToast } from '../../components/ui/ToastProvider'
import { useBusiness } from '../../context/BusinessContext'
import { canManageTeam, TEAM_ROLES, type TeamRole } from '../../data/business'
import '../../business/business-team.css'

type Tab = 'team' | 'requests'

function formatJoined(dateIso: string): string {
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(dateIso))
  } catch {
    return '—'
  }
}

export function BusinessMembersPage() {
  const toast = useToast()
  const { profile, refresh } = useBusiness()
  const [stores, setStores] = useState<BusinessAccountDetail[]>([])
  const [storeId, setStoreId] = useState('')
  const [tab, setTab] = useState<Tab>('team')
  const [members, setMembers] = useState<ApiTeamMember[]>([])
  const [requests, setRequests] = useState<ApiTeamJoinRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [inviteOpen, setInviteOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState<TeamRole>('Staff')
  const [acceptRole, setAcceptRole] = useState<TeamRole>('Staff')
  const [busy, setBusy] = useState(false)

  const myStoreRole = useMemo(
    () => stores.find((s) => s.id === storeId)?.role,
    [stores, storeId],
  )
  const manageTeam = canManageTeam(myStoreRole)

  const loadWorkspace = useCallback(async (id: string) => {
    if (!id) return
    setLoading(true)
    try {
      const [team, pending] = await Promise.all([
        api.business.team.list(id),
        api.business.team.requests(id).catch(() => [] as ApiTeamJoinRequest[]),
      ])
      setMembers(team)
      setRequests(pending)
    } catch (err) {
      console.error('[BusinessMembersPage] load failed:', err)
      toast.error('Could not load team', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
      setMembers([])
      setRequests([])
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => {
    let cancelled = false

    const init = async () => {
      try {
        const owned = await api.business.my()
        if (cancelled) return
        setStores(owned)
        const defaultId = owned.some((s) => s.id === profile?.id)
          ? profile!.id
          : owned[0]?.id ?? ''
        setStoreId(defaultId)
      } catch (err) {
        console.error('[BusinessMembersPage] stores load failed:', err)
        if (!cancelled) setLoading(false)
      }
    }

    void init()
    return () => {
      cancelled = true
    }
  }, [profile?.id])

  useEffect(() => {
    if (storeId) void loadWorkspace(storeId)
  }, [storeId, loadWorkspace])

  const handleInvite = async () => {
    if (!storeId || !inviteEmail.trim()) return
    setBusy(true)
    try {
      const created = await api.business.team.invite(storeId, inviteEmail.trim(), inviteRole)
      setMembers((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)))
      setInviteOpen(false)
      setInviteEmail('')
      setInviteRole('Staff')
      toast.success('Member added', { message: `${created.name} can access this store.` })
      void refresh()
    } catch (err) {
      toast.error('Invite failed', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
    } finally {
      setBusy(false)
    }
  }

  const handleRoleChange = async (member: ApiTeamMember, role: TeamRole) => {
    if (!storeId || member.role === role) return
    try {
      const updated = await api.business.team.updateRole(storeId, member.id, role)
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)))
      toast.success('Role updated')
      void refresh()
    } catch (err) {
      toast.error('Could not update role', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
    }
  }

  const handleRemove = async (member: ApiTeamMember) => {
    if (!storeId) return
    if (!window.confirm(`Remove ${member.name} from this store?`)) return
    try {
      await api.business.team.remove(storeId, member.id)
      setMembers((prev) => prev.filter((m) => m.id !== member.id))
      toast.success('Member removed')
      void refresh()
    } catch (err) {
      toast.error('Could not remove member', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
    }
  }

  const handleAccept = async (request: ApiTeamJoinRequest) => {
    if (!storeId) return
    setBusy(true)
    try {
      const member = await api.business.team.acceptRequest(storeId, request.id, acceptRole)
      setRequests((prev) => prev.filter((r) => r.id !== request.id))
      setMembers((prev) => [...prev, member])
      toast.success('Request accepted', { message: `${member.name} joined the team.` })
      void refresh()
    } catch (err) {
      toast.error('Could not accept request', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
    } finally {
      setBusy(false)
    }
  }

  const handleDecline = async (request: ApiTeamJoinRequest) => {
    if (!storeId) return
    try {
      await api.business.team.declineRequest(storeId, request.id)
      setRequests((prev) => prev.filter((r) => r.id !== request.id))
      toast.success('Request declined')
    } catch (err) {
      toast.error('Could not decline request', {
        message: err instanceof Error ? err.message : 'Please try again.',
      })
    }
  }

  if (loading && members.length === 0 && !storeId) {
    return <LoadingScreen variant="business" inline fullScreen={false} />
  }

  return (
    <div className="biz-team">
      <div className="biz-team__mesh" aria-hidden />

      <div className="biz-team__inner">
        <header className="biz-team__head">
          <div>
            <h1 className="biz-team__title">Members</h1>
            <p className="biz-team__desc">
              Manage who can access this store, review join requests, and assign roles.
            </p>
          </div>

          {stores.length > 1 ? (
            <select
              className="biz-team__store-select"
              value={storeId}
              onChange={(e) => setStoreId(e.target.value)}
              aria-label="Select store"
            >
              {stores.map((store) => (
                <option key={store.id} value={store.id}>
                  {store.name}
                </option>
              ))}
            </select>
          ) : null}
        </header>

        <div className="biz-team__toolbar">
          <div className="biz-team__tabs" role="tablist" aria-label="Team sections">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'team'}
              className={`biz-team__tab ${tab === 'team' ? 'biz-team__tab--active' : ''}`}
              onClick={() => setTab('team')}
            >
              <Users size={14} aria-hidden />
              Team
            </button>
            {manageTeam ? (
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'requests'}
                className={`biz-team__tab ${tab === 'requests' ? 'biz-team__tab--active' : ''}`}
                onClick={() => setTab('requests')}
              >
                Requests
                {requests.length > 0 ? (
                  <span className="biz-team__tab-badge">{requests.length}</span>
                ) : null}
              </button>
            ) : null}
          </div>

          {manageTeam && tab === 'team' ? (
            <button
              type="button"
              className="biz-team__invite-btn"
              onClick={() => setInviteOpen(true)}
            >
              <UserPlus size={16} aria-hidden />
              Add member
            </button>
          ) : null}
        </div>

        {loading ? (
          <LoadingScreen variant="business" inline fullScreen={false} />
        ) : tab === 'team' ? (
          <div className="biz-team__panel">
            {members.length === 0 ? (
              <p className="biz-team__empty">No team members yet.</p>
            ) : (
              <table className="biz-team__table">
                <thead>
                  <tr>
                    <th>Member</th>
                    <th>Role</th>
                    <th>Joined</th>
                    {manageTeam ? <th aria-label="Actions" /> : null}
                  </tr>
                </thead>
                <tbody>
                  {members.map((member) => (
                    <tr key={member.id}>
                      <td>
                        <span className="biz-team__member-name">{member.name}</span>
                        <span className="biz-team__member-email">
                          <Mail size={12} aria-hidden /> {member.email}
                        </span>
                      </td>
                      <td>
                        {manageTeam && member.role !== 'Owner' ? (
                          <select
                            className="biz-team__role-select"
                            value={member.role}
                            onChange={(e) =>
                              void handleRoleChange(member, e.target.value as TeamRole)
                            }
                            aria-label={`Role for ${member.name}`}
                          >
                            {TEAM_ROLES.filter((r) => r !== 'Owner' || myStoreRole === 'Owner').map(
                              (role) => (
                                <option key={role} value={role}>
                                  {role}
                                </option>
                              ),
                            )}
                          </select>
                        ) : (
                          <span className="biz-team__role-pill">{member.role}</span>
                        )}
                      </td>
                      <td>{formatJoined(member.joinedAtUtc)}</td>
                      {manageTeam ? (
                        <td>
                          {member.role !== 'Owner' ? (
                            <button
                              type="button"
                              className="biz-team__remove-btn"
                              onClick={() => void handleRemove(member)}
                            >
                              Remove
                            </button>
                          ) : null}
                        </td>
                      ) : null}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div className="biz-team__panel biz-team__requests">
            {requests.length === 0 ? (
              <p className="biz-team__empty">No pending join requests.</p>
            ) : (
              requests.map((request) => (
                <div key={request.id} className="biz-team__request">
                  <div>
                    <strong className="biz-team__member-name">{request.name}</strong>
                    <span className="biz-team__member-email">{request.email}</span>
                    {request.message ? (
                      <p className="biz-team__request-message">{request.message}</p>
                    ) : null}
                  </div>
                  <div className="biz-team__request-actions">
                    <select
                      className="biz-team__role-select"
                      value={acceptRole}
                      onChange={(e) => setAcceptRole(e.target.value as TeamRole)}
                      aria-label="Role for new member"
                    >
                      <option value="Staff">Staff</option>
                      <option value="Manager">Manager</option>
                    </select>
                    <button
                      type="button"
                      className="biz-team__accept-btn"
                      disabled={busy}
                      onClick={() => void handleAccept(request)}
                    >
                      Accept
                    </button>
                    <button
                      type="button"
                      className="biz-team__decline-btn"
                      disabled={busy}
                      onClick={() => void handleDecline(request)}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {inviteOpen ? (
        <div className="biz-team__modal-backdrop" role="presentation" onClick={() => setInviteOpen(false)}>
          <div
            className="biz-team__modal"
            role="dialog"
            aria-labelledby="invite-member-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="invite-member-title">Add team member</h3>
            <p className="biz-team__desc">
              Invite someone who already has a Mercoto account by email.
            </p>
            <div className="biz-team__field">
              <label htmlFor="invite-email">Email</label>
              <input
                id="invite-email"
                type="email"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="name@example.com"
                autoComplete="email"
              />
            </div>
            <div className="biz-team__field">
              <label htmlFor="invite-role">Role</label>
              <select
                id="invite-role"
                value={inviteRole}
                onChange={(e) => setInviteRole(e.target.value as TeamRole)}
              >
                <option value="Staff">Staff</option>
                <option value="Manager">Manager</option>
                {myStoreRole === 'Owner' ? <option value="Owner">Owner</option> : null}
              </select>
            </div>
            <div className="biz-team__modal-actions">
              <button type="button" className="biz-team__modal-cancel" onClick={() => setInviteOpen(false)}>
                Cancel
              </button>
              <button
                type="button"
                className="biz-team__modal-submit"
                disabled={busy || !inviteEmail.trim()}
                onClick={() => void handleInvite()}
              >
                Add to store
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
