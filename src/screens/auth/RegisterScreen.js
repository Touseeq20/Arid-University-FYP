import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { COLORS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import InputField from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import Chip from '../../components/Chip';
import BrandLogo from '../../components/BrandLogo';
import { DEPARTMENTS, SEMESTERS } from '../../utils/dummyData';
import { useAuth } from '../../context/AuthContext';
import { ChevronLeft } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const RegisterScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [semester, setSemester] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();

  const validate = () => {
    if (!name.trim()) return 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return 'Please enter a valid email address.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    if (!department) return 'Please select your department.';
    if (!semester) return 'Please select your semester.';
    if (!rollNumber.trim()) return 'Please enter your roll number.';
    return null;
  };

  const handleRegister = async () => {
    const problem = validate();
    if (problem) {
      Alert.alert('Missing Information', problem);
      return;
    }

    setLoading(true);
    try {
      const result = await register({
        name,
        email,
        password,
        department,
        rollNumber,
        semester,
        phone,
      });
      if (result.success) {
        Alert.alert('Account Created', 'Your student account is ready. Please sign in.');
        navigation.navigate('Login');
      } else {
        Alert.alert('Registration Failed', result.message);
      }
    } catch (e) {
      Alert.alert('Error', 'Could not create your account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 8, paddingBottom: insets.bottom + 28 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <ChevronLeft size={22} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Student Registration</Text>
          <View style={styles.backButton} />
        </View>

        <View style={styles.intro}>
          <View style={styles.iconCircle}>
            <BrandLogo width={34} height={34} />
          </View>
          <Text style={styles.title}>Create your account</Text>
          <Text style={styles.subtitle}>
            Register with your university details to submit and track complaints.
          </Text>
        </View>

        <View style={styles.card}>
          <InputField
            label="Full Name"
            placeholder="e.g. Ahmed Ali"
            value={name}
            onChangeText={setName}
          />
          <InputField
            label="University Email"
            placeholder="name@uaar.edu.pk"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <InputField
            label="Roll Number"
            placeholder="e.g. CS-21-001"
            value={rollNumber}
            onChangeText={setRollNumber}
            autoCapitalize="characters"
          />
          <InputField
            label="Phone Number (optional)"
            placeholder="e.g. 0300 1234567"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Text style={styles.sectionLabel}>Department</Text>
          <View style={styles.chipWrap}>
            {DEPARTMENTS.map((dept) => (
              <Chip
                key={dept}
                label={dept}
                active={department === dept}
                onPress={() => setDepartment(dept)}
              />
            ))}
          </View>

          <Text style={styles.sectionLabel}>Semester</Text>
          <View style={styles.chipWrap}>
            {SEMESTERS.map((sem) => (
              <Chip
                key={sem}
                label={`Sem ${sem}`}
                active={semester === sem}
                onPress={() => setSemester(sem)}
              />
            ))}
          </View>

          <InputField
            label="Password"
            placeholder="Minimum 6 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <InputField
            label="Confirm Password"
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <CustomButton
            title="Create Account"
            onPress={handleRegister}
            loading={loading}
            style={styles.registerButton}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.signInText}>Sign In</Text>
            </TouchableOpacity>
          </View>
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
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  topTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    fontSize: 11,
  },
  intro: {
    alignItems: 'center',
    paddingHorizontal: 24,
    marginTop: 4,
    marginBottom: 20,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 18,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  title: {
    ...TYPOGRAPHY.h2,
    fontSize: 24,
    color: COLORS.text,
  },
  subtitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 22,
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  registerButton: {
    marginTop: 16,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  footerText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  signInText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.primary,
    fontWeight: '800',
  },
});

export default RegisterScreen;
