import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import TabBar from './TabBar';
import BrandLogo from '../components/BrandLogo';
import {
  Home,
  List,
  PlusCircle,
  User,
  LayoutDashboard,
  ClipboardList,
  Users,
} from 'lucide-react-native';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Student Screens
import StudentDashboard from '../screens/student/StudentDashboard';
import CreateComplaint from '../screens/student/CreateComplaint';
import ComplaintList from '../screens/student/ComplaintList';
import ComplaintDetail from '../screens/student/ComplaintDetail';
import ProfileScreen from '../screens/student/ProfileScreen';
import Notifications from '../screens/student/Notifications';

// Admin Screens
import AdminDashboard from '../screens/admin/AdminDashboard';
import AdminComplaints from '../screens/admin/AdminComplaints';
import AdminStudents from '../screens/admin/AdminStudents';
import AdminProfile from '../screens/admin/AdminProfile';
import AdminComplaintDetail from '../screens/admin/AdminComplaintDetail';
import StudentDetail from '../screens/admin/StudentDetail';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const commonScreenOptions = {
  headerShown: false,
  tabBarActiveTintColor: COLORS.primary,
  tabBarInactiveTintColor: COLORS.textMuted,
  tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
};

const AuthNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

const StudentTabs = () => (
  <Tab.Navigator
    tabBar={(props) => <TabBar {...props} />}
    screenOptions={({ route }) => ({
      ...commonScreenOptions,
      tabBarIcon: ({ color, size, focused }) => {
        const strokeWidth = focused ? 2.4 : 2;
        if (route.name === 'Dashboard')
          return <Home size={size} color={color} strokeWidth={strokeWidth} />;
        if (route.name === 'NewComplaint')
          return <PlusCircle size={size} color={color} strokeWidth={strokeWidth} />;
        if (route.name === 'MyComplaints')
          return <List size={size} color={color} strokeWidth={strokeWidth} />;
        return <User size={size} color={color} strokeWidth={strokeWidth} />;
      },
    })}
  >
    <Tab.Screen name="Dashboard" component={StudentDashboard} options={{ title: 'Home' }} />
    <Tab.Screen name="NewComplaint" component={CreateComplaint} options={{ title: 'New' }} />
    <Tab.Screen name="MyComplaints" component={ComplaintList} options={{ title: 'My Complaints' }} />
    <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
  </Tab.Navigator>
);

const StudentNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="StudentMain" component={StudentTabs} />
    <Stack.Screen name="ComplaintDetail" component={ComplaintDetail} />
    <Stack.Screen name="Notifications" component={Notifications} />
  </Stack.Navigator>
);

const AdminTabs = () => (
  <Tab.Navigator
    tabBar={(props) => <TabBar {...props} />}
    screenOptions={({ route }) => ({
      ...commonScreenOptions,
      tabBarIcon: ({ color, size, focused }) => {
        const strokeWidth = focused ? 2.4 : 2;
        if (route.name === 'Overview')
          return <LayoutDashboard size={size} color={color} strokeWidth={strokeWidth} />;
        if (route.name === 'Complaints')
          return <ClipboardList size={size} color={color} strokeWidth={strokeWidth} />;
        if (route.name === 'Students')
          return <Users size={size} color={color} strokeWidth={strokeWidth} />;
        return <User size={size} color={color} strokeWidth={strokeWidth} />;
      },
    })}
  >
    <Tab.Screen name="Overview" component={AdminDashboard} options={{ title: 'Overview' }} />
    <Tab.Screen name="Complaints" component={AdminComplaints} options={{ title: 'Complaints' }} />
    <Tab.Screen name="Students" component={AdminStudents} options={{ title: 'Students' }} />
    <Tab.Screen name="AdminProfile" component={AdminProfile} options={{ title: 'Profile' }} />
  </Tab.Navigator>
);

const AdminNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AdminMain" component={AdminTabs} />
    <Stack.Screen name="AdminComplaintDetail" component={AdminComplaintDetail} />
    <Stack.Screen name="StudentDetail" component={StudentDetail} />
  </Stack.Navigator>
);

const Splash = () => (
  <View style={styles.splash}>
    <View style={styles.logoCircle}>
      <BrandLogo width={80} height={80} />
    </View>
    <Text style={styles.splashTitle}>CampusCare</Text>
    <Text style={styles.splashSub}>Loading your portal…</Text>
    <ActivityIndicator size="small" color={COLORS.primary} style={{ marginTop: 16 }} />
  </View>
);

export const AppNavigator = () => {
  const { user, loading } = useAuth();

  if (loading) return <Splash />;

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

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14,
  },
  splashTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
    color: COLORS.text,
  },
  splashSub: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
});
