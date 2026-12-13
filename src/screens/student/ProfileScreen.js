import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, GRADIENTS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import InputField from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import Chip from '../../components/Chip';
import Avatar from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../components/AppDialogProvider';
import { DEPARTMENTS, SEMESTERS } from '../../utils/dummyData';
import { Camera, LogOut, Mail, GraduationCap, ShieldCheck, Pencil } from 'lucide-react-native';

const ProfileScreen = () => {
  const { user, updateProfile, logout } = useAuth();
  const dialog = useDialog();
  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [rollNumber, setRollNumber] = useState(user?.rollNumber || '');
  const [semester, setSemester] = useState(user?.semester || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [avatar, setAvatar] = useState(user?.avatar || null);
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const pickFromLibrary = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Allow photo access to change your profile picture.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3,
        base64: true,
      });
      if (!result.canceled && result.assets?.[0]?.base64) {
        setAvatar(`data:image/jpeg;base64,${result.assets[0].base64}`);
      }
    } catch (e) {
      Alert.alert('Error', 'Could not open your photo library.');
    }
  };

  const takePhoto = async () => {
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Needed', 'Allow camera access to take a profile photo.');
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.3,
        base64: true,
      });
      if (!result.canceled && result.assets?.[0]?.base64) {
        setAvatar(`data:image/jpeg;base64,${result.assets[0].base64}`);
      }
    } catch (e) {
      Alert.alert('Error', 'Could not open the camera.');
    }
  };

  const handlePhoto = () => {
    Alert.alert('Profile Photo', 'Choose a source', [
      { text: 'Camera', onPress: takePhoto },
      { text: 'Photo Library', onPress: pickFromLibrary },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Missing Name', 'Your name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name, department, rollNumber, semester, phone, avatar });
      Alert.alert('Saved', 'Your profile has been updated.');
    } catch (e) {
      Alert.alert('Error', 'Could not save your profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    const ok = await dialog.confirm({
      tone: 'logout',
      title: 'Sign Out',
      message: 'Are you sure you want to sign out of your account?',
      confirmText: 'Sign Out',
      cancelText: 'Cancel',
      destructive: true,
    });
    if (ok) logout();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Header title="My Profile" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={GRADIENTS.primaryDark} style={styles.hero}>
          <TouchableOpacity style={styles.avatarWrap} onPress={handlePhoto} activeOpacity={0.9}>
            <Avatar uri={avatar} name={name || user.name} size={92} />
            <View style={styles.cameraBadge}>
              <Camera size={14} color={COLORS.white} />
            </View>
          </TouchableOpacity>
          <Text style={styles.heroName}>{name || user.name}</Text>
          <Text style={styles.heroRole}>Student • {user.email}</Text>
          <View style={styles.heroChip}>
            <GraduationCap size={12} color={COLORS.white} />
            <Text style={styles.heroChipText}>
              {department || 'Department not set'}
              {semester ? ` • Semester ${semester}` : ''}
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Pencil size={15} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Personal Information</Text>
          </View>

          <InputField label="Full Name" value={name} onChangeText={setName} placeholder="Your name" />
          <InputField
            label="Roll Number"
            value={rollNumber}
            onChangeText={setRollNumber}
            placeholder="e.g. CS-21-001"
            autoCapitalize="characters"
          />
          <InputField
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            placeholder="e.g. 0300 1234567"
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

          <CustomButton title="Save Changes" onPress={handleSave} loading={saving} />
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Mail size={16} color={COLORS.textMuted} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>University Email</Text>
              <Text style={styles.infoValue}>{user.email}</Text>
            </View>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <ShieldCheck size={16} color={COLORS.textMuted} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Account Type</Text>
              <Text style={styles.infoValue}>Student Account</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
          <LogOut size={18} color={COLORS.danger} />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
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
  hero: {
    marginHorizontal: 20,
    borderRadius: 24,
    paddingVertical: 24,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: 12,
  },
  cameraBadge: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primaryDark,
  },
  heroName: {
    ...TYPOGRAPHY.h2,
    fontSize: 21,
    color: COLORS.white,
  },
  heroRole: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginTop: 10,
  },
  heroChipText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.white,
    marginLeft: 5,
  },
  card: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    color: COLORS.text,
    marginLeft: 8,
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
  infoCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    marginTop: 16,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoText: {
    marginLeft: 12,
  },
  infoLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  infoValue: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    color: COLORS.text,
    fontWeight: '600',
    marginTop: 1,
  },
  infoDivider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 12,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    height: 50,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.danger + '40',
    backgroundColor: COLORS.danger + '0D',
  },
  logoutText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.danger,
    fontWeight: '700',
    fontSize: 14,
    marginLeft: 8,
  },
});

export default ProfileScreen;
