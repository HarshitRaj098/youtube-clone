import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { db, collection, getDocs, query, orderBy, OperationType, handleFirestoreError } from '../firebase';
import { Video } from '../types';
import { VideoCard } from '../components/VideoCard';
import { Loader2, Search as SearchIcon, AlertCircle } from 'lucide-react';
import { searchYouTube } from '../services/youtubeService';

export function Search() {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        // Try fetching from YouTube first if API key is present
        const youtubeVideos = await searchYouTube(queryParam, 20);
        
        if (youtubeVideos.length > 0) {
          setVideos(youtubeVideos);
        } else {
          // Fallback to Firestore
          // Firestore doesn't support full-text search natively without third-party services like Algolia.
          // For this clone, we'll fetch all and filter client-side (not ideal for production, but works for a demo).
          const q = query(collection(db, 'videos'), orderBy('createdAt', 'desc'));
          const querySnapshot = await getDocs(q);
          const videoData = querySnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          })) as Video[];
          
          const filtered = videoData.filter(v => 
            v.title.toLowerCase().includes(queryParam.toLowerCase()) ||
            v.description.toLowerCase().includes(queryParam.toLowerCase()) ||
            v.authorName.toLowerCase().includes(queryParam.toLowerCase()) ||
            v.tags?.some(tag => tag.toLowerCase().includes(queryParam.toLowerCase()))
          );

          setVideos(filtered);
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'videos');
        setError('Failed to load search results.');
      } finally {
        setLoading(false);
      }
    };

    if (queryParam) {
      fetchVideos();
    } else {
      setLoading(false);
    }
  }, [queryParam]);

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

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
        <SearchIcon size={24} className="text-zinc-500" />
        <h1 className="text-xl font-bold">Search results for "{queryParam}"</h1>
        <span className="text-zinc-500 text-sm">({videos.length} results)</span>
      </div>

      {videos.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-zinc-500 gap-2">
          <p className="text-lg font-medium">No results found.</p>
          <p className="text-sm">Try different keywords or check your spelling.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-x-4 gap-y-8">
          {videos.map((video) => (
            <VideoCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </div>
  );
}
