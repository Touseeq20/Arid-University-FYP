import 'react-native-gesture-handler';
import React, { useState } from 'react';
import { View, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { ComplaintProvider } from './src/context/ComplaintContext';
import { AppNavigator } from './src/navigation';
import AnimatedSplash from './src/components/AnimatedSplash';
import ErrorBoundary from './src/components/ErrorBoundary';
import { COLORS } from './src/theme/colors';

const AppContent = () => {
  const [splashDone, setSplashDone] = useState(false);
  const { loading } = useAuth();

  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer>
        <StatusBar
          barStyle={splashDone ? 'dark-content' : 'light-content'}
          backgroundColor={splashDone ? COLORS.background : '#04351C'}
        />
        <AppNavigator />
      </NavigationContainer>
      {!splashDone ? (
        <AnimatedSplash ready={!loading} onFinish={() => setSplashDone(true)} />
      ) : null}
    </View>
  );
};

const App = () => (
  <SafeAreaProvider>
    <ErrorBoundary>
      <AuthProvider>
        <ComplaintProvider>
          <AppContent />
        </ComplaintProvider>
      </AuthProvider>
    </ErrorBoundary>
  </SafeAreaProvider>
);

export default App;
