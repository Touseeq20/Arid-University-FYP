import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { COLORS, GRADIENTS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import InputField from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import BrandLogo from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { GraduationCap, ShieldCheck, Mail, KeyRound, Sparkles } from 'lucide-react-native';

const DEMO = {
  student: { email: 'student@uni.edu', password: 'password123' },
  admin: { email: 'admin@uni.edu', password: 'password123' },
};

const LoginScreen = ({ navigation }) => {
  const [role, setRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();

  const switchRole = (nextRole) => {
    setRole(nextRole);
    setError('');
  };

  const fillDemo = () => {
    const demo = DEMO[role];
    setEmail(demo.email);
    setPassword(demo.password);
    setError('');
  };

  const handleLogin = async () => {
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }
    setLoading(true);
    try {
      const result = await login(email, password, role);
      if (!result.success) {
        setError(result.message);
      }
    } catch (e) {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={GRADIENTS.primaryDark} style={styles.hero}>
          <View style={styles.logoCircle}>
            <BrandLogo width={72} height={72} />
          </View>
          <Text style={styles.university}>PMAS Arid Agriculture University</Text>
          <Text style={styles.city}>Rawalpindi</Text>
          <Text style={styles.appName}>CampusCare</Text>
          <Text style={styles.tagline}>Smart Complaint Management System</Text>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.roleTabs}>
            <TouchableOpacity
              style={[styles.roleTab, role === 'student' && styles.roleTabActive]}
              onPress={() => switchRole('student')}
              activeOpacity={0.85}
            >
              <GraduationCap
                size={18}
                color={role === 'student' ? COLORS.primary : COLORS.textMuted}
              />
              <Text style={[styles.roleTabText, role === 'student' && styles.roleTabTextActive]}>
                Student
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.roleTab, role === 'admin' && styles.roleTabActive]}
              onPress={() => switchRole('admin')}
              activeOpacity={0.85}
            >
              <ShieldCheck
                size={18}
                color={role === 'admin' ? COLORS.primary : COLORS.textMuted}
              />
              <Text style={[styles.roleTabText, role === 'admin' && styles.roleTabTextActive]}>
                Admin
              </Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.welcome}>
            {role === 'student' ? 'Welcome back' : 'Administrator access'}
          </Text>
          <Text style={styles.subtitle}>
            {role === 'student'
              ? 'Sign in to submit and track your complaints.'
              : 'Sign in with your staff account to manage complaints.'}
          </Text>

          <View style={styles.form}>
            <InputField
              label="Email Address"
              placeholder="name@uaar.edu.pk"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <InputField
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {error ? <Text style={styles.errorText}>{error}</Text> : null}

            <CustomButton
              title={role === 'student' ? 'Sign In as Student' : 'Sign In as Admin'}
              onPress={handleLogin}
              loading={loading}
              style={styles.loginButton}
            />
          </View>

          <TouchableOpacity style={styles.demoBox} onPress={fillDemo} activeOpacity={0.8}>
            <Sparkles size={14} color={COLORS.secondary} />
            <View style={styles.demoTextBox}>
              <Text style={styles.demoTitle}>Demo {role === 'student' ? 'student' : 'admin'} account</Text>
              <Text style={styles.demoText}>
                {DEMO[role].email}  •  {DEMO[role].password}
              </Text>
            </View>
            <Text style={styles.demoFill}>Fill</Text>
          </TouchableOpacity>

          {role === 'student' ? (
            <View style={styles.footer}>
              <Text style={styles.footerText}>New here? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                <Text style={styles.signUpText}>Create student account</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.footer}>
              <Mail size={14} color={COLORS.textMuted} />
              <Text style={styles.adminNote}>
                Admin accounts are issued by the university IT office.
              </Text>
            </View>
          )}
        </View>

        <View style={styles.poweredBy}>
          <KeyRound size={12} color={COLORS.textMuted} />
          <Text style={styles.poweredText}>
            Secured login • AI-powered complaint handling
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  hero: {
    paddingTop: 56,
    paddingBottom: 72,
    paddingHorizontal: 24,
    alignItems: 'center',
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  logoCircle: {
    width: 94,
    height: 94,
    borderRadius: 47,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    ...SHADOWS.medium,
  },
  university: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
    color: COLORS.white,
    textAlign: 'center',
    fontWeight: '700',
  },
  city: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.72)',
    marginTop: 2,
  },
  appName: {
    ...TYPOGRAPHY.h1,
    fontSize: 34,
    color: COLORS.white,
    marginTop: 14,
    letterSpacing: 0.5,
  },
  tagline: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.85)',
    marginTop: 4,
  },
  card: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    marginTop: -44,
    borderRadius: 24,
    padding: 22,
    ...SHADOWS.medium,
  },
  roleTabs: {
    flexDirection: 'row',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 14,
    padding: 4,
    marginBottom: 20,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 11,
  },
  roleTabActive: {
    backgroundColor: COLORS.white,
    ...SHADOWS.soft,
  },
  roleTabText: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginLeft: 6,
  },
  roleTabTextActive: {
    color: COLORS.primary,
  },
  welcome: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
    color: COLORS.text,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 20,
    lineHeight: 19,
  },
  form: {
    width: '100%',
  },
  errorText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.danger,
    marginBottom: 10,
    marginTop: -4,
  },
  loginButton: {
    marginTop: 8,
  },
  demoBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.secondary + '12',
    borderWidth: 1,
    borderColor: COLORS.secondary + '40',
    borderRadius: 14,
    padding: 12,
    marginTop: 16,
  },
  demoTextBox: {
    flex: 1,
    marginLeft: 8,
  },
  demoTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.secondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  demoText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  demoFill: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '800',
    color: COLORS.primary,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    flexWrap: 'wrap',
  },
  footerText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  signUpText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.primary,
    fontWeight: '800',
  },
  adminNote: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: 6,
    textAlign: 'center',
  },
  poweredBy: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    paddingHorizontal: 24,
  },
  poweredText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.textMuted,
    marginLeft: 6,
  },
});

export default LoginScreen;
