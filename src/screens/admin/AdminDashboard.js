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
import { ChevronRight, Inbox, ClipboardList } from 'lucide-react-native';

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

  const recent = useMemo(() => complaints.slice(0, 5), [complaints]);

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
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} tintColor={COLORS.primary} />
        }
      >
        <View style={styles.topRow}>
          <View style={styles.greetingBlock}>
            <Text style={styles.uniName}>PMAS ARID AGRICULTURE UNIVERSITY</Text>
            <Text style={styles.greeting}>Admin Console</Text>
            <Text style={styles.greetingSub}>Welcome back, {user.name.split(' ')[0]}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('AdminProfile')} activeOpacity={0.85}>
            <Avatar uri={user.avatar} name={user.name} size={46} />
          </TouchableOpacity>
        </View>

        <LinearGradient colors={GRADIENTS.primaryDark} style={styles.hero}>
          <View style={styles.heroDecor1} />
          <View style={styles.heroDecor2} />
          <View style={styles.heroTop}>
            <Text style={styles.heroLabel}>COMPLAINT OVERVIEW</Text>
            <View style={styles.heroBadge}>
              <ClipboardList size={11} color="rgba(255,255,255,0.9)" />
              <Text style={styles.heroBadgeText}>Live</Text>
            </View>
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

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Recent Complaints</Text>
            <Text style={styles.sectionSub}>Latest student submissions and updates</Text>
          </View>
          <TouchableOpacity style={styles.seeAllBtn} onPress={() => navigation.navigate('Complaints')}>
            <Text style={styles.seeAll}>View all</Text>
            <ChevronRight size={15} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {recent.length > 0 ? (
          recent.map((item) => (
            <ComplaintCard
              key={item.id}
              complaint={item}
              showStudent
              onPress={() => navigation.navigate('AdminComplaintDetail', { complaintId: item.id })}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <Inbox size={28} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No complaints yet</Text>
            <Text style={styles.emptyText}>New student complaints will appear here.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  scrollContent: { padding: 20, paddingBottom: 36 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  greetingBlock: { flex: 1, marginRight: 12 },
  uniName: { ...TYPOGRAPHY.caption, fontSize: 9, color: COLORS.primary, fontWeight: '800', marginBottom: 3, letterSpacing: 0.6 },
  greeting: { ...TYPOGRAPHY.h2, fontSize: 22, color: COLORS.text },
  greetingSub: { ...TYPOGRAPHY.bodySmall, fontSize: 11.5, color: COLORS.textSecondary, marginTop: 1 },
  hero: { borderRadius: 22, padding: 18, overflow: 'hidden', ...SHADOWS.strong },
  heroDecor1: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.06)', top: -55, right: -40 },
  heroDecor2: { position: 'absolute', width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(255,255,255,0.05)', bottom: -35, left: -20 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  heroLabel: { ...TYPOGRAPHY.caption, fontSize: 9, color: 'rgba(255,255,255,0.75)', fontWeight: '800', letterSpacing: 0.5 },
  heroBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4 },
  heroBadgeText: { ...TYPOGRAPHY.bodySmall, fontSize: 9.5, color: COLORS.white, fontWeight: '700', marginLeft: 4 },
  heroStats: { flexDirection: 'row', alignItems: 'center' },
  heroStat: { flex: 1, alignItems: 'center' },
  heroStatValue: { ...TYPOGRAPHY.h1, fontSize: 24, color: COLORS.white },
  heroStatLabel: { ...TYPOGRAPHY.bodySmall, fontSize: 9, color: 'rgba(255,255,255,0.8)', marginTop: 2, textTransform: 'uppercase', letterSpacing: 0.4 },
  heroDivider: { width: 1, height: 32, backgroundColor: 'rgba(255,255,255,0.25)' },

  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: 22, marginBottom: 14 },
  sectionTitle: { ...TYPOGRAPHY.h3, fontSize: 18, color: COLORS.text },
  sectionSub: { ...TYPOGRAPHY.bodySmall, fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.primaryLight, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, marginTop: 2 },
  seeAll: { ...TYPOGRAPHY.bodySmall, color: COLORS.primary, fontWeight: '700', fontSize: 11.5, marginRight: 2 },

  emptyContainer: { alignItems: 'center', paddingVertical: 34, backgroundColor: COLORS.surface, borderRadius: 18, borderWidth: 1, borderColor: COLORS.border, borderStyle: 'dashed' },
  emptyIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  emptyTitle: { ...TYPOGRAPHY.h3, fontSize: 16, color: COLORS.text },
  emptyText: { ...TYPOGRAPHY.bodySmall, fontSize: 12, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
});

export default AdminDashboard;
