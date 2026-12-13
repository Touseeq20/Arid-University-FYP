import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme/colors';
import { Home, List, PlusCircle, LayoutDashboard } from 'lucide-react-native';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Student Screens
import StudentDashboard from '../screens/student/StudentDashboard';
import CreateComplaint from '../screens/student/CreateComplaint';
import ComplaintList from '../screens/student/ComplaintList';
import ComplaintDetail from '../screens/student/ComplaintDetail';

// Admin Screens
import AdminDashboard from '../screens/admin/AdminDashboard';
import AdminComplaintDetail from '../screens/admin/AdminComplaintDetail';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const AuthNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const StudentTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.textMuted,
      tabBarStyle: {
        height: 65,
        paddingBottom: 10,
        paddingTop: 10,
        backgroundColor: COLORS.white,
        borderTopWidth: 1,
        borderTopColor: COLORS.divider,
      },
      tabBarIcon: ({ color, size }) => {
        if (route.name === 'Dashboard') return <Home size={size} color={color} />;
        if (route.name === 'ComplaintList') return <List size={size} color={color} />;
        if (route.name === 'CreateComplaint') return <PlusCircle size={size} color={color} />;
        return null;
      },
    })}
  >
    <Tab.Screen name="Dashboard" component={StudentDashboard} />
    <Tab.Screen name="CreateComplaint" component={CreateComplaint} options={{ title: 'New' }} />
    <Tab.Screen name="ComplaintList" component={ComplaintList} options={{ title: 'My Complaints' }} />
  </Tab.Navigator>
);

const StudentNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="StudentMain" component={StudentTabs} />
    <Stack.Screen name="ComplaintDetail" component={ComplaintDetail} />
    <Stack.Screen name="CreateComplaint" component={CreateComplaint} />
  </Stack.Navigator>
);

const AdminNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AdminDashboard" component={AdminDashboard} />
    <Stack.Screen name="AdminComplaintDetail" component={AdminComplaintDetail} />
  </Stack.Navigator>
);

export const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) return null; // Or a splash screen

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      ) : user.role === 'admin' ? (
        <Stack.Screen name="Admin" component={AdminNavigator} />
      ) : (
        <Stack.Screen name="Student" component={StudentNavigator} />
      )}
    </Stack.Navigator>
  );
};
