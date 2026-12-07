import React, { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Flag, Heart, MessageCircle, Plus, Send, Trash2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../lib/api';
import { POST_CATEGORIES } from '../../shared/constants';
import type { CommunityPost } from '../../shared/types';
import { Avatar, Modal } from '../ui/Common';
import { SpotlightCard } from '../ui/MotionPrimitives';

export function CommunityTab() {
  const { user, notify, confirmDialog } = useApp();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  const [newPostOpen, setNewPostOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [postCategory, setPostCategory] = useState(POST_CATEGORIES[0]);
  const [content, setContent] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [busy, setBusy] = useState(false);

  const [commentText, setCommentText] = useState<Record<number, string>>({});
  const [reportPost, setReportPost] = useState<CommunityPost | null>(null);
  const [reportReason, setReportReason] = useState('');

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const q = category !== 'All' ? `?category=${encodeURIComponent(category)}` : '';
      const res = await apiFetch<{ posts: CommunityPost[] }>(`/api/community/posts${q}`);
      setPosts(res.posts);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load community feed.');
    } finally {
      setLoading(false);
    }
  }, [category, notify]);

  useEffect(() => {
    void loadPosts();
  }, [loadPosts]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      notify('error', 'Please provide a post title and content.');
      return;
    }
    setBusy(true);
    try {
      await apiFetch('/api/community/posts', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          category: postCategory,
          content: content.trim(),
          resourceUrl: resourceUrl.trim(),
        }),
      });
      notify('success', 'Post published to the student community.');
      setTitle('');
      setContent('');
      setResourceUrl('');
      setNewPostOpen(false);
      await loadPosts();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to publish post.');
    } finally {
      setBusy(false);
    }
  };

  const toggleLike = async (postId: number) => {
    try {
      const res = await apiFetch<{ liked: boolean; likesCount: number }>(`/api/community/posts/${postId}/like`, {
        method: 'POST',
      });
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, likedByMe: res.liked, likesCount: res.likesCount } : p))
      );
    } catch {
      // ignore
    }
  };

  const addComment = async (postId: number) => {
    const text = (commentText[postId] || '').trim();
    if (!text) return;
    try {
      const res = await apiFetch<{ comment: CommunityPost['comments'][number] }>(
        `/api/community/posts/${postId}/comments`,
        {
          method: 'POST',
          body: JSON.stringify({ content: text }),
        }
      );
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, comments: [...p.comments, res.comment] } : p))
      );
      setCommentText((prev) => ({ ...prev, [postId]: '' }));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to add comment.');
    }
  };

  const deletePost = (post: CommunityPost) => {
    confirmDialog({
      title: 'Delete Community Post',
      message: `Remove "${post.title}" from the community feed?`,
      confirmLabel: 'Delete',
      destructive: true,
      onConfirm: async () => {
        await apiFetch(`/api/community/posts/${post.id}`, { method: 'DELETE' });
        setPosts((prev) => prev.filter((p) => p.id !== post.id));
        notify('success', 'Post removed.');
      },
    });
  };

  const submitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportPost || !reportReason.trim()) return;
    try {
      await apiFetch('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          targetType: 'post',
          targetId: reportPost.id,
          reason: reportReason.trim(),
        }),
      });
      notify('success', 'Report submitted to campus moderators.');
      setReportPost(null);
      setReportReason('');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to submit report.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold tracking-tight">Student Community Feed</h1>
          <p className="mt-1 text-sm text-[#475569] dark:text-[#94A3B8]">
            Share study notes, learning questions, project showcases, and meetup invites.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewPostOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold shadow-sm shadow-[#2563EB]/20 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          New Post
        </button>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {['All', ...POST_CATEGORIES].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer whitespace-nowrap ${
              category === cat
                ? 'bg-gradient-to-r from-[#2563EB] to-[#7C3AED] border-[#2563EB] text-white shadow-xs'
                : 'bg-white dark:bg-[#11192E] border-[#DCE3F4] dark:border-[#26355C] text-[#475569] dark:text-[#94A3B8] hover:border-[#2563EB]/50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Posts Feed */}
      {loading ? (
        <div className="space-y-4">
          {[0, 1].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] animate-pulse" />
          ))}
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-8 text-center">
          <p className="text-sm text-[#475569] dark:text-[#94A3B8]">No posts in this category yet.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {posts.map((post) => (
            <SpotlightCard
              key={post.id}
              className="rounded-2xl bg-white dark:bg-[#11192E] border border-[#DCE3F4] dark:border-[#26355C] p-5 sm:p-6 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={post.authorName} size="md" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate">{post.authorName}</p>
                    <p className="text-xs text-[#475569] dark:text-[#94A3B8] truncate">
                      {post.authorCourse} · <span className="font-semibold text-[#7C3AED] dark:text-[#A78BFA]">{post.category}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {post.authorId === user?.id ? (
                    <button
                      type="button"
                      onClick={() => deletePost(post)}
                      aria-label="Delete post"
                      className="p-2 rounded-lg text-[#475569] hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setReportPost(post)}
                      aria-label="Report post"
                      className="p-2 rounded-lg text-[#475569] hover:text-[#EA580C] cursor-pointer"
                    >
                      <Flag className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <h3 className="mt-4 text-lg font-display font-bold">{post.title}</h3>
              <p className="mt-1.5 text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed whitespace-pre-line">
                {post.content}
              </p>

              {post.resourceUrl && (
                <a
                  href={post.resourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Shared Resource Link
                </a>
              )}

              {/* Actions */}
              <div className="mt-4 pt-3 border-t border-[#DCE3F4] dark:border-[#26355C] flex items-center gap-5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => void toggleLike(post.id)}
                  className={`inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    post.likedByMe
                      ? 'text-[#EC4899] dark:text-[#F472B6]'
                      : 'text-[#475569] dark:text-[#94A3B8] hover:text-[#EC4899]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-current' : ''}`} />
                  <span className="font-mono tabular-nums">{post.likesCount}</span>
                </button>
                <span className="inline-flex items-center gap-1.5 text-[#475569] dark:text-[#94A3B8]">
                  <MessageCircle className="w-4 h-4" />
                  <span className="font-mono tabular-nums">{post.comments.length}</span> comments
                </span>
              </div>

              {/* Comments */}
              {post.comments.length > 0 && (
                <div className="mt-4 space-y-2.5 pl-3 border-l border-[#DCE3F4] dark:border-[#26355C]">
                  {post.comments.map((c) => (
                    <div key={c.id} className="text-xs">
                      <span className="font-bold">{c.authorName}</span>{' '}
                      <span className="text-[#475569] dark:text-[#94A3B8]">({c.authorCourse}): </span>
                      <span>{c.content}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Comment */}
              <div className="mt-4 flex items-center gap-2">
                <input
                  type="text"
                  value={commentText[post.id] || ''}
                  onChange={(e) => setCommentText((prev) => ({ ...prev, [post.id]: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      void addComment(post.id);
                    }
                  }}
                  placeholder="Write a helpful reply..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-xs focus:outline-none focus:border-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => void addComment(post.id)}
                  aria-label="Send reply"
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:opacity-95 text-white text-xs font-semibold cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </SpotlightCard>
          ))}
        </div>
      )}

      {/* Create Post Modal */}
      <Modal open={newPostOpen} onClose={() => setNewPostOpen(false)} title="Share with Community">
        <form onSubmit={handleCreatePost} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Topic Category</label>
            <select
              value={postCategory}
              onChange={(e) => setPostCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            >
              {POST_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Headline *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Free Figma Auto-Layout Starter Kit for Student Hackathons"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Content *</label>
            <textarea
              rows={4}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Share tips, ask a question, or invite students to collaborate..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Optional Resource URL</label>
            <input
              type="url"
              value={resourceUrl}
              onChange={(e) => setResourceUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setNewPostOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              {busy ? 'Publishing...' : 'Publish Post'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Modal */}
      <Modal open={Boolean(reportPost)} onClose={() => setReportPost(null)} title="Report Community Post">
        <form onSubmit={submitReport} className="space-y-4">
          <p className="text-xs text-[#475569] dark:text-[#94A3B8]">
            Reporting &ldquo;{reportPost?.title}&rdquo; for moderator review.
          </p>
          <textarea
            rows={3}
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            placeholder="Describe why this post violates community guidelines..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F7FF] dark:bg-[#090E1C] border border-[#DCE3F4] dark:border-[#26355C] text-sm"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReportPost(null)}
              className="px-4 py-2 rounded-xl border border-[#DCE3F4] dark:border-[#26355C] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#F97316] to-[#EC4899] text-white text-xs font-semibold cursor-pointer"
            >
              Submit Report
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
