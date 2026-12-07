import React, { useState } from 'react';
import { Lock, Moon, Save, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { ONBOARDING_SKILLS } from '../../shared/constants';
import type { UserPrivacy, UserProfile } from '../../shared/types';
import { Avatar } from '../ui/Common';

export function ProfileTab() {
  const { user, setAuthenticatedUser, notify } = useApp();
  const [fullName, setFullName] = useState(user?.fullName || '');
  const [college, setCollege] = useState(user?.college || '');
  const [course, setCourse] = useState(user?.course || '');
  const [semester, setSemester] = useState(user?.semester || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [teachSkills, setTeachSkills] = useState<string[]>(user?.teachSkills || []);
  const [learnSkills, setLearnSkills] = useState<string[]>(user?.learnSkills || []);
  const [customTeach, setCustomTeach] = useState('');
  const [customLearn, setCustomLearn] = useState('');
  const [busy, setBusy] = useState(false);

  if (!user) return null;

  const toggleSkill = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, skill: string) => {
    setList((prev) => (prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !college.trim() || !course.trim()) {
      notify('error', 'Name, college, and course are required.');
      return;
    }
    setBusy(true);
    try {
      const res = await apiFetch<{ user: UserProfile }>('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({
          fullName: fullName.trim(),
          college: college.trim(),
          course: course.trim(),
          semester: semester.trim(),
          bio: bio.trim(),
          teachSkills,
          learnSkills,
        }),
      });
      setAuthenticatedUser(res.user);
      notify('success', 'Student profile saved.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">My Student Profile</h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
          Keep your academic details and teach/learn interests updated for better peer matches.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] overflow-hidden shadow-xs"
      >
        <div className="h-1.5 w-full bg-gradient-to-r from-[#2563EB] via-[#7C3AED] to-[#F97316]" />
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-4 pb-5 border-b border-[#DCE3F4] dark:border-[#26355C]">
            <Avatar name={fullName || user.fullName} size="lg" />
            <div>
              <p className="text-base font-display font-bold">{fullName || user.fullName}</p>
              <p className="text-xs text-[#475569] dark:text-[#94A3B8]">{user.email}</p>
              <p className="mt-1 text-xs font-mono font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                Profile Completion: {user.profileCompletion}%
              </p>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">College / University</label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Course / Major</label>
              <input
                type="text"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Current Semester / Year</label>
              <input
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Short Bio</label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Share your learning goals and favorite student projects..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>

          {/* Skills I Can Teach */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold">Skills I Can Teach</label>
            <div className="flex flex-wrap gap-2">
              {Array.from(new Set([...ONBOARDING_SKILLS, ...teachSkills])).map((sk) => {
                const selected = teachSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkill(teachSkills, setTeachSkills, sk)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                      selected
                        ? 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] border-[#2563EB] text-white shadow-xs'
                        : 'border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 max-w-sm">
              <input
                type="text"
                value={customTeach}
                onChange={(e) => setCustomTeach(e.target.value)}
                placeholder="Add custom teaching skill..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!customTeach.trim()) return;
                  if (!teachSkills.includes(customTeach.trim())) {
                    setTeachSkills((prev) => [...prev, customTeach.trim()]);
                  }
                  setCustomTeach('');
                }}
                className="px-3 py-1.5 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Skills I Want to Learn */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold">Skills I Want to Learn</label>
            <div className="flex flex-wrap gap-2">
              {Array.from(new Set([...ONBOARDING_SKILLS, ...learnSkills])).map((sk) => {
                const selected = learnSkills.includes(sk);
                return (
                  <button
                    key={sk}
                    type="button"
                    onClick={() => toggleSkill(learnSkills, setLearnSkills, sk)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer transition-all ${
                      selected
                        ? 'bg-gradient-to-r from-[#F97316] to-[#EC4899] border-[#F97316] text-white shadow-xs'
                        : 'border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8]'
                    }`}
                  >
                    {sk}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 max-w-sm">
              <input
                type="text"
                value={customLearn}
                onChange={(e) => setCustomLearn(e.target.value)}
                placeholder="Add custom learning goal..."
                className="flex-1 px-3 py-1.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  if (!customLearn.trim()) return;
                  if (!learnSkills.includes(customLearn.trim())) {
                    setLearnSkills((prev) => [...prev, customLearn.trim()]);
                  }
                  setCustomLearn('');
                }}
                className="px-3 py-1.5 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-[#DCE3F4] dark:border-[#26355C] flex justify-end">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Save className="w-4 h-4" />
              {busy ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export function SettingsTab() {
  const { user, setAuthenticatedUser, theme, toggleTheme, notify } = useApp();
  const [privacy, setPrivacy] = useState<UserPrivacy>(
    user?.privacy || {
      showEmail: false,
      showCollege: true,
      showBio: true,
      showConnections: true,
      showProgress: true,
    }
  );
  const [savingPrivacy, setSavingPrivacy] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  if (!user) return null;

  const toggleField = async (key: keyof UserPrivacy) => {
    const next = { ...privacy, [key]: !privacy[key] };
    setPrivacy(next);
    setSavingPrivacy(true);
    try {
      const res = await apiFetch<{ user: UserProfile }>('/api/auth/privacy', {
        method: 'PUT',
        body: JSON.stringify(next),
      });
      setAuthenticatedUser(res.user);
      notify('success', 'Privacy preferences updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to save privacy settings.');
    } finally {
      setSavingPrivacy(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      notify('error', 'New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('error', 'New passwords do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await apiFetch('/api/auth/password', {
        method: 'PUT',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      notify('success', 'Password updated securely.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to update password.');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold tracking-tight">Account & Privacy Settings</h1>
        <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
          Control theme appearance, public profile visibility, and account credentials.
        </p>
      </div>

      {/* Appearance */}
      <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 flex items-center justify-between gap-4 shadow-xs">
        <div>
          <h2 className="text-base font-display font-bold">Studio Theme</h2>
          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Switch between Cool Studio light canvas and Deep Sapphire dark canvas.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] bg-[#F5F7FF] dark:bg-[#090E1C] text-xs font-semibold hover:border-[#2563EB] cursor-pointer"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          {theme === 'light' ? 'Switch to Dark' : 'Switch to Light'}
        </button>
      </div>

      {/* Privacy Toggles */}
      <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-display font-bold">Profile Visibility Controls</h2>
          {savingPrivacy && <span className="text-xs text-[#2563EB]">Saving...</span>}
        </div>
        {(
          [
            ['showCollege', 'Show College & Department on peer cards'],
            ['showBio', 'Show Student Bio to learning partners'],
            ['showEmail', 'Show Email Address to connected partners'],
            ['showConnections', 'Allow peers to see mutual connection status'],
            ['showProgress', 'Share completed session badges publicly'],
          ] as Array<[keyof UserPrivacy, string]>
        ).map(([key, label]) => (
          <label
            key={key}
            className="flex items-center justify-between gap-4 py-2.5 border-b last:border-b-0 border-[#DCE3F4] dark:border-[#26355C] cursor-pointer"
          >
            <span className="text-sm">{label}</span>
            <input
              type="checkbox"
              checked={privacy[key]}
              onChange={() => void toggleField(key)}
              className="w-4 h-4 accent-[#2563EB] cursor-pointer"
            />
          </label>
        ))}
      </div>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#2563EB] dark:text-[#60A5FA]" />
          <h2 className="text-base font-display font-bold">Update Password</h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <input
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="Current password"
            className="px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm"
          />
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (8+ chars)"
            className="px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs sm:text-sm"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPassword}
            className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
          >
            {savingPassword ? 'Updating...' : 'Change Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
