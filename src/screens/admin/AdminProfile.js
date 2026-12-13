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
import Avatar from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useDialog } from '../../components/AppDialogProvider';
import { Camera, LogOut, Mail, ShieldCheck, Building2, UserCog } from 'lucide-react-native';

const AdminProfile = () => {
  const { user, updateProfile, logout } = useAuth();
  const dialog = useDialog();
  const [name, setName] = useState(user?.name || '');
  const [department, setDepartment] = useState(user?.department || '');
  const [office, setOffice] = useState(user?.office || '');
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
      await updateProfile({ name, department, office, phone, avatar });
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
      message: 'Are you sure you want to sign out of the admin console?',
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
      <Header title="Admin Profile" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient colors={GRADIENTS.primaryDark} style={styles.hero}>
          <View style={styles.heroDecor1} />
          <View style={styles.heroDecor2} />
          <TouchableOpacity style={styles.avatarWrap} onPress={handlePhoto} activeOpacity={0.9}>
            <Avatar uri={avatar} name={name || user.name} size={92} />
            <View style={styles.cameraBadge}>
              <Camera size={14} color={COLORS.white} />
            </View>
          </TouchableOpacity>
          <Text style={styles.heroName}>{name || user.name}</Text>
          <Text style={styles.heroRole}>{user.email}</Text>
          <View style={styles.heroChip}>
            <ShieldCheck size={12} color={COLORS.white} />
            <Text style={styles.heroChipText}>
              Administrator • {department || 'Registrar Office'}
            </Text>
          </View>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <UserCog size={15} color={COLORS.primary} />
            <Text style={styles.cardTitle}>Staff Information</Text>
          </View>

          <InputField label="Full Name" value={name} onChangeText={setName} placeholder="Your name" />
          <InputField
            label="Department / Office"
            value={department}
            onChangeText={setDepartment}
            placeholder="e.g. Registrar Office"
          />
          <InputField
            label="Office Location"
            value={office}
            onChangeText={setOffice}
            placeholder="e.g. Admin Block, Room 204"
          />
          <InputField
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            placeholder="e.g. 0300 1234567"
            keyboardType="phone-pad"
          />

          <CustomButton title="Save Changes" onPress={handleSave} loading={saving} />
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Mail size={16} color={COLORS.textMuted} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Official Email</Text>
              <Text style={styles.infoValue}>{user.email}</Text>
            </View>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Building2 size={16} color={COLORS.textMuted} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Office Location</Text>
              <Text style={styles.infoValue}>{office || 'Not set'}</Text>
            </View>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <ShieldCheck size={16} color={COLORS.textMuted} />
            <View style={styles.infoText}>
              <Text style={styles.infoLabel}>Account Type</Text>
              <Text style={styles.infoValue}>Administrator Account</Text>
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
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  heroDecor1: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -50,
    right: -30,
  },
  heroDecor2: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -30,
    left: -10,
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

export default AdminProfile;
