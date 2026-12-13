import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { ComplaintProvider } from './src/context/ComplaintContext';
import { AppNavigator } from './src/navigation';
import { StatusBar } from 'react-native';

const App = () => {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ComplaintProvider>
          <NavigationContainer>
            <StatusBar barStyle="dark-content" backgroundColor="#F1F5F9" />
            <AppNavigator />
          </NavigationContainer>
        </ComplaintProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;