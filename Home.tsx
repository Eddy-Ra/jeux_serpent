import React , { useEffect, useState } from 'react';
import { View, Text, StyleSheet,TouchableOpacity, SafeAreaView, Button } from 'react-native';
import { styles } from './style';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import SQLite, { SQLiteDatabase } from 'react-native-sqlite-storage';

SQLite.enablePromise(true);

const DB_NAME = 'SnakeScore.db';
const TABLE_NAME = 'scores';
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

const Home = ({ navigation }: ChoixProps)  => {
  function gotonouveau() {
    navigation.navigate('Difficulter');
  
  }
  function Meilleur_Sc(){
    navigation.navigate('Meilleur Score');
  }
  function Vitesse(){
    navigation.navigate('Choix vitesse');
  }
 
  

  return (
    <View >
          <TouchableOpacity style={styles.button} onPressOut={gotonouveau} >
            <Text style={styles.buttonText}>Jouer</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPressOut={Vitesse} >
          <Text style={styles.buttonText}>Choix de vitesse</Text>
          </TouchableOpacity>   
          <TouchableOpacity style={styles.button} onPressOut={Meilleur_Sc} >
          <Text style={styles.buttonText}>Meuilleur score</Text>
          </TouchableOpacity>          
    </View>
  );
};
export default Home;


