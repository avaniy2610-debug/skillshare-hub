import React, { useCallback, useEffect, useState } from 'react';
import { Check, Edit3, PlusCircle, Trash2, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { DELIVERY_MODES, SKILL_CATEGORIES, SKILL_LEVELS, WEEKDAYS } from '../../shared/constants';
import type { LearningRequestItem, SkillListing } from '../../shared/types';
import { AnimatedCardVisual } from '../ui/AnimatedVisuals';
import { MotifPickerField } from '../ui/Common';
import { SpotlightCard } from '../ui/MotionPrimitives';

export function MySkillsTab({ onEditSkill }: { onEditSkill: (skill: SkillListing) => void }) {
  const { setDashboardTab, notify, confirmDialog } = useApp();
  const [mySkills, setMySkills] = useState<SkillListing[]>([]);
  const [received, setReceived] = useState<LearningRequestItem[]>([]);
  const [sent, setSent] = useState<LearningRequestItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [skillsRes, reqRes] = await Promise.all([
        apiFetch<{ skills: SkillListing[] }>('/api/skills/mine'),
        apiFetch<{ sent: LearningRequestItem[]; received: LearningRequestItem[] }>('/api/learning-requests'),
      ]);
      setMySkills(skillsRes.skills);
      setReceived(reqRes.received);
      setSent(reqRes.sent);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load your skills.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleDeleteSkill = (skill: SkillListing) => {
    confirmDialog({
      title: 'Delete Skill Listing',
      message: `Remove "${skill.title}" from your teaching listings? Existing accepted requests remain visible in history.`,
      confirmLabel: 'Delete Listing',
      destructive: true,
      onConfirm: async () => {
        await apiFetch(`/api/skills/${skill.id}`, { method: 'DELETE' });
        setMySkills((prev) => prev.filter((s) => s.id !== skill.id));
        notify('success', 'Skill listing removed.');
      },
    });
  };

  const respondRequest = async (reqId: number, status: 'Accepted' | 'Rejected' | 'Cancelled' | 'Completed') => {
    try {
      await apiFetch(`/api/learning-requests/${reqId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify('success', `Request marked as ${status}.`);
      await loadAll();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to update request status.');
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">My Skills & Requests</h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
            Manage the workshops you teach and track incoming or outgoing session requests.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDashboardTab('teach')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-[#2563EB]/20 cursor-pointer whitespace-nowrap shrink-0"
        >
          <PlusCircle className="w-4 h-4" />
          New Skill Listing
        </button>
      </div>

      {/* Teaching Listings */}
      <section className="space-y-4">
        <h2 className="text-lg font-display font-bold">Workshops I Teach ({mySkills.length})</h2>
        {loading ? (
          <div className="h-44 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] animate-pulse" />
        ) : mySkills.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-8 text-center">
            <p className="text-sm text-[#475569] dark:text-[#94A3B8]">You haven&apos;t published any workshops yet.</p>
            <button
              type="button"
              onClick={() => setDashboardTab('teach')}
              className="mt-3 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
            >
              Publish Your First Skill
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {mySkills.map((sk) => (
              <SpotlightCard
                key={sk.id}
                className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs"
              >
                <AnimatedCardVisual category={sk.category} title={sk.title} motifHint={sk.imageUrl} className="h-32" />
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                      <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">{sk.category}</span> ·{' '}
                      {sk.level} · {sk.status === 'published' ? 'Published' : 'Draft'}
                    </p>
                    <h3 className="mt-1 text-base font-display font-bold">{sk.title}</h3>
                    <p className="mt-1 text-xs text-[#475569] dark:text-[#94A3B8] line-clamp-2">{sk.description}</p>
                  </div>
                  <div className="flex items-center gap-2 pt-3 border-t border-[#DCE3F4] dark:border-[#26355C]">
                    <button
                      type="button"
                      onClick={() => onEditSkill(sk)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold hover:border-[#2563EB] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(sk)}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        )}
      </section>

      {/* Incoming Teaching Requests & Sent Learning Requests */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-display font-bold">Incoming Mentor Requests ({received.length})</h2>
          {received.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">No student requests received yet.</p>
          ) : (
            <div className="space-y-3">
              {received.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{req.skillTitle}</p>
                    <span className="text-xs font-mono font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                      {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                    From {req.studentName} ({req.studentCollege}) · {req.preferredSchedule}
                  </p>
                  <p className="text-xs leading-relaxed">{req.message}</p>
                  {req.status === 'Pending' && (
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => void respondRequest(req.id, 'Accepted')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#059669] text-white text-xs font-semibold cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => void respondRequest(req.id, 'Rejected')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                        Decline
                      </button>
                    </div>
                  )}
                  {req.status === 'Accepted' && (
                    <button
                      type="button"
                      onClick={() => void respondRequest(req.id, 'Completed')}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
                    >
                      Mark Session Completed
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
          <h2 className="text-base font-display font-bold">Sent Learning Requests ({sent.length})</h2>
          {sent.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">You haven&apos;t requested any sessions yet.</p>
          ) : (
            <div className="space-y-3">
              {sent.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold">{req.skillTitle}</p>
                    <span className="text-xs font-mono font-semibold text-[#EA580C] dark:text-[#FB923C]">
                      {req.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
                    Mentor: {req.teacherName} ({req.teacherCollege})
                  </p>
                  <p className="text-xs leading-relaxed">{req.message}</p>
                  {req.status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() => void respondRequest(req.id, 'Cancelled')}
                      className="px-3 py-1.5 rounded-lg border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
                    >
                      Cancel Request
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TeachSkillTab({
  editingSkill,
  onDoneEditing,
}: {
  editingSkill: SkillListing | null;
  onDoneEditing: () => void;
}) {
  const { notify, setDashboardTab } = useApp();
  const [title, setTitle] = useState(editingSkill?.title || '');
  const [category, setCategory] = useState(editingSkill?.category || SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState<'Beginner' | 'Intermediate' | 'Advanced'>(editingSkill?.level || 'Beginner');
  const [description, setDescription] = useState(editingSkill?.description || '');
  const [teachingExperience, setTeachingExperience] = useState(editingSkill?.teachingExperience || '');
  const [learningOutcomes, setLearningOutcomes] = useState(editingSkill?.learningOutcomes || '');
  const [teachingMethod, setTeachingMethod] = useState(editingSkill?.teachingMethod || '');
  const [availableDays, setAvailableDays] = useState<string[]>(editingSkill?.availableDays || ['Tue', 'Thu']);
  const [availableTime, setAvailableTime] = useState(editingSkill?.availableTime || '6:00 PM - 7:30 PM');
  const [deliveryMode, setDeliveryMode] = useState<'Online' | 'In-person' | 'Hybrid'>(
    editingSkill?.deliveryMode || 'Online'
  );
  const [imageUrl, setImageUrl] = useState(editingSkill?.imageUrl || '');
  const [status, setStatus] = useState<'published' | 'draft'>(editingSkill?.status || 'published');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (editingSkill) {
      setTitle(editingSkill.title);
      setCategory(editingSkill.category);
      setLevel(editingSkill.level);
      setDescription(editingSkill.description);
      setTeachingExperience(editingSkill.teachingExperience);
      setLearningOutcomes(editingSkill.learningOutcomes);
      setTeachingMethod(editingSkill.teachingMethod);
      setAvailableDays(editingSkill.availableDays);
      setAvailableTime(editingSkill.availableTime);
      setDeliveryMode(editingSkill.deliveryMode);
      setImageUrl(editingSkill.imageUrl);
      setStatus(editingSkill.status);
    }
  }, [editingSkill]);

  const toggleDay = (day: string) => {
    setAvailableDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      notify('error', 'Please enter a skill title and description.');
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: title.trim(),
        category,
        level,
        description: description.trim(),
        teachingExperience: teachingExperience.trim(),
        learningOutcomes: learningOutcomes.trim(),
        teachingMethod: teachingMethod.trim(),
        availableDays,
        availableTime: availableTime.trim(),
        deliveryMode,
        imageUrl,
        status,
      };
      if (editingSkill) {
        await apiFetch(`/api/skills/${editingSkill.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        notify('success', 'Skill listing updated.');
        onDoneEditing();
      } else {
        await apiFetch('/api/skills', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('success', status === 'published' ? 'Skill published to the community.' : 'Draft saved.');
      }
      setDashboardTab('my-skills');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to save skill listing.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">
          {editingSkill ? 'Edit Skill Listing' : 'Teach a Skill'}
        </h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
          Create a clear, structured peer workshop so fellow students know what they will learn.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316]" />
        <div className="p-6 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Workshop Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Modern React Hooks & State Architecture"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm focus:outline-none focus:border-[#2563EB]"
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Target Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as 'Beginner' | 'Intermediate' | 'Advanced')}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm focus:outline-none focus:border-[#2563EB]"
              >
                {SKILL_LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    {lv}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Description *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what learners will practice during your sessions..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Learning Outcomes</label>
              <textarea
                rows={2}
                value={learningOutcomes}
                onChange={(e) => setLearningOutcomes(e.target.value)}
                placeholder="What will peers walk away able to build or do?"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Teaching Method</label>
              <textarea
                rows={2}
                value={teachingMethod}
                onChange={(e) => setTeachingMethod(e.target.value)}
                placeholder="Live coding, portfolio critique, guided exercises..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Available Days</label>
              <div className="flex flex-wrap gap-1.5">
                {WEEKDAYS.map((day) => {
                  const active = availableDays.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => toggleDay(day)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        active
                          ? 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] border-[#2563EB] text-white'
                          : 'border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8]'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Preferred Time & Delivery Mode</label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={availableTime}
                  onChange={(e) => setAvailableTime(e.target.value)}
                  placeholder="e.g. 6:00 PM"
                  className="px-3 py-2 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs focus:outline-none focus:border-[#2563EB]"
                />
                <select
                  value={deliveryMode}
                  onChange={(e) => setDeliveryMode(e.target.value as 'Online' | 'In-person' | 'Hybrid')}
                  className="px-3 py-2 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs focus:outline-none focus:border-[#2563EB]"
                >
                  {DELIVERY_MODES.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <MotifPickerField
            label="Animated Visual Card Motif"
            value={imageUrl}
            category={category}
            title={title || 'Workshop Preview'}
            onChange={setImageUrl}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DCE3F4] dark:border-[#26355C]">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'published' | 'draft')}
              className="px-3 py-2 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold"
            >
              <option value="published">Publish Immediately</option>
              <option value="draft">Save as Draft</option>
            </select>

            <div className="flex items-center gap-2">
              {editingSkill && (
                <button
                  type="button"
                  onClick={() => {
                    onDoneEditing();
                    setDashboardTab('my-skills');
                  }}
                  className="px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {busy ? 'Saving...' : editingSkill ? 'Save Changes' : 'Publish Skill'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
