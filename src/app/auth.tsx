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

import { ThemedText } from '@/components/themed-text';
import { ActionButton } from '@/components/ui/action-button';
import { Colors } from '@/constants/theme';
import { useLibrary } from '@/context/library-context';

type AuthMode = 'login' | 'register';

export default function AuthScreen() {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];
  const { login, register, errorMessage } = useLibrary();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (errorMessage) {
      setLocalError(errorMessage);
    }
  }, [errorMessage]);

  const handleLogin = () => {
    setLoading(true);
    setLocalError(null);
    const error = login(email, password);
    setLoading(false);
    if (error) {
      setLocalError(error);
    } else {
      setEmail('');
      setPassword('');
    }
  };

  const handleRegister = () => {
    setLoading(true);
    setLocalError(null);
    const error = register(email, password, name, handle);
    setLoading(false);
    if (error) {
      setLocalError(error);
    } else {
      setEmail('');
      setPassword('');
      setName('');
      setHandle('');
    }
  };

  const handleTestLogin = (testEmail: string) => {
    setMode('login');
    setEmail(testEmail);
    setPassword('password123');
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <ThemedText style={styles.title}>📚 BookPlanner</ThemedText>
          <ThemedText style={styles.subtitle}>
            {mode === 'login' ? 'Zaloguj się' : 'Utwórz konto'}
          </ThemedText>
        </View>

        <View
          style={[styles.card, { backgroundColor: colors.backgroundElement }]}>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.tint,
              },
            ]}
            placeholder="Email"
            placeholderTextColor={colors.tabIconDefault}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!loading}
          />

          {mode === 'register' && (
            <>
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
                editable={!loading}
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
                editable={!loading}
              />
            </>
          )}

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                color: colors.text,
                borderColor: colors.tint,
              },
            ]}
            placeholder="Hasło"
            placeholderTextColor={colors.tabIconDefault}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!loading}
          />

          {localError && (
            <Text style={[styles.errorText, { color: colors.tint }]}>
              ⚠️ {localError}
            </Text>
          )}

          <ActionButton
            label={loading ? 'Proszę czekać...' : mode === 'login' ? 'Zaloguj' : 'Utwórz konto'}
            onPress={mode === 'login' ? handleLogin : handleRegister}
            disabled={loading}
            variant="primary"
          />

          <ActionButton
            label={mode === 'login' ? 'Utwórz nowe konto' : 'Mam już konto'}
            onPress={() => {
              setMode(mode === 'login' ? 'register' : 'login');
              setLocalError(null);
              setEmail('');
              setPassword('');
              setName('');
              setHandle('');
            }}
            disabled={loading}
            variant="ghost"
          />
        </View>

        {mode === 'login' && (
          <View style={styles.demoSection}>
            <ThemedText style={styles.demoTitle}>Konta testowe:</ThemedText>
            <ActionButton
              label="Zaloguj jako Daria (daria@example.com)"
              onPress={() => handleTestLogin('daria@example.com')}
              disabled={loading}
              variant="ghost"
            />
            <ActionButton
              label="Zaloguj jako Marek (marek@example.com)"
              onPress={() => handleTestLogin('marek@example.com')}
              disabled={loading}
              variant="ghost"
            />
            <ActionButton
              label="Zaloguj jako Ola (ola@example.com)"
              onPress={() => handleTestLogin('ola@example.com')}
              disabled={loading}
              variant="ghost"
            />
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    opacity: 0.7,
  },
  card: {
    borderRadius: 12,
    padding: 20,
    marginBottom: 24,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginBottom: 12,
    textAlign: 'center',
  },
  demoSection: {
    marginTop: 16,
  },
  demoTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    opacity: 0.7,
  },
});
