import React, { useCallback, useEffect, useState } from 'react';
import { Check, Search, UserCheck, UserPlus, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import type { ConnectionItem, UserProfile } from '../../shared/types';
import { Avatar } from '../ui/Common';
import { SpotlightCard } from '../ui/MotionPrimitives';

export function PartnersTab() {
  const { notify } = useApp();
  const [partners, setPartners] = useState<UserProfile[]>([]);
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [search, setSearch] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPartners = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (skillFilter.trim()) params.set('skill', skillFilter.trim());
      const [partRes, connRes] = await Promise.all([
        apiFetch<{ partners: UserProfile[] }>(`/api/partners?${params.toString()}`),
        apiFetch<{ connections: ConnectionItem[] }>('/api/connections'),
      ]);
      setPartners(partRes.partners);
      setConnections(connRes.connections);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load learning partners.');
    } finally {
      setLoading(false);
    }
  }, [notify, search, skillFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPartners();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [loadPartners]);

  const sendConnection = async (receiverId: number, name: string) => {
    try {
      await apiFetch('/api/connections/request', {
        method: 'POST',
        body: JSON.stringify({ receiverId }),
      });
      notify('success', `Connection request sent to ${name}.`);
      await loadPartners();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to send request.');
    }
  };

  const respondConnection = async (connId: number, status: 'Accepted' | 'Rejected') => {
    try {
      await apiFetch(`/api/connections/${connId}/respond`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify('success', status === 'Accepted' ? 'Partner connected!' : 'Request declined.');
      await loadPartners();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to update connection.');
    }
  };

  const getConnectionForUser = (otherId: number) =>
    connections.find((c) => c.requesterId === otherId || c.receiverId === otherId);

  const pendingIncoming = connections.filter((c) => c.direction === 'received' && c.status === 'Pending');

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Learning Partners</h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
          Discover classmates across campuses, build study circles, and collaborate on projects.
        </p>
      </div>

      {/* Pending Incoming Invitations */}
      {pendingIncoming.length > 0 && (
        <section className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#2563EB]/35 p-5 space-y-3 shadow-xs">
          <h2 className="text-sm font-display font-bold text-[#2563EB] dark:text-[#60A5FA]">
            Incoming Partner Requests ({pendingIncoming.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {pendingIncoming.map((conn) => (
              <div
                key={conn.id}
                className="p-3.5 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={conn.otherUser?.fullName || 'Peer'} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-bold truncate">{conn.otherUser?.fullName}</p>
                    <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                      {conn.otherUser?.course}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => void respondConnection(conn.id, 'Accepted')}
                    aria-label="Accept partner request"
                    className="p-1.5 rounded-lg bg-[#059669] text-white cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void respondConnection(conn.id, 'Rejected')}
                    aria-label="Decline partner request"
                    className="p-1.5 rounded-lg border border-[#DCE3F4] dark:border-[#26355C] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Search Bar */}
      <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-4 grid sm:grid-cols-2 gap-3 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search peers by name, college, or department..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm focus:outline-none focus:border-[#2563EB]"
          />
        </div>
        <input
          type="text"
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
          placeholder="Filter by skill (e.g. React, Figma, Python)..."
          className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm focus:outline-none focus:border-[#2563EB]"
        />
      </div>

      {/* Peers Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-56 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] animate-pulse" />
          ))}
        </div>
      ) : partners.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-8 text-center">
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">No student peers matched your search.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {partners.map((p, idx) => {
            const conn = getConnectionForUser(p.id);
            return (
              <SpotlightCard
                key={p.id}
                delay={idx * 0.03}
                className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-5 justify-between gap-4 shadow-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={p.fullName} size="md" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold truncate">{p.fullName}</h3>
                      <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                        {p.course} · {p.semester}
                      </p>
                      {p.college && (
                        <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">{p.college}</p>
                      )}
                    </div>
                  </div>

                  {p.bio && (
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] leading-relaxed line-clamp-2">{p.bio}</p>
                  )}

                  <div className="space-y-1.5 text-xs">
                    <p>
                      <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">Teaches: </span>
                      <span className="text-[#475569] dark:text-[#94A3B8]">
                        {p.teachSkills.slice(0, 3).join(', ') || 'Open to mentoring'}
                      </span>
                    </p>
                    <p>
                      <span className="font-semibold text-[#EA580C] dark:text-[#FB923C]">Learns: </span>
                      <span className="text-[#475569] dark:text-[#94A3B8]">
                        {p.learnSkills.slice(0, 3).join(', ') || 'Exploring new topics'}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#DCE3F4] dark:border-[#26355C]">
                  {conn?.status === 'Accepted' ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] dark:text-[#34D399]">
                      <UserCheck className="w-4 h-4" />
                      Connected Learning Partner
                    </span>
                  ) : conn?.status === 'Pending' ? (
                    <span className="text-xs font-semibold text-[#EA580C] dark:text-[#FB923C]">
                      {conn.direction === 'sent' ? 'Connection Request Sent' : 'Pending Your Response'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void sendConnection(p.id, p.fullName)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-[#2563EB]/20 transition-all cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Connect
                    </button>
                  )}
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
