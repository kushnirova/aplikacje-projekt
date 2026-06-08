import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { ActionButton } from '@/components/ui/action-button';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useLibrary } from '@/context/library-context';
import { useTheme } from '@/hooks/use-theme';

export default function ExploreScreen() {
  const theme = useTheme();
  const { currentUser, otherUsers, toggleFollow, errorMessage, isHydrated } = useLibrary();
  const [query, setQuery] = useState('');

  const searchResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];
    return otherUsers.flatMap((user) =>
      user.books
        .filter((book) => {
          const isPublic = book.status === 'read' ? user.publicLists.read : user.publicLists.toRead;
          if (!isPublic) return false;
          const haystack = `${book.title} ${book.author} ${user.name} ${user.handle}`.toLowerCase();
          return haystack.includes(normalized);
        })
        .map((book) => ({ user, book })),
    );
  }, [otherUsers, query]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          contentInset={{ bottom: BottomTabInset + Spacing.three }}>
          <ThemedView style={styles.header}>
            <ThemedText type="subtitle">Spolecznosc</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Obserwuj innych, podgladaj publiczne listy i wyszukuj tytuly.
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
            <ThemedText type="smallBold">Szukaj ksiazek</ThemedText>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Tytul, autor lub uzytkownik"
              placeholderTextColor={theme.textSecondary}
              style={[styles.input, { color: theme.text, borderColor: theme.backgroundSelected }]}
            />
            {query.trim() ? (
              searchResults.length === 0 ? (
                <ThemedText type="small" themeColor="textSecondary">
                  Brak wynikow dla tego zapytania.
                </ThemedText>
              ) : (
                searchResults.map(({ user, book }) => (
                  <ThemedView key={`${user.id}-${book.id}`} style={styles.searchResult}>
                    <ThemedText type="smallBold">{book.title}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {book.author} • @{user.handle}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {book.status === 'read' ? 'Przeczytana' : 'Do przeczytania'}
                      {book.status === 'read' && book.rating ? ` • Ocena ${book.rating}/10` : ''}
                    </ThemedText>
                  </ThemedView>
                ))
              )
            ) : (
              <ThemedText type="small" themeColor="textSecondary">
                Wpisz zapytanie, aby zobaczyc ksiazki innych uzytkownikow.
              </ThemedText>
            )}
          </ThemedView>

          <ThemedView style={styles.sectionHeader}>
            <ThemedText type="smallBold">Uzytkownicy</ThemedText>
          </ThemedView>
          {otherUsers.map((user) => {
            const isFollowing = currentUser.following.includes(user.id);
            const publicToRead = user.publicLists.toRead
              ? user.books.filter((book) => book.status === 'to-read')
              : [];
            const publicRead = user.publicLists.read
              ? user.books.filter((book) => book.status === 'read')
              : [];
            return (
              <ThemedView key={user.id} type="backgroundElement" style={styles.userCard}>
                <View style={styles.userHeader}>
                  <View style={styles.userInfo}>
                    <ThemedText type="smallBold">{user.name}</ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      @{user.handle}
                    </ThemedText>
                    <ThemedText type="small" themeColor="textSecondary">
                      {user.bio}
                    </ThemedText>
                  </View>
                  <ActionButton
                    label={isFollowing ? 'Przestan obserwowac' : 'Obserwuj'}
                    onPress={() => toggleFollow(user.id)}
                    variant="ghost"
                  />
                </View>

                <View style={styles.userMeta}>
                  <ThemedText type="small" themeColor="textSecondary">
                    Obserwujacy: {user.followers.length}
                  </ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Obserwowani: {user.following.length}
                  </ThemedText>
                </View>

                {publicToRead.length === 0 && publicRead.length === 0 ? (
                  <ThemedText type="small" themeColor="textSecondary">
                    Brak publicznych list do pokazania.
                  </ThemedText>
                ) : (
                  <View style={styles.publicLists}>
                    {publicToRead.length > 0 && (
                      <View style={styles.listBlock}>
                        <ThemedText type="smallBold">Do przeczytania</ThemedText>
                        {publicToRead.map((book) => (
                          <ThemedText key={book.id} type="small" themeColor="textSecondary">
                            • {book.title} — {book.author}
                          </ThemedText>
                        ))}
                      </View>
                    )}
                    {publicRead.length > 0 && (
                      <View style={styles.listBlock}>
                        <ThemedText type="smallBold">Przeczytane</ThemedText>
                        {publicRead.map((book) => (
                          <ThemedText key={book.id} type="small" themeColor="textSecondary">
                            • {book.title} — {book.author}
                            {book.rating ? ` (${book.rating}/10)` : ''}
                          </ThemedText>
                        ))}
                      </View>
                    )}
                  </View>
                )}
              </ThemedView>
            );
          })}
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
  errorBanner: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.one,
  },
  searchResult: {
    gap: Spacing.one,
    paddingVertical: Spacing.one,
  },
  sectionHeader: {
    paddingTop: Spacing.two,
  },
  userCard: {
    padding: Spacing.three,
    borderRadius: Spacing.three,
    gap: Spacing.two,
  },
  userHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  userInfo: {
    flex: 1,
    gap: Spacing.one,
  },
  userMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  publicLists: {
    gap: Spacing.two,
  },
  listBlock: {
    gap: Spacing.one,
  },
});
