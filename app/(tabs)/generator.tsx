import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import Slider from '@react-native-community/slider';

export default function Generator() {
  const [password, setPassword] = useState('');
  const [length, setLength] = useState(16);
  const [includeDigits, setIncludeDigits] = useState(true);
  const [includeLetters, setIncludeLetters] = useState(true);
  const [includeSymbols, setIncludeSymbols] = useState(true);
  const [avoidSimilar, setAvoidSimilar] = useState(false);

  const generatePassword = () => {
    let charset = '';
    const letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const digits = '0123456789';
    const symbols = '!@#$%^&*()_+~`|}{[]:;?><,./-=';
    const similarChars = 'il1Lo0O';

    if (includeLetters) charset += letters;
    if (includeDigits) charset += digits;
    if (includeSymbols) charset += symbols;

    if (avoidSimilar) {
      for (const char of similarChars) {
        charset = charset.split(char).join('');
      }
    }

    if (!charset) {
      setPassword('');
      return;
    }

    let newPassword = '';
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * charset.length);
      newPassword += charset[randomIndex];
    }
    setPassword(newPassword);
  };

  useEffect(() => {
    generatePassword();
  }, [length, includeDigits, includeLetters, includeSymbols, avoidSimilar]);

  const copyToClipboard = async () => {
    if (password) {
      await Clipboard.setStringAsync(password);
      Alert.alert('Copiado', 'Contraseña copiada al portapapeles');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
         <TouchableOpacity style={styles.backButton}>
           <Ionicons name="arrow-back" size={24} color="#FFF" />
         </TouchableOpacity>
         <Text style={styles.headerTitle}>Password Generator</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.previewCard}>
          <TouchableOpacity style={styles.refreshBtn} onPress={generatePassword}>
            <Ionicons name="refresh" size={20} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.passwordText}>{password || 'Seleccione opciones'}</Text>
          <View style={styles.strengthBar}>
            <View style={[styles.strengthFill, { width: `${Math.min((length / 40) * 100, 100)}%` }]} />
          </View>
          <Text style={styles.strengthText}>Lets make this password stronger</Text>
        </View>

        <View style={styles.optionsContainer}>
          <Text style={styles.optionsTitle}>Options</Text>
          
          <Text style={styles.optionLabel}>Length</Text>
          <View style={styles.sliderRow}>
            <Text style={styles.sliderValue}>4</Text>
            {/* Si el Slider causa error al no estar instalado, comentarlo o usar uno custom, 
                pero asumo que puedo requerirlo o usar uno basico */}
            <Slider
              style={{ flex: 1, marginHorizontal: 15 }}
              minimumValue={4}
              maximumValue={40}
              step={1}
              value={length}
              onValueChange={setLength}
              minimumTrackTintColor="#4ADE80"
              maximumTrackTintColor="#A3B1AA"
              thumbTintColor="#FFF"
            />
            <Text style={styles.sliderValue}>40</Text>
          </View>
          <Text style={styles.currentLengthVal}>Current: {length}</Text>

          <View style={styles.optionRow}>
            <Text style={styles.optionText}>Digits (e.g. 345)</Text>
            <Switch 
              value={includeDigits} 
              onValueChange={setIncludeDigits} 
              trackColor={{ false: '#36453D', true: '#4ADE80' }}
              thumbColor={includeDigits ? '#FFF' : '#A3B1AA'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.optionText}>Letters (e.g. Aa)</Text>
            <Switch 
              value={includeLetters} 
              onValueChange={setIncludeLetters} 
              trackColor={{ false: '#36453D', true: '#4ADE80' }}
              thumbColor={includeLetters ? '#FFF' : '#A3B1AA'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.optionText}>Symbols (e.g. @$#)</Text>
            <Switch 
              value={includeSymbols} 
              onValueChange={setIncludeSymbols} 
              trackColor={{ false: '#36453D', true: '#4ADE80' }}
              thumbColor={includeSymbols ? '#FFF' : '#A3B1AA'}
            />
          </View>

          <View style={styles.optionRow}>
            <Text style={styles.optionText}>Similar characters (e.g. i L 1)</Text>
            <Switch 
              value={avoidSimilar} 
              onValueChange={setAvoidSimilar} 
              trackColor={{ false: '#36453D', true: '#4ADE80' }}
              thumbColor={avoidSimilar ? '#FFF' : '#A3B1AA'}
            />
          </View>

          <TouchableOpacity style={styles.copyButton} onPress={copyToClipboard}>
            <Text style={styles.copyButtonText}>Copy password</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#131915', padding: 20 },
  header: { marginTop: 40, flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  backButton: { marginRight: 15 },
  headerTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  previewCard: {
    backgroundColor: '#1E2420',
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#36453D',
  },
  refreshBtn: { position: 'absolute', top: 15, right: 15 },
  passwordText: { color: '#FFF', fontSize: 24, fontWeight: 'bold', marginVertical: 20, letterSpacing: 1, textAlign: 'center' },
  strengthBar: { height: 4, backgroundColor: '#36453D', width: '100%', borderRadius: 2, marginBottom: 10, overflow: 'hidden' },
  strengthFill: { height: '100%', backgroundColor: '#4ADE80' },
  strengthText: { color: '#A3B1AA', fontSize: 12 },
  optionsContainer: { paddingVertical: 10 },
  optionsTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  optionLabel: { color: '#FFF', fontSize: 14, marginBottom: 10 },
  sliderRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  sliderValue: { color: '#A3B1AA', fontSize: 12 },
  currentLengthVal: { color: '#A3B1AA', fontSize: 12, marginBottom: 20, textAlign: 'center' },
  optionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  optionText: { color: '#FFF', fontSize: 14 },
  copyButton: {
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  copyButtonText: { color: '#4ADE80', fontWeight: 'bold', fontSize: 16 },
});
