import { useState, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import db from '../../utils/db';
import { useStore } from '../../store/useStore';
import { decryptData } from '../../utils/crypto';
import * as Clipboard from 'expo-clipboard';

export default function AccountList() {
  const [categories, setCategories] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const { masterKey } = useStore();

  const loadData = useCallback(() => {
    try {
      const cats = db.getAllSync("SELECT * FROM Categories");
      setCategories(cats);

      const accs = db.getAllSync(`
        SELECT a.*, c.icon as catIcon, c.color as catColor, c.name as catName, c.slug as catSlug 
        FROM Accounts a 
        LEFT JOIN Categories c ON a.categoryId = c.id 
        ORDER BY a.created_at DESC
      `);
      setAccounts(accs);
    } catch (e) {
      console.warn('Error fetching list', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  const copyToClipboard = async (text: string) => {
    await Clipboard.setStringAsync(text);
    Alert.alert('Copiado', 'Copiado al portapapeles');
  };

  const decodeData = (item: any, type: 'password' | 'note') => {
    if (!masterKey) return '';
    try {
      const encrypted = type === 'password' ? item.encrypted_password : item.encrypted_note;
      return encrypted ? decryptData(encrypted, masterKey) : '';
    } catch (e) {
      return '';
    }
  };

  const renderAccountsForCategory = (categoryId: number) => {
    const filtered = accounts.filter(
      (a) => a.categoryId === categoryId && a.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (filtered.length === 0) return null;

    return (
      <View key={categoryId} style={styles.categorySection}>
        <Text style={styles.categoryTitle}>{categories.find(c => c.id === categoryId)?.name}</Text>
        {filtered.map((item) => (
          <View key={item.id} style={styles.card}>
            <View style={[styles.iconContainer, { backgroundColor: item.catColor + '20' }]}>
              <Ionicons name={item.catIcon as any} size={24} color={item.catColor} />
            </View>
            <View style={styles.infoContainer}>
              <Text style={styles.title}>{item.title}</Text>
              {item.catSlug === 'notes' ? (
                <Text style={styles.subtitle} numberOfLines={1}>{decodeData(item, 'note') || 'Nota Secreta'}</Text>
              ) : (
                <Text style={styles.subtitle}>{item.username}</Text>
              )}
              {item.catSlug !== 'notes' && (
                <Text style={styles.password}>********</Text>
              )}
            </View>
            <TouchableOpacity 
              style={styles.actionBtn}
              onPress={() => item.catSlug === 'notes' ? copyToClipboard(decodeData(item, 'note')) : copyToClipboard(decodeData(item, 'password'))}
            >
              <Ionicons name="copy-outline" size={20} color="#A3B1AA" />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Password</Text>
      </View>

      <View style={styles.row}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#A3B1AA" style={styles.searchIcon} />
          <TextInput 
            style={styles.searchInput} 
            placeholder="Search" 
            placeholderTextColor="#A3B1AA" 
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity style={styles.addButton}>
          <Ionicons name="add" size={28} color="#FFF" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} style={styles.list}>
        {categories.map(cat => renderAccountsForCategory(cat.id))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#131915', padding: 20 },
  header: { marginTop: 40, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backButton: { marginRight: 15 },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E2420',
    borderRadius: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: '#36453D',
  },
  searchIcon: { marginRight: 10 },
  searchInput: { flex: 1, color: '#FFF', height: 46 },
  addButton: {
    backgroundColor: '#4ADE80',
    width: 46,
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 15,
  },
  list: { flex: 1 },
  categorySection: { marginBottom: 20 },
  categoryTitle: { color: '#A3B1AA', fontSize: 14, fontWeight: 'bold', marginBottom: 10 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E2420',
    padding: 15,
    borderRadius: 16,
    marginBottom: 10,
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  infoContainer: { flex: 1 },
  title: { color: '#FFF', fontWeight: 'bold', fontSize: 16, marginBottom: 2 },
  subtitle: { color: '#A3B1AA', fontSize: 12, marginBottom: 2 },
  password: { color: '#A3B1AA', fontSize: 12, letterSpacing: 2 },
  actionBtn: { padding: 5 },
});
