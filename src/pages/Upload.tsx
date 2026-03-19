import React, { useState } from 'react';
import { db, collection, addDoc, OperationType, handleFirestoreError, auth, Timestamp } from '../firebase';
import { useNavigate } from 'react-router-dom';
import { Upload as UploadIcon, X, CheckCircle2, Loader2, AlertCircle, Info } from 'lucide-react';

export function Upload() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [tags, setTags] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const user = auth.currentUser;
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('You must be signed in to upload videos.');
      return;
    }

    if (!title.trim() || !thumbnailUrl.trim() || !videoUrl.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const videoData = {
        title: title.trim(),
        description: description.trim(),
        thumbnailUrl: thumbnailUrl.trim(),
        videoUrl: videoUrl.trim(),
        authorId: user.uid,
        authorName: user.displayName || 'Anonymous',
        authorPhoto: user.photoURL || '',
        views: 0,
        likes: 0,
        createdAt: Timestamp.now(),
        tags: tags.split(',').map(tag => tag.trim()).filter(tag => tag !== '')
      };

      const docRef = await addDoc(collection(db, 'videos'), videoData);
      navigate(`/video/${docRef.id}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'videos');
      setError('Failed to upload video. Please check your inputs and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6 bg-zinc-900/50 rounded-3xl border border-zinc-800">
        <UploadIcon size={64} className="text-zinc-700 mb-4" />
        <h2 className="text-2xl font-bold mb-2">Sign in to upload</h2>
        <p className="text-zinc-400 mb-6 max-w-sm">Please sign in with your Google account to start sharing your videos with the world.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-zinc-900 p-8 rounded-3xl border border-zinc-800 shadow-2xl">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <UploadIcon size={24} className="text-red-600" />
          <span>Upload Video</span>
        </h1>
        <button 
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-zinc-800 rounded-full transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-center gap-3 text-red-500 text-sm">
            <AlertCircle size={18} />
            <p>{error}</p>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-zinc-400">Video Title *</label>
          <input
            type="text"
            placeholder="Give your video a catchy title"
            className="bg-zinc-800 border border-zinc-700 focus:border-blue-500 outline-none p-3 rounded-xl text-sm transition-colors"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={100}
            required
          />
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-zinc-400">Description</label>
          <textarea
            placeholder="Tell viewers about your video"
            className="bg-zinc-800 border border-zinc-700 focus:border-blue-500 outline-none p-3 rounded-xl text-sm transition-colors min-h-[120px] resize-none"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={5000}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-zinc-400">Video URL *</label>
            <input
              type="url"
              placeholder="YouTube URL or direct video link"
              className="bg-zinc-800 border border-zinc-700 focus:border-blue-500 outline-none p-3 rounded-xl text-sm transition-colors"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              required
            />
            <p className="text-[10px] text-zinc-500 flex items-center gap-1">
              <Info size={10} />
              <span>Supports YouTube links (e.g., https://www.youtube.com/watch?v=...)</span>
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-zinc-400">Thumbnail URL *</label>
            <input
              type="url"
              placeholder="Image URL for the thumbnail"
              className="bg-zinc-800 border border-zinc-700 focus:border-blue-500 outline-none p-3 rounded-xl text-sm transition-colors"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-sm font-bold text-zinc-400">Tags (comma separated)</label>
          <input
            type="text"
            placeholder="gaming, music, tutorial..."
            className="bg-zinc-800 border border-zinc-700 focus:border-blue-500 outline-none p-3 rounded-xl text-sm transition-colors"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
          />
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs text-zinc-500 max-w-md">
            By submitting your video, you agree to our Terms of Service and Community Guidelines.
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="px-8 py-3 bg-red-600 hover:bg-red-700 disabled:bg-zinc-800 disabled:text-zinc-500 rounded-full text-sm font-bold transition-all flex items-center gap-2 shadow-lg shadow-red-600/20"
          >
            {submitting ? <Loader2 size={18} className="animate-spin" /> : <CheckCircle2 size={18} />}
            <span>{submitting ? 'Uploading...' : 'Publish Video'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
