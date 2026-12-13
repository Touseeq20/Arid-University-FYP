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
import { DialogProvider } from './src/components/AppDialogProvider';

const AppContent = () => {
  const [splashVisible, setSplashVisible] = useState(true);
  const { loading } = useAuth();

  // The navigator mounts immediately behind the splash, so auth/database work
  // completes underneath. When ready, the splash simply fades out (opacity
  // only, no slide) and the already-loaded Login/Dashboard is revealed
  // smoothly — no hard cut and no bottom-up modal animation.
  return (
    <View style={{ flex: 1, backgroundColor: '#04351C' }}>
      <NavigationContainer>
        <StatusBar
          barStyle={splashVisible ? 'light-content' : 'dark-content'}
          backgroundColor={splashVisible ? '#04351C' : COLORS.background}
        />
        <AppNavigator />
      </NavigationContainer>

      {splashVisible ? (
        <AnimatedSplash ready={!loading} onFinish={() => setSplashVisible(false)} />
      ) : null}
    </View>
  );
};

const App = () => (
  <SafeAreaProvider>
    <ErrorBoundary>
      <AuthProvider>
        <ComplaintProvider>
          <DialogProvider>
            <AppContent />
          </DialogProvider>
        </ComplaintProvider>
      </AuthProvider>
    </ErrorBoundary>
  </SafeAreaProvider>
);

export default App;
