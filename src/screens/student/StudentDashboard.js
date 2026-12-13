import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, GRADIENTS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import ComplaintCard from '../../components/ComplaintCard';
import Avatar from '../../components/Avatar';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { Plus, ChevronRight, Inbox, Bell } from 'lucide-react-native';

const StudentDashboard = ({ navigation }) => {
  const { user } = useAuth();
  const { complaints, refresh, notifications, unreadCount } = useComplaints();
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const studentComplaints = useMemo(
    () => (user ? complaints.filter((c) => c.studentId === user.id) : []),
    [complaints, user]
  );

  const stats = useMemo(() => {
    const submitted = studentComplaints.filter((c) => c.status === 'Submitted').length;
    const active = studentComplaints.filter(
      (c) => c.status === 'Under Review' || c.status === 'In Progress'
    ).length;
    const resolved = studentComplaints.filter((c) => c.status === 'Resolved').length;
    return { total: studentComplaints.length, submitted, active, resolved };
  }, [studentComplaints]);

  const latestNotification = useMemo(
    () => notifications.find((n) => !n.isRead) || null,
    [notifications]
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  if (!user) return null;

  const firstName = user.name.split(' ')[0];

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 12 }]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.topRow}>
          <View style={styles.greetingBlock}>
            <Text style={styles.uniName}>PMAS Arid Agriculture University</Text>
            <Text style={styles.greeting}>{firstName}</Text>
            <Text style={styles.greetingSub}>
              {user.department
                ? `${user.department} • Semester ${user.semester || '-'}`
                : 'Student Portal'}
            </Text>
          </View>
          <View style={styles.topActions}>
            <TouchableOpacity
              style={styles.bellBtn}
              onPress={() => navigation.navigate('Notifications')}
              activeOpacity={0.85}
            >
              <Bell size={19} color={COLORS.primary} />
              {unreadCount > 0 ? (
                <View style={styles.bellBadge}>
                  <Text style={styles.bellBadgeText}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Text>
                </View>
              ) : null}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('Profile')}
              activeOpacity={0.85}
            >
              <Avatar uri={user.avatar} name={user.name} size={46} />
            </TouchableOpacity>
          </View>
        </View>

        <LinearGradient colors={GRADIENTS.primary} style={styles.hero}>
          <View style={styles.heroDecor1} />
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.total}</Text>
              <Text style={styles.heroStatLabel}>Total</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.submitted}</Text>
              <Text style={styles.heroStatLabel}>Submitted</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.active}</Text>
              <Text style={styles.heroStatLabel}>Active</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.resolved}</Text>
              <Text style={styles.heroStatLabel}>Resolved</Text>
            </View>
          </View>
        </LinearGradient>

        <TouchableOpacity
          style={styles.createCard}
          onPress={() => navigation.navigate('NewComplaint')}
          activeOpacity={0.9}
        >
          <View style={styles.createIcon}>
            <Plus size={24} color={COLORS.white} />
          </View>
          <View style={styles.createText}>
            <Text style={styles.createTitle}>Submit a New Complaint</Text>
            <Text style={styles.createSub}>AI prepares the title, category and priority</Text>
          </View>
          <ChevronRight size={20} color={COLORS.primary} />
        </TouchableOpacity>

        {latestNotification ? (
          <TouchableOpacity
            style={styles.noticeCard}
            activeOpacity={0.9}
            onPress={() => navigation.navigate('Notifications')}
          >
            <View style={styles.noticeIcon}>
              <Bell size={15} color={COLORS.primary} />
            </View>
            <View style={styles.noticeText}>
              <Text style={styles.noticeTitle} numberOfLines={1}>
                {latestNotification.title}
              </Text>
              <Text style={styles.noticeSub} numberOfLines={1}>
                {latestNotification.message}
              </Text>
            </View>
            <ChevronRight size={17} color={COLORS.primary} />
          </TouchableOpacity>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Complaints</Text>
          <TouchableOpacity
            style={styles.seeAllBtn}
            onPress={() => navigation.navigate('MyComplaints')}
          >
            <Text style={styles.seeAll}>See All</Text>
            <ChevronRight size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {studentComplaints.length > 0 ? (
          studentComplaints.slice(0, 3).map((item) => (
            <ComplaintCard
              key={item.id}
              complaint={item}
              onPress={() => navigation.navigate('ComplaintDetail', { complaintId: item.id })}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Inbox size={34} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No complaints yet</Text>
            <Text style={styles.emptyText}>
              Have an issue on campus? Submit your first complaint and track its progress here.
            </Text>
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
  scrollContent: {
    padding: 20,
    paddingBottom: 36,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  greetingBlock: {
    flex: 1,
    marginRight: 12,
  },
  uniName: {
    ...TYPOGRAPHY.caption,
    fontSize: 9.5,
    color: COLORS.primary,
    fontWeight: '800',
    marginBottom: 3,
    letterSpacing: 0.5,
  },
  greeting: {
    ...TYPOGRAPHY.h2,
    fontSize: 22,
    color: COLORS.text,
  },
  greetingSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bellBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  bellBadge: {
    position: 'absolute',
    top: -3,
    right: -3,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: COLORS.danger,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  bellBadgeText: {
    color: COLORS.white,
    fontSize: 8.5,
    fontWeight: '800',
  },
  hero: {
    borderRadius: 22,
    padding: 18,
    overflow: 'hidden',
    ...SHADOWS.strong,
  },
  heroDecor1: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -50,
    right: -30,
  },
  heroStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heroStat: {
    flex: 1,
    alignItems: 'center',
  },
  heroStatValue: {
    ...TYPOGRAPHY.h1,
    fontSize: 25,
    color: COLORS.white,
  },
  heroStatLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 9,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  heroDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  createCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    marginTop: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  createIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  createText: {
    flex: 1,
  },
  createTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 15.5,
    color: COLORS.text,
  },
  createSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.primary + '20',
    padding: 12,
    marginTop: 12,
  },
  noticeIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  noticeText: {
    flex: 1,
    marginRight: 6,
  },
  noticeTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
  noticeSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 22,
    marginBottom: 12,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
    color: COLORS.text,
  },
  seeAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seeAll: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.primary,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 34,
    paddingHorizontal: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 4,
  },
  emptyText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default StudentDashboard;
