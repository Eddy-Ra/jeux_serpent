import React , { useEffect, useState } from 'react';
import { View,Alert,TextInput, Text, StyleSheet,TouchableOpacity, SafeAreaView, Button } from 'react-native';

import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';

type RootStackParamList = {
  home: undefined;
};

interface Utilisateurs {
  username: string;
}

type ChoixNavigationProp = NativeStackNavigationProp<RootStackParamList, 'home'>;

interface ChoixProps {
  navigation: ChoixNavigationProp;
}
const Vitesse = ({ navigation }: ChoixProps) => {
  const [vitesse, setVitesse] = useState("50");

  const handleConnexion = () => {
    let vitess=500-vitesse
    navigation.navigate('Nouveau', { vitesse: vitess })
  };

 

  return (
    <View style={styles.container}>
      <Text style={{ color: 'white', marginBottom: 10 }}>Vitesse: {vitesse}</Text>

      <TextInput
        value={vitesse}
        onChangeText={setVitesse}
        placeholder="Vitesse"
        placeholderTextColor="black"
        style={styles.input}
        keyboardType="numeric"
      />
      
      <TouchableOpacity style={styles.button} onPress={handleConnexion}>
        <Text style={styles.buttonText}>Jouer</Text>
      </TouchableOpacity>
     
    </View>
  );
};


const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
// Fond sombre
  },
  input: {
    width: '80%',
    height: 50,
    backgroundColor: "rgba(0, 0, 0, 0.2)",
    color: "white",
    borderRadius: 10,
    paddingHorizontal: 15,
    fontSize: 18,
    bottom:'20%',
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#3498db',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
    bottom:'15%',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
  },
});

export default Vitesse;
