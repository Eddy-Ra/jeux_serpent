import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import Home from './Home';
import Nouveau from './Nouveau';
import difficulter from './Difficulter';
import Meuilleur from './Meuilleur_score';
import Vitesse from './choix_vitesse';

const Stack = createStackNavigator();

const App = () => {
 
  
  // Demande de permission pour les notifications
  return (
    <NavigationContainer>
      <Stack.Navigator>
      <Stack.Screen name="Home" component={Home} />
      <Stack.Screen name="Meilleur Score" component={Meuilleur} />
      <Stack.Screen name="Choix vitesse" component={Vitesse} />
      <Stack.Screen name="Nouveau" component={Nouveau} />
      <Stack.Screen name="Difficulter" component={difficulter} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App; 