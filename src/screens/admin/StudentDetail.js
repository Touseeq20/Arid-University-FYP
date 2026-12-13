import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import Avatar from '../../components/Avatar';
import ComplaintCard from '../../components/ComplaintCard';
import { useComplaints } from '../../context/ComplaintContext';
import { getUserById } from '../../db/database';
import {
  Mail,
  Phone,
  GraduationCap,
  Hash,
  Inbox,
  Clock,
  CheckCircle,
} from 'lucide-react-native';

const StudentDetail = ({ route, navigation }) => {
  const { studentId } = route.params;
  const { complaints } = useComplaints();
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await getUserById(studentId);
        if (mounted) setStudent(data);
      } catch (e) {
        // ignore
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [studentId]);

  const studentComplaints = useMemo(
    () => complaints.filter((c) => c.studentId === studentId),
    [complaints, studentId]
  );

  const stats = useMemo(() => {
    const open = studentComplaints.filter(
      (c) => c.status !== 'Resolved' && c.status !== 'Rejected'
    ).length;
    const resolved = studentComplaints.filter((c) => c.status === 'Resolved').length;
    return { total: studentComplaints.length, pending: open, resolved };
  }, [studentComplaints]);

  if (loading) {
    return (
      <View style={styles.container}>
        <Header title="Student Details" showBack />
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      </View>
    );
  }

  if (!student) {
    return (
      <View style={styles.container}>
        <Header title="Student Details" showBack />
        <View style={styles.loading}>
          <Text style={styles.notFoundText}>Student not found.</Text>
        </View>
      </View>
    );
  }

  const infoRow = (Icon, label, value) => (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Icon size={14} color={COLORS.primary} />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || 'Not provided'}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header title="Student Details" showBack />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <LinearGradient colors={GRADIENTS.primaryDark} style={styles.hero}>
          <Avatar uri={student.avatar} name={student.name} size={80} />
          <Text style={styles.heroName}>{student.name}</Text>
          <Text style={styles.heroRoll}>{student.rollNumber || 'Roll number not set'}</Text>
          <View style={styles.heroChip}>
            <GraduationCap size={12} color={COLORS.white} />
            <Text style={styles.heroChipText}>
              {student.department || 'Department not set'}
              {student.semester ? ` • Semester ${student.semester}` : ''}
            </Text>
          </View>

          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.total}</Text>
              <Text style={styles.heroStatLabel}>Total</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.pending}</Text>
              <Text style={styles.heroStatLabel}>Open</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.resolved}</Text>
              <Text style={styles.heroStatLabel}>Resolved</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.infoCard}>
          {infoRow(Mail, 'University Email', student.email)}
          <View style={styles.infoDivider} />
          {infoRow(Phone, 'Phone Number', student.phone)}
          <View style={styles.infoDivider} />
          {infoRow(GraduationCap, 'Department', student.department)}
          <View style={styles.infoDivider} />
          {infoRow(Hash, 'Roll Number', student.rollNumber)}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Complaints ({studentComplaints.length})</Text>
        </View>

        {studentComplaints.length > 0 ? (
          studentComplaints.map((item) => (
            <ComplaintCard
              key={item.id}
              complaint={item}
              onPress={() =>
                navigation.navigate('AdminComplaintDetail', { complaintId: item.id })
              }
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Inbox size={30} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>No complaints yet</Text>
            <Text style={styles.emptyText}>This student has not submitted any complaints.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  hero: {
    borderRadius: 24,
    paddingVertical: 24,
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  heroName: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
    color: COLORS.white,
    marginTop: 12,
  },
  heroRoll: {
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
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 18,
    width: '100%',
    paddingHorizontal: 24,
  },
  heroStat: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    color: COLORS.white,
  },
  heroStatLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 1,
    textTransform: 'uppercase',
  },
  heroDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoText: {
    flex: 1,
  },
  infoLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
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
    marginVertical: 10,
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 14,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 18,
    color: COLORS.text,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 34,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  emptyTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    color: COLORS.text,
    marginTop: 10,
  },
  emptyText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
});

export default StudentDetail;
