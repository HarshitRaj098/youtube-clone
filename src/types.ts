import { Timestamp } from './firebase';

export { Timestamp };

export interface User {
  uid: string;
  displayName: string;
  photoURL: string;
  email: string;
  createdAt: Timestamp;
}

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  views: number;
  likes: number;
  createdAt: Timestamp;
  tags?: string[];
}

export interface Comment {
  id: string;
  videoId: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  text: string;
  createdAt: Timestamp;
}

export interface Like {
  videoId: string;
  userId: string;
  createdAt: Timestamp;
}
