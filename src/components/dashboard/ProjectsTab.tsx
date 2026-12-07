import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Check, Plus, Trash2, UserPlus, Users } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { PROJECT_CATEGORIES, PROJECT_STATUSES } from '../../shared/constants';
import type { ConnectionItem, ProjectItem } from '../../shared/types';
import { AnimatedCardVisual } from '../ui/AnimatedVisuals';
import { Avatar, Modal, MotifPickerField } from '../ui/Common';
import { SpotlightCard } from '../ui/MotionPrimitives';

export function ProjectsTab() {
  const { user, notify, confirmDialog } = useApp();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [connections, setConnections] = useState<ConnectionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(PROJECT_CATEGORIES[0]);
  const [description, setDescription] = useState('');
  const [requiredSkillsText, setRequiredSkillsText] = useState('React, Figma');
  const [teamSize, setTeamSize] = useState(4);
  const [deadline, setDeadline] = useState('Next Month');
  const [imageUrl, setImageUrl] = useState('motif:project');
  const [busy, setBusy] = useState(false);

  const [inviteProject, setInviteProject] = useState<ProjectItem | null>(null);
  const [inviteUserId, setInviteUserId] = useState<number | ''>('');
  const [inviteRole, setInviteRole] = useState('Collaborator');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const [projRes, connRes] = await Promise.all([
        apiFetch<{ projects: ProjectItem[] }>('/api/projects'),
        apiFetch<{ connections: ConnectionItem[] }>('/api/connections'),
      ]);
      setProjects(projRes.projects);
      setConnections(connRes.connections.filter((c) => c.status === 'Accepted'));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      notify('error', 'Please enter a project title and description.');
      return;
    }
    setBusy(true);
    try {
      await apiFetch('/api/projects', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category,
          description: description.trim(),
          requiredSkills: requiredSkillsText
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
          teamSize,
          deadline: deadline.trim(),
          imageUrl,
        }),
      });
      notify('success', 'Collaborative project created!');
      setTitle('');
      setDescription('');
      setCreateOpen(false);
      await loadProjects();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to create project.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (projectId: number) => {
    try {
      await apiFetch(`/api/projects/${projectId}/join`, {
        method: 'POST',
        body: JSON.stringify({ roleLabel: 'Student Contributor' }),
      });
      notify('success', 'Join request sent to the project creator.');
      await loadProjects();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to join project.');
    }
  };

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteProject || !inviteUserId) return;
    try {
      await apiFetch(`/api/projects/${inviteProject.id}/invite`, {
        method: 'POST',
        body: JSON.stringify({ userId: Number(inviteUserId), roleLabel: inviteRole.trim() || 'Collaborator' }),
      });
      notify('success', 'Partner invited to project.');
      setInviteProject(null);
      setInviteUserId('');
      await loadProjects();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to invite partner.');
    }
  };

  const handleRespondMember = async (
    projectId: number,
    memberId: number,
    status: 'Accepted' | 'Rejected'
  ) => {
    try {
      await apiFetch(`/api/projects/${projectId}/members/${memberId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      notify('success', `Member status updated to ${status}.`);
      await loadProjects();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to update member.');
    }
  };

  const handleUpdateProjectStatus = async (
    project: ProjectItem,
    status: ProjectItem['status'],
    progressPercent: number
  ) => {
    try {
      await apiFetch(`/api/projects/${project.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, progressPercent }),
      });
      notify('success', 'Project milestone updated.');
      await loadProjects();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to update project.');
    }
  };

  const handleDeleteProject = (project: ProjectItem) => {
    confirmDialog({
      title: 'Delete Project',
      message: `Remove "${project.title}" and all member invitations?`,
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: async () => {
        await apiFetch(`/api/projects/${project.id}`, { method: 'DELETE' });
        setProjects((prev) => prev.filter((p) => p.id !== project.id));
        notify('success', 'Project deleted.');
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Collaborative Projects</h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
            Form cross-disciplinary teams with developers, designers, and storytellers across campus.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-[#2563EB]/20 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Launch Project
        </button>
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 gap-5">
          {[0, 1].map((n) => (
            <div key={n} className="h-80 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] animate-pulse" />
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-8 text-center">
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">No collaborative projects launched yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {projects.map((proj) => {
            const isCreator = proj.creatorId === user?.id;
            const myMembership = proj.members.find((m) => m.userId === user?.id);
            const acceptedMembers = proj.members.filter((m) => m.status === 'Accepted');
            const pendingMembers = proj.members.filter((m) => m.status === 'Pending');

            return (
              <SpotlightCard
                key={proj.id}
                className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs"
              >
                <AnimatedCardVisual
                  category={proj.category}
                  title={proj.title}
                  motifHint={proj.imageUrl}
                  className="h-36"
                />

                <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-medium text-[#475569] dark:text-[#94A3B8]">
                        <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">{proj.category}</span> ·{' '}
                        {proj.status}
                      </p>
                      {isCreator && (
                        <button
                          type="button"
                          onClick={() => handleDeleteProject(proj)}
                          aria-label="Delete project"
                          className="p-1.5 rounded-lg text-[#475569] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    <h3 className="text-lg font-display font-bold">{proj.title}</h3>
                    <p className="text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed">{proj.description}</p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569] dark:text-[#94A3B8]">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#2563EB] dark:text-[#60A5FA]" />
                        <span className="font-mono tabular-nums">
                          {acceptedMembers.length}/{proj.teamSize}
                        </span>{' '}
                        members
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#EA580C] dark:text-[#FB923C]" />
                        {proj.deadline}
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] mb-1.5">
                        Needed Skills: {proj.requiredSkills.join(', ') || 'Open collaboration'}
                      </p>
                      <div className="flex items-center justify-between text-xs font-semibold mb-1">
                        <span>Milestone Progress</span>
                        <span className="font-mono text-[#2563EB] dark:text-[#60A5FA] tabular-nums">
                          {proj.progressPercent}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#DCE3F4] dark:bg-[#26355C] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#059669]"
                          style={{ width: `${proj.progressPercent}%` }}
                        />
                      </div>
                    </div>

                    {/* Team Avatars */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {acceptedMembers.map((m) => (
                        <div
                          key={m.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#EDF1FC] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-[11px]"
                        >
                          <Avatar name={m.fullName} size="sm" />
                          <span className="font-semibold">{m.fullName}</span>
                        </div>
                      ))}
                    </div>

                    {/* Pending approvals for Creator */}
                    {isCreator && pendingMembers.length > 0 && (
                      <div className="p-3 rounded-xl bg-[#EFF6FF]/80 dark:bg-[#172554]/70 border border-[#DBEAFE] dark:border-[#1E3A8A] space-y-2">
                        <p className="text-[11px] font-bold text-[#1D4ED8] dark:text-[#93C5FD]">
                          Pending Join Requests
                        </p>
                        {pendingMembers.map((pm) => (
                          <div key={pm.id} className="flex items-center justify-between text-xs">
                            <span>
                              {pm.fullName} ({pm.roleLabel})
                            </span>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => void handleRespondMember(proj.id, pm.id, 'Accepted')}
                                className="px-2 py-1 rounded-lg bg-[#059669] text-white text-[11px] font-semibold cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleRespondMember(proj.id, pm.id, 'Rejected')}
                                className="px-2 py-1 rounded-lg border border-[#DCE3F4] dark:border-[#26355C] text-[11px] cursor-pointer"
                              >
                                Decline
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Card Footer Controls */}
                  <div className="pt-3 border-t border-[#DCE3F4] dark:border-[#26355C] flex flex-wrap items-center justify-between gap-2">
                    {isCreator ? (
                      <>
                        <div className="flex items-center gap-2">
                          <select
                            value={proj.status}
                            onChange={(e) =>
                              void handleUpdateProjectStatus(
                                proj,
                                e.target.value as ProjectItem['status'],
                                e.target.value === 'Completed' ? 100 : proj.progressPercent
                              )
                            }
                            aria-label="Project status"
                            className="px-2.5 py-1.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold"
                          >
                            {PROJECT_STATUSES.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              void handleUpdateProjectStatus(
                                proj,
                                proj.progressPercent + 25 >= 100 ? 'Completed' : 'In Progress',
                                Math.min(100, proj.progressPercent + 25)
                              )
                            }
                            className="px-2.5 py-1.5 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
                          >
                            +25%
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => setInviteProject(proj)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          Invite Partner
                        </button>
                      </>
                    ) : myMembership?.status === 'Invited' ? (
                      <div className="flex items-center gap-2 w-full">
                        <button
                          type="button"
                          onClick={() => void handleRespondMember(proj.id, myMembership.id, 'Accepted')}
                          className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-[#059669] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Accept Invite
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleRespondMember(proj.id, myMembership.id, 'Rejected')}
                          className="px-3 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    ) : myMembership ? (
                      <span className="text-xs font-semibold text-[#059669] dark:text-[#34D399]">
                        Status: {myMembership.status} ({myMembership.roleLabel})
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleJoin(proj.id)}
                        className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold cursor-pointer"
                      >
                        Request to Join Team
                      </button>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            );
          })}
        </div>
      )}

      {/* Create Project Modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Launch Collaborative Project" maxWidth="max-w-2xl">
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Project Title *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Campus Study Room Finder App"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Team Size</label>
                <input
                  type="number"
                  min={2}
                  max={12}
                  value={teamSize}
                  onChange={(e) => setTeamSize(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Target Timeline</label>
                <input
                  type="text"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Project Description *</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain what your team is building and who you need..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Required Skills (comma-separated)</label>
            <input
              type="text"
              value={requiredSkillsText}
              onChange={(e) => setRequiredSkillsText(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>

          <MotifPickerField
            label="Project Visual Motif"
            value={imageUrl}
            category={category}
            title={title || 'Project Card'}
            onChange={setImageUrl}
          />

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Invite Partner Modal */}
      <Modal
        open={Boolean(inviteProject)}
        onClose={() => setInviteProject(null)}
        title={`Invite Partner to ${inviteProject?.title || ''}`}
      >
        <form onSubmit={handleInviteSubmit} className="space-y-4">
          {connections.length === 0 ? (
            <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
              Connect with learning partners in the Learning Partners tab first so you can invite them directly.
            </p>
          ) : (
            <>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Connected Partner</label>
                <select
                  value={inviteUserId}
                  onChange={(e) => setInviteUserId(e.target.value ? Number(e.target.value) : '')}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
                >
                  <option value="">Select a partner...</option>
                  {connections.map((c) => (
                    <option key={c.id} value={c.otherUser?.id}>
                      {c.otherUser?.fullName} ({c.otherUser?.course})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Project Role</label>
                <input
                  type="text"
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  placeholder="e.g. UI Designer, Backend Lead"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInviteProject(null)}
                  className="px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer"
                >
                  Send Invite
                </button>
              </div>
            </>
          )}
        </form>
      </Modal>
    </div>
  );
}
