import React from 'react';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { Video } from '../types';
import { CheckCircle2 } from 'lucide-react';

interface VideoCardProps {
  video: Video;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  return (
    <Link to={`/video/${video.id}`} className="flex flex-col gap-3 group">
      <div className="relative aspect-video rounded-xl overflow-hidden bg-zinc-900">
        <img
          src={video.thumbnailUrl}
          alt={video.title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
          referrerPolicy="no-referrer"
        />
        <div className="absolute bottom-2 right-2 bg-black/80 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
          12:34
        </div>
      </div>
      
      <div className="flex gap-3 px-1">
        <img
          src={video.authorPhoto || `https://picsum.photos/seed/${video.authorId}/40/40`}
          alt={video.authorName}
          className="w-9 h-9 rounded-full object-cover flex-shrink-0"
          referrerPolicy="no-referrer"
        />
        <div className="flex flex-col gap-1 overflow-hidden">
          <h3 className="text-sm font-semibold text-white line-clamp-2 leading-tight group-hover:text-blue-400 transition-colors">
            {video.title}
          </h3>
          <div className="flex flex-col text-xs text-zinc-400">
            <div className="flex items-center gap-1 hover:text-white transition-colors">
              <span>{video.authorName}</span>
              <CheckCircle2 size={12} fill="currentColor" className="text-zinc-500" />
            </div>
            <div className="flex items-center gap-1">
              <span>{video.views.toLocaleString()} views</span>
              <span className="text-[10px]">•</span>
              <span>{formatDistanceToNow(video.createdAt.toDate(), { addSuffix: true })}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
