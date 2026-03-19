import { Video, Timestamp } from '../types';

const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || (import.meta as any).env?.VITE_YOUTUBE_API_KEY || '';
const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3';

export interface YouTubeVideo {
  id: { videoId: string } | string;
  snippet: {
    title: string;
    description: string;
    thumbnails: {
      high: { url: string };
    };
    channelTitle: string;
    publishedAt: string;
  };
  statistics?: {
    viewCount: string;
    likeCount: string;
  };
}

export async function searchYouTube(query: string, maxResults = 12): Promise<Video[]> {
  if (!YOUTUBE_API_KEY) {
    console.warn('YouTube API Key is missing. Please add VITE_YOUTUBE_API_KEY to your secrets.');
    return [];
  }

  try {
    const response = await fetch(
      `${YOUTUBE_API_URL}/search?part=snippet&q=${encodeURIComponent(
        query
      )}&maxResults=${maxResults}&type=video&key=${YOUTUBE_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.statusText}`);
    }

    const data = await response.json();
    const videoIds = data.items.map((item: any) => item.id.videoId).join(',');

    // Fetch statistics for these videos
    const statsResponse = await fetch(
      `${YOUTUBE_API_URL}/videos?part=snippet,statistics&id=${videoIds}&key=${YOUTUBE_API_KEY}`
    );
    const statsData = await statsResponse.json();

    return statsData.items.map((item: YouTubeVideo) => {
      const videoId = typeof item.id === 'string' ? item.id : (item.id as any).videoId;
      return {
        id: videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnailUrl: item.snippet.thumbnails.high.url,
        videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
        authorId: 'youtube',
        authorName: item.snippet.channelTitle,
        authorPhoto: `https://picsum.photos/seed/${item.snippet.channelTitle}/48/48`,
        views: parseInt(item.statistics?.viewCount || '0'),
        likes: parseInt(item.statistics?.likeCount || '0'),
        createdAt: Timestamp.fromDate(new Date(item.snippet.publishedAt)),
        tags: []
      };
    });
  } catch (error) {
    console.error('Error fetching from YouTube:', error);
    return [];
  }
}

export async function getTrendingVideos(maxResults = 12): Promise<Video[]> {
  if (!YOUTUBE_API_KEY) {
    console.warn('YouTube API Key is missing. Please add VITE_YOUTUBE_API_KEY to your secrets.');
    return [];
  }

  try {
    const response = await fetch(
      `${YOUTUBE_API_URL}/videos?part=snippet,statistics&chart=mostPopular&maxResults=${maxResults}&regionCode=US&key=${YOUTUBE_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.statusText}`);
    }

    const data = await response.json();
    return data.items.map((item: YouTubeVideo) => {
      const videoId = typeof item.id === 'string' ? item.id : (item.id as any).videoId;
      return {
        id: videoId,
        title: item.snippet.title,
        description: item.snippet.description,
        thumbnailUrl: item.snippet.thumbnails.high.url,
        videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
        authorId: 'youtube',
        authorName: item.snippet.channelTitle,
        authorPhoto: `https://picsum.photos/seed/${item.snippet.channelTitle}/48/48`,
        views: parseInt(item.statistics?.viewCount || '0'),
        likes: parseInt(item.statistics?.likeCount || '0'),
        createdAt: Timestamp.fromDate(new Date(item.snippet.publishedAt)),
        tags: []
      };
    });
  } catch (error) {
    console.error('Error fetching trending from YouTube:', error);
    return [];
  }
}

export async function getVideoDetails(videoId: string): Promise<Video | null> {
  if (!YOUTUBE_API_KEY) return null;

  try {
    const response = await fetch(
      `${YOUTUBE_API_URL}/videos?part=snippet,statistics&id=${videoId}&key=${YOUTUBE_API_KEY}`
    );

    if (!response.ok) {
      throw new Error(`YouTube API error: ${response.statusText}`);
    }

    const data = await response.json();
    if (data.items.length === 0) return null;

    const item: YouTubeVideo = data.items[0];
    return {
      id: videoId,
      title: item.snippet.title,
      description: item.snippet.description,
      thumbnailUrl: item.snippet.thumbnails.high.url,
      videoUrl: `https://www.youtube.com/watch?v=${videoId}`,
      authorId: 'youtube',
      authorName: item.snippet.channelTitle,
      authorPhoto: `https://picsum.photos/seed/${item.snippet.channelTitle}/48/48`,
      views: parseInt(item.statistics?.viewCount || '0'),
      likes: parseInt(item.statistics?.likeCount || '0'),
      createdAt: Timestamp.fromDate(new Date(item.snippet.publishedAt)),
      tags: []
    };
  } catch (error) {
    console.error('Error fetching video details from YouTube:', error);
    return null;
  }
}
