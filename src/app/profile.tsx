import { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ActionButton } from '@/components/ui/action-button';
import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';
import { useLibrary } from '@/context/library-context';

export default function ProfileScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const {
    currentUser,
    updateProfile,
    logout,
    errorMessage: contextError,
  } = useLibrary();

  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name);
      setHandle(currentUser.handle);
      setBio(currentUser.bio);
    }
  }, [currentUser]);

  useEffect(() => {
    if (contextError) {
      setError(contextError);
    }
  }, [contextError]);

  const handleSaveProfile = () => {
    setSaving(true);
    setError(null);
    setSuccess(false);

    const resultError = updateProfile(name, handle, bio);
    setSaving(false);

    if (resultError) {
      setError(resultError);
    } else {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    }
  };

  const handleLogout = () => {
    logout();
  };

  if (!currentUser) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <ThemedText>Nie jesteś zalogowany.</ThemedText>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <ThemedText style={styles.title}>⚙️ Moje konto</ThemedText>
          </View>

        {/* User Info Card */}
        <View style={[styles.infoCard, { backgroundColor: colors.backgroundElement }]}>
          <View style={styles.infoRow}>
            <ThemedText style={styles.label}>Email:</ThemedText>
            <ThemedText style={styles.value}>{currentUser.credentials.email}</ThemedText>
          </View>
          <View style={styles.infoRow}>
            <ThemedText style={styles.label}>ID użytkownika:</ThemedText>
            <ThemedText style={[styles.value, { fontSize: 12 }]}>{currentUser.id}</ThemedText>
          </View>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>{currentUser.books.length}</ThemedText>
              <ThemedText style={styles.statLabel}>Książek</ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>{currentUser.followers.length}</ThemedText>
              <ThemedText style={styles.statLabel}>Obserwujących</ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>{currentUser.following.length}</ThemedText>
              <ThemedText style={styles.statLabel}>Obserwujesz</ThemedText>
            </View>
          </View>
        </View>

        {/* Edit Profile Card */}
        <View style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
          <ThemedText style={styles.sectionTitle}>Edytuj profil</ThemedText>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.tint,
              },
            ]}
            placeholder="Imię"
            placeholderTextColor={colors.tabIconDefault}
            value={name}
            onChangeText={setName}
            editable={!saving}
          />

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.tint,
              },
            ]}
            placeholder="Nazwa użytkownika (handle)"
            placeholderTextColor={colors.tabIconDefault}
            value={handle}
            onChangeText={setHandle}
            autoCapitalize="none"
            editable={!saving}
          />

          <TextInput
            style={[
              styles.textArea,
              {
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.tint,
              },
            ]}
            placeholder="O mnie"
            placeholderTextColor={colors.tabIconDefault}
            value={bio}
            onChangeText={setBio}
            multiline
            numberOfLines={4}
            editable={!saving}
          />

          {error && (
            <Text style={[styles.errorText, { color: colors.tint }]}>
              ⚠️ {error}
            </Text>
          )}

          {success && (
            <Text style={[styles.successText, { color: '#4CAF50' }]}>
              ✓ Profil został zaktualizowany
            </Text>
          )}

          <ActionButton
            label={saving ? 'Zapisywanie...' : 'Zapisz zmiany'}
            onPress={handleSaveProfile}
            disabled={saving}
            variant="primary"
          />
        </View>

        {/* Logout Button */}
          <View style={styles.logoutSection}>
            <ActionButton
              label="Wyloguj się"
              onPress={handleLogout}
              disabled={false}
              variant="ghost"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.four,
  },
  scrollContent: {
    flexGrow: 1,
    paddingVertical: 16,
    paddingTop: Spacing.four,
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  infoCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  infoRow: {
    marginBottom: 12,
  },
  label: {
    fontSize: 12,
    opacity: 0.6,
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: '500',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.6,
    marginTop: 4,
  },
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  errorText: {
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  successText: {
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  logoutSection: {
    marginBottom: 32,
  },
});
