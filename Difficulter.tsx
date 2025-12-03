import React from 'react';
import { View, Text, StyleSheet,TouchableOpacity } from 'react-native';
import { styles } from './style';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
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
const Difficulter = ({ navigation }: ChoixProps)  => {
  function gotonouveau1() {
    navigation.navigate('Nouveau', { vitesse: 800 });
  
  }
  function gotonouveau2() {
    navigation.navigate('Nouveau', { vitesse: 250 });
  
  }
  function gotonouveau3() {
    navigation.navigate('Nouveau', { vitesse: 100 });
  
  }
  return (
    <View>
          <TouchableOpacity style={styles.button} onPressOut={gotonouveau1} >
            <Text style={styles.buttonText}>FACILE</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPressOut={gotonouveau2} >
          <Text style={styles.buttonText}>iNTERMEDIAIRE</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.button} onPressOut={gotonouveau3} >
          <Text style={styles.buttonText}>DIFFICILLE</Text>
          </TouchableOpacity>
          
    </View>
  );
};
export default Difficulter;
