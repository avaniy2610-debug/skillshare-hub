import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeftRight, Check, Send, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import type { SkillExchangeItem, SkillExchangeMatch } from '../../shared/types';
import { Avatar, Modal } from '../ui/Common';
import { SpotlightCard } from '../ui/MotionPrimitives';

export function SkillExchangeTab() {
  const { user, notify } = useApp();
  const [matches, setMatches] = useState<SkillExchangeMatch[]>([]);
  const [sent, setSent] = useState<SkillExchangeItem[]>([]);
  const [received, setReceived] = useState<SkillExchangeItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedMatch, setSelectedMatch] = useState<SkillExchangeMatch | null>(null);
  const [offeredSkill, setOfferedSkill] = useState('');
  const [requestedSkill, setRequestedSkill] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const loadExchange = useCallback(async () => {
    setLoading(true);
    try {
      const [matchRes, listRes] = await Promise.all([
        apiFetch<{ matches: SkillExchangeMatch[] }>('/api/skill-exchange/matches'),
        apiFetch<{ sent: SkillExchangeItem[]; received: SkillExchangeItem[] }>('/api/skill-exchange'),
      ]);
      setMatches(matchRes.matches);
      setSent(listRes.sent);
      setReceived(listRes.received);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load skill exchanges.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadExchange();
  }, [loadExchange]);

  const openProposeModal = (m: SkillExchangeMatch) => {
    setSelectedMatch(m);
    setOfferedSkill(m.iTeachThem[0] || user?.teachSkills[0] || 'Peer Mentoring');
    setRequestedSkill(m.theyTeachMe[0] || m.partner.teachSkills[0] || 'Skill Coaching');
    setMessage('');
  };

  const handlePropose = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMatch) return;
    setBusy(true);
    try {
      await apiFetch('/api/skill-exchange', {
        method: 'POST',
        body: JSON.stringify({
          partnerId: selectedMatch.partner.id,
          offeredSkill,
          requestedSkill,
          matchScore: selectedMatch.matchScore,
          message: message.trim() || `Let's swap ${offeredSkill} for ${requestedSkill}!`,
        }),
      });
      notify('success', `Skill swap proposed to ${selectedMatch.partner.fullName}.`);
      setSelectedMatch(null);
      await loadExchange();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to propose swap.');
    } finally {
      setBusy(false);
    }
  };

  const updateExchangeStatus = async (id: number, status: 'Accepted' | 'Rejected' | 'Completed') => {
    try {
      await apiFetch(`/api/skill-exchange/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify('success', `Exchange marked ${status}.`);
      await loadExchange();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to update exchange.');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Mutual Skill Exchange</h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
          Smart peer compatibility calculated from overlaps between what you teach and what you want to learn.
        </p>
      </div>

      {/* Matches Grid */}
      <section className="space-y-4">
        <h2 className="text-lg font-display font-bold">Top Compatible Swaps</h2>
        {loading ? (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[0, 1, 2].map((n) => (
              <div key={n} className="h-56 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] animate-pulse" />
            ))}
          </div>
        ) : matches.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-8 text-center">
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">
              Add more skills in your Profile so we can match you with reciprocal peers.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
            {matches.map((m, idx) => (
              <SpotlightCard
                key={m.partner.id}
                delay={idx * 0.04}
                className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs"
              >
                <div className="h-1 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316]" />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar name={m.partner.fullName} size="md" />
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold truncate">{m.partner.fullName}</h3>
                          <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                            {m.partner.course} · {m.partner.college}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-xs font-extrabold text-[#059669] dark:text-[#34D399] tabular-nums shrink-0">
                        {m.matchScore}% match
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-gradient-to-br from-[#EFF6FF] to-[#F5F3FF] dark:from-[#172554]/80 dark:to-[#2E1065]/60 border border-[#DBEAFE] dark:border-[#1E3A8A]">
                        <p className="font-semibold text-[#1D4ED8] dark:text-[#93C5FD]">You Teach</p>
                        <p className="mt-1 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                          {(m.iTeachThem.length > 0 ? m.iTeachThem : user?.teachSkills || []).slice(0, 2).join(', ') ||
                            'Peer coaching'}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-gradient-to-br from-[#FFF7ED] to-[#FDF2F8] dark:from-[#431407]/80 dark:to-[#500724]/60 border border-[#FFEDD5] dark:border-[#7C2D12]">
                        <p className="font-semibold text-[#C2410C] dark:text-[#FDBA74]">They Teach</p>
                        <p className="mt-1 font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                          {(m.theyTeachMe.length > 0 ? m.theyTeachMe : m.partner.teachSkills).slice(0, 2).join(', ') ||
                            'Skill session'}
                        </p>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openProposeModal(m)}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-[#2563EB]/20 transition-all cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3.5 h-3.5" />
                    Propose Skill Swap
                  </button>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </section>

      {/* Active Proposals */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-display font-bold">Received Swap Proposals ({received.length})</h2>
          {received.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">No incoming skill swaps yet.</p>
          ) : (
            <div className="space-y-3">
              {received.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{ex.requesterName}</p>
                    <span className="text-xs font-mono font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      {ex.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                    Offers <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{ex.offeredSkill}</strong> &harr; Requests{' '}
                    <strong className="text-[#0F172A] dark:text-[#F8FAFC]">{ex.requestedSkill}</strong>
                  </p>
                  <p className="text-xs">{ex.message}</p>
                  {ex.status === 'Pending' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void updateExchangeStatus(ex.id, 'Accepted')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#059669] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept Swap
                      </button>
                      <button
                        type="button"
                        onClick={() => void updateExchangeStatus(ex.id, 'Rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Decline
                      </button>
                    </div>
                  )}
                  {ex.status === 'Accepted' && (
                    <button
                      type="button"
                      onClick={() => void updateExchangeStatus(ex.id, 'Completed')}
                      className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
                    >
                      Complete Exchange
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-display font-bold">Sent Swap Proposals ({sent.length})</h2>
          {sent.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">You haven&apos;t sent any swap proposals yet.</p>
          ) : (
            <div className="space-y-3">
              {sent.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{ex.partnerName}</p>
                    <span className="text-xs font-mono font-semibold text-[#EA580C] dark:text-[#FB923C]">
                      {ex.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                    You teach <strong>{ex.offeredSkill}</strong> &harr; Learn <strong>{ex.requestedSkill}</strong>
                  </p>
                  <p className="text-xs">{ex.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Propose Swap Modal */}
      <Modal
        open={Boolean(selectedMatch)}
        onClose={() => setSelectedMatch(null)}
        title={`Propose Swap with ${selectedMatch?.partner.fullName || ''}`}
      >
        <form onSubmit={handlePropose} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Skill I Will Teach</label>
            <input
              type="text"
              value={offeredSkill}
              onChange={(e) => setOfferedSkill(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Skill I Want to Learn</label>
            <input
              type="text"
              value={requestedSkill}
              onChange={(e) => setRequestedSkill(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Swap Message</label>
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Suggest weekly timing or project focus..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setSelectedMatch(null)}
              className="px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {busy ? 'Sending...' : 'Send Proposal'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
