import { useState, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import db from '../../utils/db';
import { useStore } from '../../store/useStore';
import { encryptData } from '../../utils/crypto';

export default function AddAccount() {
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<any>(null);
  const [title, setTitle] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [note, setNote] = useState('');
  const { masterKey } = useStore();
  const router = useRouter();

  const loadCategories = useCallback(() => {
    try {
      const cats = db.getAllSync("SELECT * FROM Categories");
      setCategories(cats);
    } catch (e) {
      console.warn('Error loading categories', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadCategories();
    }, [loadCategories])
  );

  const saveAccount = () => {
    if (!selectedCategory) {
      Alert.alert('Error', 'Seleccione una categoría');
      return;
    }
    if (!title) {
      Alert.alert('Error', 'Ingrese un título');
      return;
    }
    if (!masterKey) {
      Alert.alert('Error', 'Clave maestra no encontrada');
      return;
    }

    const encryptedPass = password ? encryptData(password, masterKey) : null;
    const encryptedNote = note ? encryptData(note, masterKey) : null;

    try {
      db.runSync(
        `INSERT INTO Accounts (categoryId, title, username, encrypted_password, encrypted_note, created_at) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        selectedCategory.id,
        title,
        username,
        encryptedPass,
        encryptedNote,
        new Date().toISOString()
      );
      Alert.alert('Éxito', 'Guardado correctamente');
      router.replace('/(tabs)');
    } catch (e) {
      Alert.alert('Error', 'No se pudo guardar');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Add New</Text>

      <Text style={styles.label}>Select Category</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll}>
        {categories.map((cat) => (
          <TouchableOpacity 
            key={cat.id} 
            style={[styles.catBtn, selectedCategory?.id === cat.id && { borderColor: '#4ADE80', backgroundColor: '#4ADE8020' }]} 
            onPress={() => setSelectedCategory(cat)}
          >
            <Ionicons name={cat.icon as any} size={20} color={cat.color} style={{ marginRight: 5 }} />
            <Text style={[styles.catText, selectedCategory?.id === cat.id && { color: '#4ADE80' }]}>{cat.name}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.form}>
        <Text style={styles.label}>Title</Text>
        <TextInput 
          style={styles.input} 
          placeholder="e.g. Facebook" 
          placeholderTextColor="#A3B1AA" 
          value={title} 
          onChangeText={setTitle} 
        />

        {selectedCategory?.slug === 'notes' ? (
          <>
            <Text style={styles.label}>Secret Note</Text>
            <TextInput 
              style={[styles.input, { height: 100, textAlignVertical: 'top' }]} 
              placeholder="Write your secret note here..." 
              placeholderTextColor="#A3B1AA" 
              multiline
              value={note} 
              onChangeText={setNote} 
            />
          </>
        ) : (
          <>
            <Text style={styles.label}>Email or Username</Text>
            <TextInput 
              style={styles.input} 
              placeholder="user@example.com" 
              placeholderTextColor="#A3B1AA"
              autoCapitalize="none"
              value={username} 
              onChangeText={setUsername} 
            />

            <Text style={styles.label}>Password</Text>
            <TextInput 
              style={styles.input} 
              placeholder="********" 
              placeholderTextColor="#A3B1AA" 
              secureTextEntry
              value={password} 
              onChangeText={setPassword} 
            />
          </>
        )}

        <TouchableOpacity style={styles.saveBtn} onPress={saveAccount}>
          <Text style={styles.saveBtnText}>Save</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#131915', padding: 20 },
  headerTitle: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginTop: 40, marginBottom: 20 },
  label: { color: '#FFF', fontSize: 14, marginBottom: 10, fontWeight: 'bold' },
  catScroll: { marginBottom: 20 },
  catBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E2420',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#36453D',
  },
  catText: { color: '#A3B1AA' },
  form: { marginTop: 10 },
  input: {
    backgroundColor: '#1E2420',
    borderRadius: 12,
    padding: 16,
    color: '#FFF',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#36453D',
  },
  saveBtn: {
    backgroundColor: '#4ADE80',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  saveBtnText: { color: '#131915', fontWeight: 'bold', fontSize: 16 },
});
