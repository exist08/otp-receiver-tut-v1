import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../src/screens/HomeScreen';
import Otplistener from './screens/Otplistener';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {/* Add your screens here */}
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Otplistener" component={Otplistener} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}