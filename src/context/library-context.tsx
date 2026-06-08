import AsyncStorage from '@react-native-async-storage/async-storage';
import { PropsWithChildren, createContext, useContext, useEffect, useMemo, useState } from 'react';

import {
    Book,
    BookStatus,
    LIBRARY_STORAGE_KEY,
    LibraryState,
    UserProfile,
    initialLibraryState,
    isLibraryState,
} from '@/data/library';

type LibraryContextValue = {
  state: LibraryState;
  currentUser: UserProfile | null;
  otherUsers: UserProfile[];
  isHydrated: boolean;
  isLoggedIn: boolean;
  errorMessage: string | null;
  login: (email: string, password: string) => string | null;
  register: (email: string, password: string, name: string, handle: string) => string | null;
  logout: () => void;
  addBook: (title: string, author: string) => void;
  updateProfile: (name: string, handle: string, bio: string) => string | null;
  toggleBookStatus: (bookId: string) => void;
  setBookRating: (bookId: string, rating: number) => void;
  togglePublicList: (list: keyof UserProfile['publicLists']) => void;
  toggleFollow: (targetUserId: string) => void;
};

const LibraryContext = createContext<LibraryContextValue | null>(null);

const createBookId = () => `book-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

const formatStorageError = (label: string, error: unknown) =>
  `${label}: ${error instanceof Error ? error.message : String(error)}`;

export function LibraryProvider({ children }: PropsWithChildren) {
  const [state, setState] = useState<LibraryState>(initialLibraryState);
  const [isHydrated, setIsHydrated] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    AsyncStorage.getItem(LIBRARY_STORAGE_KEY)
      .then((raw) => {
        if (!isMounted) return;
        if (!raw) {
          setIsHydrated(true);
          return;
        }
        let parsed: unknown;
        try {
          parsed = JSON.parse(raw);
        } catch (error) {
          setErrorMessage(formatStorageError('Nie mozna odczytac danych', error));
          setIsHydrated(true);
          return;
        }
        if (isLibraryState(parsed)) {
          setState(parsed);
        } else {
          setErrorMessage('Zapisane dane maja niepoprawny format.');
        }
        setIsHydrated(true);
      })
      .catch((error) => {
        if (!isMounted) return;
        setErrorMessage(formatStorageError('Nie mozna wczytac danych', error));
        setIsHydrated(true);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    AsyncStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(state)).catch((error) => {
      setErrorMessage(formatStorageError('Nie mozna zapisac danych', error));
    });
  }, [state, isHydrated]);

  const currentUser = useMemo(() => {
    if (!state.currentUserId) return null;
    return state.users.find((user) => user.id === state.currentUserId) ?? null;
  }, [state]);

  const otherUsers = useMemo(() => {
    return state.users.filter((user) => user.id !== state.currentUserId);
  }, [state]);

  const updateUser = (userId: string, updater: (user: UserProfile) => UserProfile) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((user) => (user.id === userId ? updater(user) : user)),
    }));
  };

  const updateCurrentUserBooks = (updater: (books: Book[]) => Book[]) => {
    if (!state.currentUserId) return;
    updateUser(state.currentUserId, (user) => ({
      ...user,
      books: updater(user.books),
    }));
  };

  const login = (email: string, password: string): string | null => {
    const nextEmail = email.trim().toLowerCase();
    const user = state.users.find(
      (u) => u.credentials.email.toLowerCase() === nextEmail && u.credentials.password === password,
    );
    if (!user) {
      return 'Bledne dane logowania.';
    }
    setState((prev) => ({
      ...prev,
      currentUserId: user.id,
    }));
    return null;
  };

  const register = (email: string, password: string, name: string, handle: string): string | null => {
    const nextEmail = email.trim().toLowerCase();
    const nextName = name.trim();
    const nextHandle = handle.trim().replace(/^@/, '').toLowerCase();
    const nextPassword = password.trim();

    if (!nextEmail || !nextPassword || !nextName || !nextHandle) {
      return 'Wypelnij wszystkie pola.';
    }
    if (nextPassword.length < 6) {
      return 'Haslo musi miec co najmniej 6 znakow.';
    }
    if (!nextEmail.includes('@')) {
      return 'Podaj poprawny adres email.';
    }

    const emailTaken = state.users.some(
      (u) => u.credentials.email.toLowerCase() === nextEmail,
    );
    if (emailTaken) {
      return 'Ten adres email jest juz zajety.';
    }

    const handleTaken = state.users.some(
      (u) => u.handle.toLowerCase() === nextHandle,
    );
    if (handleTaken) {
      return 'Ten handle jest juz zajety.';
    }

    const newUser: UserProfile = {
      id: `user-${Date.now()}`,
      name: nextName,
      handle: nextHandle,
      bio: '',
      publicLists: { toRead: true, read: true },
      books: [],
      followers: [],
      following: [],
      credentials: { email: nextEmail, password: nextPassword },
    };

    setState((prev) => ({
      ...prev,
      currentUserId: newUser.id,
      users: [...prev.users, newUser],
    }));
    return null;
  };

  const logout = () => {
    setState((prev) => ({
      ...prev,
      currentUserId: null,
    }));
  };

  const addBook = (title: string, author: string) => {
    const nextBook: Book = {
      id: createBookId(),
      title,
      author,
      status: 'to-read',
      addedAt: new Date().toISOString(),
    };
    updateCurrentUserBooks((books) => [nextBook, ...books]);
  };

  const updateProfile = (name: string, handle: string, bio: string) => {
    if (!state.currentUserId) return 'Nie jestes zalogowany.';
    const nextName = name.trim();
    const nextHandle = handle.trim().replace(/^@/, '');
    const nextBio = bio.trim();
    if (!nextName || !nextHandle) {
      return 'Podaj imie i nazwe uzytkownika.';
    }
    const handleTaken = state.users.some(
      (user) =>
        user.id !== state.currentUserId && user.handle.toLowerCase() === nextHandle.toLowerCase(),
    );
    if (handleTaken) {
      return 'Taki handle jest juz zajety.';
    }
    updateUser(state.currentUserId, (user) => ({
      ...user,
      name: nextName,
      handle: nextHandle.toLowerCase(),
      bio: nextBio,
    }));
    return null;
  };

  const toggleBookStatus = (bookId: string) => {
    updateCurrentUserBooks((books) =>
      books.map((book) => {
        if (book.id !== bookId) return book;
        const nextStatus: BookStatus = book.status === 'read' ? 'to-read' : 'read';
        return {
          ...book,
          status: nextStatus,
          rating: nextStatus === 'read' ? book.rating : undefined,
        };
      }),
    );
  };

  const setBookRating = (bookId: string, rating: number) => {
    if (rating < 1 || rating > 10) {
      setErrorMessage('Ocena musi byc w zakresie 1-10.');
      return;
    }
    updateCurrentUserBooks((books) =>
      books.map((book) => (book.id === bookId ? { ...book, rating } : book)),
    );
  };

  const togglePublicList = (list: keyof UserProfile['publicLists']) => {
    if (!state.currentUserId) return;
    updateUser(state.currentUserId, (user) => ({
      ...user,
      publicLists: {
        ...user.publicLists,
        [list]: !user.publicLists[list],
      },
    }));
  };

  const toggleFollow = (targetUserId: string) => {
    if (!state.currentUserId) return;
    setState((prev) => {
      const current = prev.users.find((user) => user.id === prev.currentUserId);
      const target = prev.users.find((user) => user.id === targetUserId);
      if (!current || !target) {
        setErrorMessage('Nie znaleziono uzytkownika.');
        return prev;
      }
      const isFollowing = current.following.includes(targetUserId);
      return {
        ...prev,
        users: prev.users.map((user) => {
          if (user.id === current.id) {
            return {
              ...user,
              following: isFollowing
                ? user.following.filter((id) => id !== targetUserId)
                : [...user.following, targetUserId],
            };
          }
          if (user.id === targetUserId) {
            return {
              ...user,
              followers: isFollowing
                ? user.followers.filter((id) => id !== current.id)
                : [...user.followers, current.id],
            };
          }
          return user;
        }),
      };
    });
  };

  const value: LibraryContextValue = {
    state,
    currentUser,
    otherUsers,
    isHydrated,
    isLoggedIn: state.currentUserId !== null,
    errorMessage,
    login,
    register,
    logout,
    addBook,
    updateProfile,
    toggleBookStatus,
    setBookRating,
    togglePublicList,
    toggleFollow,
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const context = useContext(LibraryContext);
  if (!context) {
    throw new Error('useLibrary must be used within LibraryProvider');
  }
  return context;
}
