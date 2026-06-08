export type BookStatus = 'to-read' | 'read';

export type Book = {
  id: string;
  title: string;
  author: string;
  status: BookStatus;
  rating?: number;
  addedAt: string;
};

export type PublicLists = {
  toRead: boolean;
  read: boolean;
};

export type UserCredentials = {
  email: string;
  password: string;
};

export type UserProfile = {
  id: string;
  name: string;
  handle: string;
  bio: string;
  publicLists: PublicLists;
  books: Book[];
  followers: string[];
  following: string[];
  credentials: UserCredentials;
};

export type LibraryState = {
  currentUserId: string | null;
  users: UserProfile[];
};

export const LIBRARY_STORAGE_KEY = 'book-planner-state-v1';

export const initialLibraryState: LibraryState = {
  currentUserId: null,
  users: [
    {
      id: 'user-1',
      name: 'Daria Nowak',
      handle: 'daria',
      bio: 'Czytam glownie reportaze i sf.',
      publicLists: { toRead: true, read: true },
      followers: ['user-2'],
      following: ['user-2', 'user-3'],
      credentials: { email: 'daria@example.com', password: 'password123' },
      books: [
        {
          id: 'book-1',
          title: 'Atomic Habits',
          author: 'James Clear',
          status: 'to-read',
          addedAt: '2026-05-01T09:00:00.000Z',
        },
        {
          id: 'book-2',
          title: 'Rok 1984',
          author: 'George Orwell',
          status: 'read',
          rating: 9,
          addedAt: '2026-04-10T09:00:00.000Z',
        },
      ],
    },
    {
      id: 'user-2',
      name: 'Marek Wrobel',
      handle: 'marek',
      bio: 'Fantastyka i klasyka.',
      publicLists: { toRead: true, read: true },
      followers: ['user-1'],
      following: [],
      credentials: { email: 'marek@example.com', password: 'password123' },
      books: [
        {
          id: 'book-3',
          title: 'Hobbit',
          author: 'J.R.R. Tolkien',
          status: 'read',
          rating: 8,
          addedAt: '2026-03-15T09:00:00.000Z',
        },
        {
          id: 'book-4',
          title: 'Clean Code',
          author: 'Robert C. Martin',
          status: 'to-read',
          addedAt: '2026-05-05T09:00:00.000Z',
        },
      ],
    },
    {
      id: 'user-3',
      name: 'Ola Zielinska',
      handle: 'ola',
      bio: 'Czytam non-fiction i psychologie.',
      publicLists: { toRead: true, read: false },
      followers: [],
      following: [],
      credentials: { email: 'ola@example.com', password: 'password123' },
      books: [
        {
          id: 'book-5',
          title: 'Mysl szybko, mysl wolno',
          author: 'Daniel Kahneman',
          status: 'read',
          rating: 10,
          addedAt: '2026-02-11T09:00:00.000Z',
        },
        {
          id: 'book-6',
          title: 'Sapiens',
          author: 'Yuval Noah Harari',
          status: 'to-read',
          addedAt: '2026-05-11T09:00:00.000Z',
        },
      ],
    },
  ],
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const isString = (value: unknown): value is string => typeof value === 'string';

const isBoolean = (value: unknown): value is boolean => typeof value === 'boolean';

const isBookStatus = (value: unknown): value is BookStatus =>
  value === 'to-read' || value === 'read';

const isRating = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= 1 && value <= 10;

const isBook = (value: unknown): value is Book => {
  if (!isRecord(value)) return false;
  if (!isString(value.id)) return false;
  if (!isString(value.title)) return false;
  if (!isString(value.author)) return false;
  if (!isBookStatus(value.status)) return false;
  if (!isString(value.addedAt)) return false;
  if (value.rating !== undefined && !isRating(value.rating)) return false;
  return true;
};

const isPublicLists = (value: unknown): value is PublicLists => {
  if (!isRecord(value)) return false;
  return isBoolean(value.toRead) && isBoolean(value.read);
};

const isUserCredentials = (value: unknown): value is UserCredentials => {
  if (!isRecord(value)) return false;
  if (!isString(value.email)) return false;
  if (!isString(value.password)) return false;
  return true;
};

const isUserProfile = (value: unknown): value is UserProfile => {
  if (!isRecord(value)) return false;
  if (!isString(value.id)) return false;
  if (!isString(value.name)) return false;
  if (!isString(value.handle)) return false;
  if (!isString(value.bio)) return false;
  if (!isPublicLists(value.publicLists)) return false;
  if (!isUserCredentials(value.credentials)) return false;
  if (!Array.isArray(value.books) || !value.books.every(isBook)) return false;
  if (!Array.isArray(value.followers) || !value.followers.every(isString)) return false;
  if (!Array.isArray(value.following) || !value.following.every(isString)) return false;
  return true;
};

export const isLibraryState = (value: unknown): value is LibraryState => {
  if (!isRecord(value)) return false;
  if (value.currentUserId !== null && !isString(value.currentUserId)) return false;
  if (!Array.isArray(value.users) || !value.users.every(isUserProfile)) return false;
  if (value.users.length === 0) return false;
  if (value.currentUserId !== null && !value.users.some((user) => user.id === value.currentUserId)) return false;
  return true;
};
