import React, { useEffect, useState } from 'react';
import { db, collection, getDocs, query, orderBy, limit, OperationType, handleFirestoreError, addDoc, Timestamp, auth } from '../firebase';
import { Video } from '../types';
import { VideoCard } from '../components/VideoCard';
import { Loader2, AlertCircle, Database, Youtube } from 'lucide-react';
import { getTrendingVideos } from '../services/youtubeService';

export function Home() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [source, setSource] = useState<'firestore' | 'youtube'>('firestore');
  const user = auth.currentUser;

  const fetchVideos = async () => {
    setLoading(true);
    try {
      // Try fetching from YouTube first if API key is present
      const youtubeVideos = await getTrendingVideos(20);
      if (youtubeVideos.length > 0) {
        setVideos(youtubeVideos);
        setSource('youtube');
      } else {
        // Fallback to Firestore
        const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'), limit(20));
        const querySnapshot = await getDocs(q);
        const videoData = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Video[];
        setVideos(videoData);
        setSource('firestore');
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'videos');
      setError('Failed to load videos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  const seedData = async () => {
    if (!user) {
      alert('Please sign in to seed sample data.');
      return;
    }
    setSeeding(true);
    try {
      const sampleVideos = [
        {
          title: "The Future of AI: Gemini 3.1 Pro",
          description: "Exploring the latest advancements in large language models and how they are changing the world of development.",
          thumbnailUrl: "https://picsum.photos/seed/ai/1280/720",
          videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
          authorId: "system",
          authorName: "Tech Insights",
          authorPhoto: "https://picsum.photos/seed/tech/48/48",
          views: 1250000,
          likes: 45000,
          createdAt: Timestamp.now(),
          tags: ["AI", "Tech", "Future"]
        },
        {
          title: "Relaxing Lo-Fi Beats for Coding",
          description: "A 24/7 stream of the best lo-fi beats to help you focus and stay productive while coding your next big project.",
          thumbnailUrl: "https://picsum.photos/seed/lofi/1280/720",
          videoUrl: "https://www.youtube.com/watch?v=jfKfPfyJRdk",
          authorId: "system",
          authorName: "Lofi Girl",
          authorPhoto: "https://picsum.photos/seed/girl/48/48",
          views: 8900000,
          likes: 230000,
          createdAt: Timestamp.now(),
          tags: ["Music", "Coding", "Focus"]
        },
        {
          title: "10 Tips for Better React Performance",
          description: "Learn how to optimize your React applications with these 10 essential tips and tricks for high-performance web apps.",
          thumbnailUrl: "https://picsum.photos/seed/react/1280/720",
          videoUrl: "https://www.youtube.com/watch?v=w7ejDZ8SWv8",
          authorId: "system",
          authorName: "React Master",
          authorPhoto: "https://picsum.photos/seed/master/48/48",
          views: 450000,
          likes: 12000,
          createdAt: Timestamp.now(),
          tags: ["React", "JavaScript", "WebDev"]
        }
      ];

      for (const video of sampleVideos) {
        await addDoc(collection(db, 'videos'), video);
      }
      await fetchVideos();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'videos');
      console.error('Seeding failed:', err);
    } finally {
      setSeeding(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-red-600" size={40} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-zinc-400 gap-4">
        <AlertCircle size={48} className="text-red-500" />
        <p>{error}</p>
      </div>
    );
  }

  if (videos.length === 0 && !loading && !error) {
    const hasKey = Boolean(process.env.YOUTUBE_API_KEY || (import.meta as any).env?.VITE_YOUTUBE_API_KEY);
    
    if (!hasKey) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-8 bg-zinc-900/50 rounded-3xl border border-zinc-800 max-w-2xl mx-auto">
          <Youtube size={64} className="text-red-600 mb-6" />
          <h2 className="text-2xl font-bold mb-4">YouTube API Key Required</h2>
          <p className="text-zinc-400 mb-8">
            To see real YouTube content, you need to add your API key to the application secrets.
          </p>
          
          <div className="text-left bg-zinc-950 p-6 rounded-2xl border border-zinc-800 w-full mb-8">
            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-wider">Setup Instructions</h3>
            <ol className="flex flex-col gap-4 text-sm text-zinc-300">
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center font-bold text-xs">1</span>
                <span>Get an API key from the <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener" className="text-blue-400 hover:underline">Google Cloud Console</a>.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center font-bold text-xs">2</span>
                <span>Open <b>Settings</b> (⚙️ gear icon, top-right corner) → <b>Secrets</b>.</span>
              </li>
              <li className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-red-600/20 text-red-500 flex items-center justify-center font-bold text-xs">3</span>
                <span>Add <code>YOUTUBE_API_KEY</code> as the secret name and paste your key.</span>
              </li>
            </ol>
          </div>
          
          <button 
            onClick={seedData}
            disabled={seeding}
            className="flex items-center gap-2 px-8 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-full text-white transition-all disabled:opacity-50 font-bold"
          >
            {seeding ? <Loader2 size={18} className="animate-spin" /> : <Database size={18} />}
            <span>{seeding ? 'Seeding...' : 'Use Sample Data Instead'}</span>
          </button>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-zinc-400 gap-6">
        <div className="text-center">
          <p className="text-lg font-medium">No videos found.</p>
          <p className="text-sm">Be the first to upload a video!</p>
        </div>
        <button 
          onClick={seedData}
          disabled={seeding}
          className="flex items-center gap-2 px-6 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-full text-white transition-colors disabled:opacity-50"
        >
          {seeding ? <Loader2 size={18} className="animate-spin" /> : <Database size={18} />}
          <span>{seeding ? 'Seeding...' : 'Seed Sample Data'}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {source === 'youtube' ? (
            <Youtube className="text-red-600" size={24} />
          ) : (
            <Database className="text-zinc-500" size={24} />
          )}
          <h1 className="text-xl font-bold">
            {source === 'youtube' ? 'Trending on YouTube' : 'Recent Uploads'}
          </h1>
        </div>
        {source === 'youtube' && (
          <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-1 rounded-full">
            Real-time Data
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} />
        ))}
      </div>
    </div>
  );
}
