import 'react-native-gesture-handler';
import React from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { ComplaintProvider } from './src/context/ComplaintContext';
import { AppNavigator } from './src/navigation';
import ErrorBoundary from './src/components/ErrorBoundary';
import { COLORS } from './src/theme/colors';
import { DialogProvider } from './src/components/AppDialogProvider';

const App = () => (
  <SafeAreaProvider>
    <ErrorBoundary>
      <AuthProvider>
        <ComplaintProvider>
          <DialogProvider>
            <NavigationContainer>
              <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
              <AppNavigator />
            </NavigationContainer>
          </DialogProvider>
        </ComplaintProvider>
      </AuthProvider>
    </ErrorBoundary>
  </SafeAreaProvider>
);

export default App;
