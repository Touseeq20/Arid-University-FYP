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
import {
  ChevronRight,
  Inbox,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react-native';

const AdminDashboard = ({ navigation }) => {
  const { user } = useAuth();
  const { complaints, refresh } = useComplaints();
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const stats = useMemo(() => {
    const submitted = complaints.filter((c) => c.status === 'Submitted').length;
    const active = complaints.filter(
      (c) => c.status === 'Under Review' || c.status === 'In Progress'
    ).length;
    const resolved = complaints.filter((c) => c.status === 'Resolved').length;
    return { total: complaints.length, submitted, active, resolved };
  }, [complaints]);

  const urgent = useMemo(
    () =>
      complaints.filter(
        (c) =>
          (c.priority === 'Critical' || c.priority === 'High') &&
          c.status !== 'Resolved' &&
          c.status !== 'Rejected'
      ),
    [complaints]
  );

  const recent = useMemo(() => complaints.slice(0, 3), [complaints]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  if (!user) return null;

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
            <Text style={styles.uniName}>PMAS ARID AGRICULTURE UNIVERSITY</Text>
            <Text style={styles.greeting}>Admin Console</Text>
            <Text style={styles.greetingSub}>
              Welcome back, {user.name.split(' ')[0]}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('AdminProfile')}
            activeOpacity={0.85}
          >
            <Avatar uri={user.avatar} name={user.name} size={46} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={GRADIENTS.primaryDark} style={styles.hero}>
          <View style={styles.heroDecor1} />
          <View style={styles.heroDecor2} />
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>COMPLAINT OVERVIEW</Text>
            {urgent.length > 0 ? (
              <View style={styles.criticalPill}>
                <AlertTriangle size={11} color={COLORS.white} />
                <Text style={styles.criticalText}>{urgent.length} urgent</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.heroStats}>
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.total}</Text>
              <Text style={styles.heroStatLabel}>Total</Text>
            </View>
            <View style={styles.heroDivider} />
            <View style={styles.heroStat}>
              <Text style={styles.heroStatValue}>{stats.submitted}</Text>
              <Text style={styles.heroStatLabel}>New</Text>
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

        {urgent.length > 0 ? (
          <View style={styles.urgentCard}>
            <View style={styles.urgentHeader}>
              <View style={styles.urgentIcon}>
                <ShieldAlert size={18} color={COLORS.danger} />
              </View>
              <View style={styles.urgentHeaderText}>
                <Text style={styles.urgentTitle}>Needs immediate attention</Text>
                <Text style={styles.urgentSub}>
                  Critical and High priority complaints
                </Text>
              </View>
              <TouchableOpacity
                style={styles.urgentViewAll}
                onPress={() => navigation.navigate('Complaints')}
              >
                <Text style={styles.urgentViewAllText}>View</Text>
              </TouchableOpacity>
            </View>

            {urgent.slice(0, 3).map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.urgentRow}
                activeOpacity={0.85}
                onPress={() =>
                  navigation.navigate('AdminComplaintDetail', { complaintId: item.id })
                }
              >
                <View
                  style={[
                    styles.urgentDot,
                    {
                      backgroundColor:
                        item.priority === 'Critical' ? '#7F1D1D' : COLORS.danger,
                    },
                  ]}
                />
                <View style={styles.urgentRowText}>
                  <Text style={styles.urgentItemTitle} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text style={styles.urgentItemMeta} numberOfLines={1}>
                    {item.studentName} • {item.priority} • {item.status}
                  </Text>
                </View>
                <ChevronRight size={16} color={COLORS.textMuted} />
              </TouchableOpacity>
            ))}
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Complaints</Text>
          <TouchableOpacity
            style={styles.seeAllBtn}
            onPress={() => navigation.navigate('Complaints')}
          >
            <Text style={styles.seeAll}>View All</Text>
            <ChevronRight size={16} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {recent.length > 0 ? (
          recent.map((item) => (
            <ComplaintCard
              key={item.id}
              complaint={item}
              showStudent
              onPress={() =>
                navigation.navigate('AdminComplaintDetail', { complaintId: item.id })
              }
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Inbox size={32} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>No complaints yet</Text>
            <Text style={styles.emptyText}>New student complaints will appear here.</Text>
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
    fontSize: 9,
    color: COLORS.primary,
    fontWeight: '800',
    marginBottom: 3,
    letterSpacing: 0.6,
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
  hero: {
    borderRadius: 22,
    padding: 18,
    overflow: 'hidden',
    ...SHADOWS.strong,
  },
  heroDecor1: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,255,255,0.06)',
    top: -55,
    right: -40,
  },
  heroDecor2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -35,
    left: -20,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  heroLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 9,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  criticalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  criticalText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 9.5,
    color: COLORS.white,
    fontWeight: '700',
    marginLeft: 4,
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
    fontSize: 24,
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
  urgentCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.danger + '28',
    padding: 14,
    marginTop: 16,
    ...SHADOWS.soft,
  },
  urgentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  urgentIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: COLORS.danger + '12',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  urgentHeaderText: {
    flex: 1,
  },
  urgentTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.danger,
  },
  urgentSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  urgentViewAll: {
    backgroundColor: COLORS.danger + '10',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  urgentViewAllText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.danger,
  },
  urgentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  urgentDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 9,
  },
  urgentRowText: {
    flex: 1,
    marginRight: 6,
  },
  urgentItemTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
  },
  urgentItemMeta: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textMuted,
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
    paddingVertical: 30,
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
    marginTop: 8,
  },
  emptyText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 3,
  },
});

export default AdminDashboard;
