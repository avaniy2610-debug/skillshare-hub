import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Clock, MapPin, Search, Send, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { DELIVERY_MODES, SKILL_CATEGORIES, SKILL_LEVELS } from '../../shared/constants';
import type { SkillListing } from '../../shared/types';
import { AnimatedCardVisual } from '../ui/AnimatedVisuals';
import { Avatar, Modal } from '../ui/Common';
import { SpotlightCard } from '../ui/MotionPrimitives';

export function ExploreSkillsTab({ initialCategory = 'All' }: { initialCategory?: string }) {
  const { user, notify } = useApp();
  const [skills, setSkills] = useState<SkillListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(initialCategory || 'All');
  const [level, setLevel] = useState('All');
  const [mode, setMode] = useState('All');

  const [selectedSkill, setSelectedSkill] = useState<SkillListing | null>(null);
  const [requestSkill, setRequestSkill] = useState<SkillListing | null>(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [preferredSchedule, setPreferredSchedule] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchSkills = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('q', search.trim());
      if (category !== 'All') params.set('category', category);
      if (level !== 'All') params.set('level', level);
      if (mode !== 'All') params.set('mode', mode);
      const res = await apiFetch<{ skills: SkillListing[] }>(`/api/skills?${params.toString()}`);
      setSkills(res.skills);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load skills.');
    } finally {
      setLoading(false);
    }
  }, [category, level, mode, notify, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fetchSkills();
    }, 180);
    return () => window.clearTimeout(timer);
  }, [fetchSkills]);

  const handleSendRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestSkill) return;
    if (!requestMessage.trim()) {
      notify('error', 'Please add a short note about what you hope to learn.');
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch('/api/learning-requests', {
        method: 'POST',
        body: JSON.stringify({
          skillId: requestSkill.id,
          message: requestMessage.trim(),
          preferredSchedule: preferredSchedule.trim() || `${requestSkill.availableDays.join(', ')} ${requestSkill.availableTime}`,
        }),
      });
      notify('success', `Learning request sent to ${requestSkill.teacher?.fullName || 'mentor'}.`);
      setRequestSkill(null);
      setRequestMessage('');
      setPreferredSchedule('');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to send learning request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConnect = async (teacherId: number, teacherName: string) => {
    try {
      await apiFetch('/api/connections/request', {
        method: 'POST',
        body: JSON.stringify({ receiverId: teacherId }),
      });
      notify('success', `Connection request sent to ${teacherName}.`);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to send connection request.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Explore Peer Skills</h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
          Filter student-led workshops by subject, proficiency level, or session format.
        </p>
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 shadow-xs">
        <div className="lg:col-span-2 relative">
          <Search className="w-4 h-4 text-[#475569] dark:text-[#94A3B8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by skill title, topic, or mentor..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="px-3 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm focus:outline-none focus:border-[#2563EB]"
        >
          <option value="All">All Categories</option>
          {SKILL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={level}
          onChange={(e) => setLevel(e.target.value)}
          aria-label="Filter by level"
          className="px-3 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm focus:outline-none focus:border-[#2563EB]"
        >
          <option value="All">All Levels</option>
          {SKILL_LEVELS.map((lv) => (
            <option key={lv} value={lv}>
              {lv}
            </option>
          ))}
        </select>

        <select
          value={mode}
          onChange={(e) => setMode(e.target.value)}
          aria-label="Filter by delivery mode"
          className="px-3 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm focus:outline-none focus:border-[#2563EB]"
        >
          <option value="All">All Modes</option>
          {DELIVERY_MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* Skills Grid */}
      {loading ? (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-80 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] animate-pulse" />
          ))}
        </div>
      ) : skills.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-10 text-center">
          <p className="text-sm font-semibold">No peer skills matched those filters.</p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('All');
              setLevel('All');
              setMode('All');
            }}
            className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {skills.map((skill, idx) => {
            const isOwn = skill.userId === user?.id;
            return (
              <SpotlightCard
                key={skill.id}
                delay={idx * 0.03}
                className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs hover:shadow-md transition-shadow"
              >
                <AnimatedCardVisual
                  category={skill.category}
                  title={skill.title}
                  motifHint={skill.imageUrl}
                  className="h-36"
                />

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                      <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">{skill.category}</span>
                      {' · '}
                      {skill.level}
                      {' · '}
                      {skill.deliveryMode}
                    </p>
                    <h3 className="mt-1.5 text-lg font-display font-bold leading-snug">{skill.title}</h3>
                    <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8] line-clamp-2 leading-relaxed">
                      {skill.description}
                    </p>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-[#DCE3F4] dark:border-[#26355C]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Avatar name={skill.teacher?.fullName || 'Mentor'} size="sm" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{skill.teacher?.fullName || 'Student Mentor'}</p>
                          <p className="text-[11px] text-[#475569] dark:text-[#94A3B8] truncate">
                            {skill.teacher?.college || 'Campus Peer'}
                          </p>
                        </div>
                      </div>
                      {!isOwn && skill.teacher && (
                        <button
                          type="button"
                          onClick={() => void handleConnect(skill.teacher!.id, skill.teacher!.fullName)}
                          aria-label={`Connect with ${skill.teacher.fullName}`}
                          className="p-2 rounded-lg border border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8] hover:border-[#2563EB] hover:text-[#2563EB] transition-colors cursor-pointer shrink-0"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedSkill(skill)}
                        className="flex-1 px-3 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold hover:bg-[#EDF1FC] dark:hover:bg-[#182342] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Syllabus
                      </button>
                      <button
                        type="button"
                        disabled={isOwn}
                        onClick={() => {
                          setRequestSkill(skill);
                          setRequestMessage('');
                          setPreferredSchedule(
                            `${skill.availableDays.join(', ')}${skill.availableTime ? ` at ${skill.availableTime}` : ''}`
                          );
                        }}
                        className="flex-1 px-3 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 disabled:opacity-50 text-white text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
                      >
                        {isOwn ? 'Your Listing' : 'Request Session'}
                      </button>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {/* Syllabus Detail Modal */}
      <Modal
        open={Boolean(selectedSkill)}
        onClose={() => setSelectedSkill(null)}
        title={selectedSkill?.title || 'Skill Overview'}
        maxWidth="max-w-2xl"
      >
        {selectedSkill && (
          <div className="space-y-4">
            <AnimatedCardVisual
              category={selectedSkill.category}
              title={selectedSkill.title}
              motifHint={selectedSkill.imageUrl}
              className="h-36 rounded-xl border border-[#DCE3F4] dark:border-[#26355C]"
            />
            <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
              <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">{selectedSkill.category}</span>
              {' · '}
              {selectedSkill.level}
              {' · '}
              {selectedSkill.deliveryMode}
            </p>
            <p className="text-sm text-[#0F172A] dark:text-[#F8FAFC] leading-relaxed">{selectedSkill.description}</p>

            <div className="grid sm:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-xl bg-[#EDF1FC]/70 dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C]">
                <p className="font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1">Learning Outcomes</p>
                <p className="text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                  {selectedSkill.learningOutcomes || 'Hands-on peer practice and mini project walkthrough.'}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#EDF1FC]/70 dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C]">
                <p className="font-bold text-[#0F172A] dark:text-[#F8FAFC] mb-1">Teaching Method</p>
                <p className="text-[#475569] dark:text-[#94A3B8] leading-relaxed">
                  {selectedSkill.teachingMethod || 'Interactive guided sessions with live feedback.'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569] dark:text-[#94A3B8] pt-2">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                {selectedSkill.availableDays.join(', ') || 'Flexible days'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" />
                {selectedSkill.availableTime || 'Flexible hours'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#059669] dark:text-[#34D399]" />
                {selectedSkill.deliveryMode}
              </span>
            </div>

            {selectedSkill.userId !== user?.id && (
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const target = selectedSkill;
                    setSelectedSkill(null);
                    setRequestSkill(target);
                  }}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold cursor-pointer"
                >
                  Request Learning Session
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Request Session Modal */}
      <Modal
        open={Boolean(requestSkill)}
        onClose={() => setRequestSkill(null)}
        title={`Request Session: ${requestSkill?.title || ''}`}
      >
        <form onSubmit={handleSendRequest} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Preferred Schedule</label>
            <input
              type="text"
              value={preferredSchedule}
              onChange={(e) => setPreferredSchedule(e.target.value)}
              placeholder="e.g. Tue / Thu evenings after 6 PM"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Note to Peer Mentor</label>
            <textarea
              rows={4}
              value={requestMessage}
              onChange={(e) => setRequestMessage(e.target.value)}
              placeholder="Share your current experience level and what you want to build or practice..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setRequestSkill(null)}
              className="px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Sending...' : 'Send Request'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
