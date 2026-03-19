import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db, doc, getDoc, updateDoc, increment, setDoc, deleteDoc, onSnapshot, collection, query, orderBy, limit, OperationType, handleFirestoreError, auth } from '../firebase';
import { Video, Comment, Like } from '../types';
import { formatDistanceToNow } from 'date-fns';
import { ThumbsUp, Share2, MoreHorizontal, CheckCircle2, Loader2, AlertCircle, MessageSquare } from 'lucide-react';
import { CommentSection } from '../components/CommentSection';
import { getVideoDetails } from '../services/youtubeService';

export function VideoDetails() {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const user = auth.currentUser;

  const getEmbedUrl = (url: string) => {
    if (url.includes('youtube.com/watch?v=')) {
      return url.replace('watch?v=', 'embed/');
    }
    if (url.includes('youtu.be/')) {
      return url.replace('youtu.be/', 'youtube.com/embed/');
    }
    return url;
  };

  useEffect(() => {
    if (!id) return;

    const fetchVideo = async () => {
      setLoading(true);
      try {
        // Try Firestore first
        const docRef = doc(db, 'videos', id);
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
          setVideo({ id: docSnap.id, ...docSnap.data() } as Video);
          // Increment views in Firestore
          await updateDoc(docRef, { views: increment(1) });
        } else {
          // Try YouTube
          const youtubeVideo = await getVideoDetails(id);
          if (youtubeVideo) {
            setVideo(youtubeVideo);
          } else {
            setError('Video not found.');
          }
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `videos/${id}`);
        setError('Failed to load video.');
      } finally {
        setLoading(false);
      }
    };

    fetchVideo();

    // Check if user liked the video (works for both Firestore and YouTube videos)
    if (user && id) {
      const likeId = `${user.uid}_${id}`;
      const likeRef = doc(db, 'likes', likeId);
      const unsubscribe = onSnapshot(likeRef, (doc) => {
        setIsLiked(doc.exists());
      });
      return () => unsubscribe();
    }
  }, [id, user]);

  const handleLike = async () => {
    if (!user || !id || !video) return;

    const likeId = `${user.uid}_${id}`;
    const likeRef = doc(db, 'likes', likeId);
    
    // For YouTube videos, we don't necessarily have a 'likes' count in Firestore to increment
    // unless we create a shadow document for it.
    // For now, let's just update the local state and Firestore 'likes' collection.
    const videoRef = doc(db, 'videos', id);

    try {
      if (isLiked) {
        await deleteDoc(likeRef);
        // Only try to update video doc if it exists in Firestore
        const videoSnap = await getDoc(videoRef);
        if (videoSnap.exists()) {
          await updateDoc(videoRef, { likes: increment(-1) });
        }
      } else {
        await setDoc(likeRef, {
          userId: user.uid,
          videoId: id,
          createdAt: new Date()
        });
        const videoSnap = await getDoc(videoRef);
        if (videoSnap.exists()) {
          await updateDoc(videoRef, { likes: increment(1) });
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `likes/${likeId}`);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[80vh]">
        <Loader2 className="animate-spin text-red-600" size={48} />
      </div>
    );
  }

  if (error || !video) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] text-zinc-400 gap-4">
        <AlertCircle size={64} className="text-red-500" />
        <p className="text-xl font-medium">{error || 'Video not found.'}</p>
        <Link to="/" className="text-blue-400 hover:underline">Go back home</Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-[1700px] mx-auto">
      <div className="flex-1">
        <div className="aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
          <iframe
            src={getEmbedUrl(video.videoUrl)}
            title={video.title}
            className="w-full h-full border-none"
            allowFullScreen
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          />
        </div>

        <div className="mt-4 flex flex-col gap-4">
          <h1 className="text-xl font-bold line-clamp-2 leading-tight">{video.title}</h1>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <img
                src={video.authorPhoto || `https://picsum.photos/seed/${video.authorId}/48/48`}
                alt={video.authorName}
                className="w-10 h-10 rounded-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="flex flex-col">
                <div className="flex items-center gap-1 font-bold text-white">
                  <span>{video.authorName}</span>
                  <CheckCircle2 size={14} fill="currentColor" className="text-zinc-500" />
                </div>
                <span className="text-xs text-zinc-400">1.2M subscribers</span>
              </div>
              <button className="ml-4 px-4 py-2 bg-white text-black rounded-full text-sm font-bold hover:bg-zinc-200 transition-colors">
                Subscribe
              </button>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center bg-zinc-800 rounded-full overflow-hidden">
                <button 
                  onClick={handleLike}
                  className={`flex items-center gap-2 px-4 py-2 hover:bg-zinc-700 transition-colors border-r border-zinc-700 ${isLiked ? 'text-blue-400' : 'text-white'}`}
                >
                  <ThumbsUp size={18} fill={isLiked ? "currentColor" : "none"} />
                  <span className="text-sm font-bold">{video.likes.toLocaleString()}</span>
                </button>
                <button className="px-4 py-2 hover:bg-zinc-700 transition-colors">
                  <ThumbsUp size={18} className="rotate-180" />
                </button>
              </div>
              <button className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-full text-sm font-bold transition-colors">
                <Share2 size={18} />
                <span>Share</span>
              </button>
              <button className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-full transition-colors">
                <MoreHorizontal size={18} />
              </button>
            </div>
          </div>

          <div className="bg-zinc-800/50 p-4 rounded-xl text-sm leading-relaxed">
            <div className="flex items-center gap-2 font-bold mb-1">
              <span>{video.views.toLocaleString()} views</span>
              <span>{formatDistanceToNow(video.createdAt.toDate(), { addSuffix: true })}</span>
            </div>
            <p className="whitespace-pre-wrap text-zinc-200">{video.description}</p>
            {video.tags && video.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {video.tags.map(tag => (
                  <span key={tag} className="text-blue-400 hover:underline cursor-pointer">#{tag}</span>
                ))}
              </div>
            )}
          </div>

          <CommentSection videoId={video.id} />
        </div>
      </div>

      <div className="lg:w-[400px] flex flex-col gap-4">
        <h3 className="font-bold text-lg mb-2">Related Videos</h3>
        <p className="text-zinc-500 text-sm italic">Coming soon: Personalized recommendations based on your history.</p>
        <div className="flex flex-col gap-4">
          {/* Placeholder for related videos */}
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="flex gap-2 group cursor-pointer">
              <div className="w-40 aspect-video bg-zinc-900 rounded-lg overflow-hidden flex-shrink-0">
                <img src={`https://picsum.photos/seed/rel${i}/160/90`} alt="" className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col gap-1">
                <h4 className="text-sm font-bold line-clamp-2 leading-tight group-hover:text-blue-400">Amazing Video {i}</h4>
                <span className="text-xs text-zinc-400">Channel Name</span>
                <span className="text-xs text-zinc-400">100K views • 2 days ago</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
