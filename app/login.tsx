import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../store/useStore';
import { setMasterPasswordHash, verifyMasterPasswordHash } from '../utils/db';
import { hashMasterPassword } from '../utils/crypto';

export default function Login() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const { hasMasterPassword, setAuthenticated, setHasMasterPassword } = useStore();
  const router = useRouter();

  const handleAction = () => {
    if (!password) {
      Alert.alert('Error', 'Debe ingresar una contraseña');
      return;
    }

    const hash = hashMasterPassword(password);

    if (hasMasterPassword) {
      // Login
      const isValid = verifyMasterPasswordHash(hash);
      if (isValid) {
        setAuthenticated(hash);
        router.replace('/(tabs)');
      } else {
        Alert.alert('Error', 'Contraseña incorrecta');
      }
    } else {
      // Create Master Password
      if (password !== confirmPassword) {
        Alert.alert('Error', 'Las contraseñas no coinciden');
        return;
      }
      setMasterPasswordHash(hash);
      setHasMasterPassword(true);
      setAuthenticated(hash);
      router.replace('/(tabs)');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.content}>
        <Text style={styles.title}>
          {hasMasterPassword ? 'Bienvenido a AppPassword' : 'Crea tu Contraseña Maestra'}
        </Text>
        <Text style={styles.subtitle}>
          {hasMasterPassword
            ? 'Ingresa tu contraseña maestra para acceder a tus cuentas'
            : 'Esta contraseña será la única forma de acceder a todas tus cuentas y notas. ¡No la olvides!'}
        </Text>

        <TextInput
          style={styles.input}
          placeholder="Contraseña Maestra"
          placeholderTextColor="#A3B1AA"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        {!hasMasterPassword && (
          <TextInput
            style={styles.input}
            placeholder="Confirmar Contraseña"
            placeholderTextColor="#A3B1AA"
            secureTextEntry
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        )}

        <TouchableOpacity style={styles.button} onPress={handleAction}>
          <Text style={styles.buttonText}>
            {hasMasterPassword ? 'Ingresar' : 'Guardar y Continuar'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E2420',
    justifyContent: 'center',
    padding: 24,
  },
  content: {
    backgroundColor: '#242E29',
    padding: 24,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#A3B1AA',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 20,
  },
  input: {
    backgroundColor: '#1E2420',
    borderRadius: 12,
    padding: 16,
    color: '#FFF',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#36453D',
  },
  button: {
    backgroundColor: '#4ADE80',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#131915',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
