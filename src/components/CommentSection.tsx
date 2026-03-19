import React, { useState, useEffect } from 'react';
import { db, collection, addDoc, onSnapshot, query, orderBy, limit, OperationType, handleFirestoreError, auth, Timestamp } from '../firebase';
import { Comment } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { Send, MessageSquare, Loader2, ThumbsUp } from 'lucide-react';

interface CommentSectionProps {
  videoId: string;
}

export function CommentSection({ videoId }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const user = auth.currentUser;

  useEffect(() => {
    const q = query(
      collection(db, 'videos', videoId, 'comments'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const commentData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Comment[];
      setComments(commentData);
      setLoading(false);
    }, (err) => {
      handleFirestoreError(err, OperationType.LIST, `videos/${videoId}/comments`);
    });

    return () => unsubscribe();
  }, [videoId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim() || submitting) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'videos', videoId, 'comments'), {
        videoId,
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous',
        authorPhoto: user.photoURL || '',
        text: newComment.trim(),
        createdAt: Timestamp.now()
      });
      setNewComment('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `videos/${videoId}/comments`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-8 flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <h3 className="text-xl font-bold">{comments.length} Comments</h3>
      </div>

      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-4 items-start">
          <img
            src={user.photoURL || ''}
            alt={user.displayName || ''}
            className="w-10 h-10 rounded-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="flex-1 flex flex-col gap-2">
            <input
              type="text"
              placeholder="Add a comment..."
              className="bg-transparent border-b border-zinc-700 focus:border-white outline-none py-1 text-sm transition-colors"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNewComment('')}
                className="px-4 py-2 hover:bg-zinc-800 rounded-full text-sm font-bold transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!newComment.trim() || submitting}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-800 disabled:text-zinc-500 rounded-full text-sm font-bold transition-colors flex items-center gap-2"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
                <span>Comment</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        <div className="bg-zinc-900 p-4 rounded-xl text-center">
          <p className="text-zinc-400 text-sm">Please sign in to join the conversation.</p>
        </div>
      )}

      <div className="flex flex-col gap-6">
        {loading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="animate-spin text-zinc-500" size={24} />
          </div>
        ) : comments.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-zinc-500 gap-2">
            <MessageSquare size={32} />
            <p className="text-sm">No comments yet. Be the first to share your thoughts!</p>
          </div>
        ) : (
          comments.map((comment) => (
            <div key={comment.id} className="flex gap-4">
              <img
                src={comment.authorPhoto || `https://picsum.photos/seed/${comment.authorId}/40/40`}
                alt={comment.authorName}
                className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-white">@{comment.authorName.replace(/\s+/g, '').toLowerCase()}</span>
                  <span className="text-xs text-zinc-500">{formatDistanceToNow(comment.createdAt.toDate(), { addSuffix: true })}</span>
                </div>
                <p className="text-sm text-zinc-200">{comment.text}</p>
                <div className="flex items-center gap-4 mt-1">
                  <button className="flex items-center gap-1 text-zinc-500 hover:text-white transition-colors">
                    <ThumbsUp size={14} />
                    <span className="text-xs">0</span>
                  </button>
                  <button className="text-xs font-bold text-zinc-500 hover:text-white transition-colors">Reply</button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
