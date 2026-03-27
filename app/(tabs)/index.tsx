import { useState, useCallback } from 'react';
import { View, Text, TextInput, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import db from '../../utils/db';
import { useStore } from '../../store/useStore';
import { decryptData } from '../../utils/crypto';

export default function Home() {
  const [categories, setCategories] = useState<any[]>([]);
  const [latestAccounts, setLatestAccounts] = useState<any[]>([]);
  const { masterKey, logout } = useStore();

  const loadData = useCallback(() => {
    try {
      const cats = db.getAllSync("SELECT * FROM Categories");
      const catsWithCount = cats.map((cat: any) => {
        const count = db.getFirstSync<{ c: number }>("SELECT COUNT(*) as c FROM Accounts WHERE categoryId = ?", cat.id);
        return { ...cat, count: count?.c || 0 };
      });
      setCategories(catsWithCount);

      const latest = db.getAllSync(`
        SELECT a.*, c.icon as catIcon, c.color as catColor, c.name as catName 
        FROM Accounts a 
        LEFT JOIN Categories c ON a.categoryId = c.id 
        ORDER BY a.created_at DESC 
        LIMIT 5
      `);
      setLatestAccounts(latest);
    } catch (e) {
      console.warn('Error loading data', e);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData])
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.welcome}>Welcome back</Text>
            <Text style={styles.name2}>Usuario</Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={logout}>
            <Ionicons name="log-out-outline" size={24} color="#FFF" />
          </TouchableOpacity>
        </View>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={20} color="#A3B1AA" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor="#A3B1AA"
          />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>My Accounts</Text>
        <View style={styles.categoriesContainer}>
          {categories.map((cat) => (
            <TouchableOpacity key={cat.id} style={styles.categoryCard}>
              <View style={[styles.iconContainer, { backgroundColor: cat.color + '20' }]}>
                <Ionicons name={cat.icon as any} size={28} color={cat.color} />
              </View>
              <Text style={styles.categoryName} numberOfLines={1}>{cat.name}</Text>
              <Text style={styles.categoryCount}>{cat.count} passwords</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Latest Account</Text>
        {latestAccounts.map((acc, index) => (
          <View key={index} style={styles.accountCard}>
            <View style={[styles.accountIcon, { backgroundColor: acc.catColor + '20' }]}>
              <Ionicons name={acc.catIcon as any} size={24} color={acc.catColor} />
            </View>
            <View style={styles.accountInfo}>
              <Text style={styles.accountTitle}>{acc.title}</Text>
              <Text style={styles.accountSubtitle}>{acc.username || 'Nota Secreta'}</Text>
              <Text style={styles.accountPassword}>********</Text>
            </View>
            <TouchableOpacity>
              <Ionicons name="ellipsis-vertical" size={20} color="#A3B1AA" />
            </TouchableOpacity>
          </View>
        ))}
        {latestAccounts.length === 0 && (
          <Text style={styles.emptyText}>No accounts added yet.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#131915', padding: 20 },
  header: { marginTop: 40, marginBottom: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  logoutButton: { padding: 8, backgroundColor: '#1E2420', borderRadius: 12, borderWidth: 1, borderColor: '#36453D' },
  welcome: { color: '#A3B1AA', fontSize: 16 },
  name: { color: '#FFF', fontSize: 24, fontWeight: 'bold' },
  name2: { color: '#afe9f7ff', fontSize: 24, fontWeight: 'bold' },
  searchContainer: {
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
  sectionTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginVertical: 15 },
  categoriesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48%',
    backgroundColor: '#1E2420',
    padding: 15,
    borderRadius: 16,
    marginBottom: 15,
    alignItems: 'center',
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryName: { color: '#FFF', fontWeight: 'bold', fontSize: 14, marginBottom: 4 },
  categoryCount: { color: '#A3B1AA', fontSize: 12 },
  accountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E2420',
    padding: 15,
    borderRadius: 16,
    marginBottom: 10,
  },
  accountIcon: {
    width: 50,
    height: 50,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  accountInfo: { flex: 1 },
  accountTitle: { color: '#FFF', fontWeight: 'bold', fontSize: 16, marginBottom: 2 },
  accountSubtitle: { color: '#A3B1AA', fontSize: 12, marginBottom: 2 },
  accountPassword: { color: '#A3B1AA', fontSize: 12, letterSpacing: 2 },
  emptyText: { color: '#A3B1AA', textAlign: 'center', marginTop: 20 },
});
