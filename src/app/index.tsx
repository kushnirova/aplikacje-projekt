import { ReactNode, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ActionButton } from '@/components/ui/action-button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useLibrary } from '@/context/library-context';
import { useTheme } from '@/hooks/use-theme';

type BookCardProps = {
  title: string;
  author: string;
  statusLabel: string;
  actionLabel: string;
  onAction: () => void;
  children?: ReactNode;
};

function BookCard({ title, author, statusLabel, actionLabel, onAction, children }: BookCardProps) {
  return (
    <ThemedView type="backgroundElement" style={styles.bookCard}>
      <View style={styles.bookHeader}>
        <View style={styles.bookInfo}>
          <ThemedText type="smallBold">{title}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {author}
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {statusLabel}
          </ThemedText>
        </View>
        <ActionButton label={actionLabel} onPress={onAction} variant="ghost" />
      </View>
      {children}
    </ThemedView>
  );
}

type RatingPickerProps = {
  rating?: number;
  onSelect: (value: number) => void;
};

function RatingPicker({ rating, onSelect }: RatingPickerProps) {
  const theme = useTheme();
  return (
    <View style={styles.ratingRow}>
      {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => {
        const isSelected = value === rating;
        const selectedStyle = isSelected
          ? { borderColor: '#FF6BA6', backgroundColor: theme.backgroundSelected }
          : { borderColor: theme.backgroundSelected };
        return (
          <Pressable
            key={value}
            onPress={() => onSelect(value)}
            style={({ pressed }) => [styles.ratingPill, selectedStyle, pressed && styles.pressed]}>
            <ThemedText type="smallBold">{value}</ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

export default function HomeScreen() {
  const theme = useTheme();
  const {
    currentUser,
    addBook,
    toggleBookStatus,
    setBookRating,
    togglePublicList,
    errorMessage,
    isHydrated,
  } = useLibrary();

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const toRead = useMemo(
    () => currentUser.books.filter((book) => book.status === 'to-read'),
    [currentUser.books],
  );
  const read = useMemo(
    () => currentUser.books.filter((book) => book.status === 'read'),
    [currentUser.books],
  );

  const handleAddBook = () => {
    const nextTitle = title.trim();
    const nextAuthor = author.trim();
    if (!nextTitle || !nextAuthor) {
      setFormError('Podaj tytul i autora.');
      return;
    }
    addBook(nextTitle, nextAuthor);
    setTitle('');
    setAuthor('');
    setFormError(null);
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          contentInset={{ bottom: BottomTabInset + Spacing.three }}>
          <ThemedView style={styles.header}>
            <ThemedText type="subtitle">Moje ksiazki</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Planuj czytanie, oznaczaj postep i oceniaj przeczytane tytuly.
            </ThemedText>
          </ThemedView>

          {errorMessage && (
            <ThemedView type="backgroundElement" style={styles.errorBanner}>
              <ThemedText type="smallBold">Blad danych</ThemedText>
              <ThemedText type="small">{errorMessage}</ThemedText>
            </ThemedView>
          )}

          {!isHydrated && (
            <ThemedText type="small" themeColor="textSecondary">
              Wczytywanie danych...
            </ThemedText>
          )}

          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText type="smallBold">Dodaj ksiazke</ThemedText>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Tytul"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
            />
            <TextInput
              value={author}
              onChangeText={setAuthor}
              placeholder="Autor"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
            />
            {formError && <ThemedText style={styles.errorText}>{formError}</ThemedText>}
            <ActionButton label="Dodaj do listy" onPress={handleAddBook} />
          </ThemedView>

          <ThemedView type="backgroundElement" style={styles.card}>
            <ThemedText type="smallBold">Publiczne listy</ThemedText>
            <View style={styles.toggleRow}>
              <View style={styles.toggleText}>
                <ThemedText type="smallBold">Do przeczytania</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Udostepnij liste planowanych tytulow.
                </ThemedText>
              </View>
              <ActionButton
                label={currentUser.publicLists.toRead ? 'Ukryj' : 'Pokaz'}
                onPress={() => togglePublicList('toRead')}
                variant="ghost"
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.toggleText}>
                <ThemedText type="smallBold">Przeczytane</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Udostepnij liste przeczytanych ksiazek.
                </ThemedText>
              </View>
              <ActionButton
                label={currentUser.publicLists.read ? 'Ukryj' : 'Pokaz'}
                onPress={() => togglePublicList('read')}
                variant="ghost"
              />
            </View>
          </ThemedView>

          <ThemedView style={styles.sectionHeader}>
            <ThemedText type="smallBold">Do przeczytania ({toRead.length})</ThemedText>
          </ThemedView>
          {toRead.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              Brak pozycji na liscie.
            </ThemedText>
          ) : (
            toRead.map((book) => (
              <BookCard
                key={book.id}
                title={book.title}
                author={book.author}
                statusLabel="Do przeczytania"
                actionLabel="Oznacz jako przeczytana"
                onAction={() => toggleBookStatus(book.id)}
              />
            ))
          )}

          <ThemedView style={styles.sectionHeader}>
            <ThemedText type="smallBold">Przeczytane ({read.length})</ThemedText>
          </ThemedView>
          {read.length === 0 ? (
            <ThemedText type="small" themeColor="textSecondary">
              Jeszcze nic nie jest oznaczone jako przeczytane.
            </ThemedText>
          ) : (
            read.map((book) => (
              <BookCard
                key={book.id}
                title={book.title}
                author={book.author}
                statusLabel="Przeczytana"
                actionLabel="Cofnij"
                onAction={() => toggleBookStatus(book.id)}>
                <View style={styles.ratingSection}>
                  <ThemedText type="smallBold">Ocena 1-10</ThemedText>
                  <RatingPicker rating={book.rating} onSelect={(value) => setBookRating(book.id, value)} />
                </View>
              </BookCard>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    flexDirection: 'row',
  },
  safeArea: {
    flex: 1,
    paddingHorizontal: Spacing.four,
    maxWidth: MaxContentWidth,
  },
  scrollContent: {
    gap: Spacing.three,
    paddingBottom: BottomTabInset + Spacing.three,
  },
  header: {
    gap: Spacing.one,
    paddingTop: Spacing.four,
  },
  card: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  input: {
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  inputMultiline: {
    minHeight: 90,
  },
  errorBanner: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  errorText: {
    color: '#d13a2f',
  },
  successText: {
    color: '#2f7d4e',
  },
  sectionHeader: {
    paddingTop: Spacing.two,
  },
  bookCard: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  bookHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.two,
  },
  bookInfo: {
    flex: 1,
    gap: Spacing.one,
  },
  ratingSection: {
    gap: Spacing.two,
  },
  ratingRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.one,
  },
  ratingPill: {
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderRadius: Spacing.two,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  pressed: {
    opacity: 0.7,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  toggleText: {
    flex: 1,
    gap: Spacing.one,
  },
});
