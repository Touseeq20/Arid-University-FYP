import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import Avatar from '../../components/Avatar';
import { getStudentsWithStats } from '../../db/database';
import { ChevronRight, Users, GraduationCap } from 'lucide-react-native';

const AdminStudents = ({ navigation }) => {
  const [students, setStudents] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const loadStudents = useCallback(async () => {
    try {
      const list = await getStudentsWithStats();
      setStudents(list);
    } catch (e) {
      // Keep the last loaded list if the query fails.
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadStudents();
    }, [loadStudents])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadStudents();
    setRefreshing(false);
  }, [loadStudents]);

  const renderItem = useCallback(
    ({ item }) => (
      <TouchableOpacity
        style={styles.studentCard}
        onPress={() => navigation.navigate('StudentDetail', { studentId: item.id })}
        activeOpacity={0.88}
      >
        <Avatar uri={item.avatar} name={item.name} size={50} />
        <View style={styles.studentInfo}>
          <Text style={styles.studentName}>{item.name}</Text>
          <Text style={styles.studentMeta} numberOfLines={1}>
            {[item.department, item.rollNumber].filter(Boolean).join(' • ')}
          </Text>
          <View style={styles.studentStats}>
            <View style={styles.statPill}>
              <Text style={styles.statPillText}>{item.complaintCount} total</Text>
            </View>
            {item.openCount > 0 ? (
              <View style={[styles.statPill, styles.openPill]}>
                <Text style={[styles.statPillText, { color: COLORS.warning }]}>
                  {item.openCount} open
                </Text>
              </View>
            ) : (
              <View style={[styles.statPill, styles.clearPill]}>
                <Text style={[styles.statPillText, { color: COLORS.success }]}>All clear</Text>
              </View>
            )}
          </View>
        </View>
        <ChevronRight size={20} color={COLORS.textMuted} />
      </TouchableOpacity>
    ),
    [navigation]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Header title="Students" />

      <View style={styles.summaryRow}>
        <View style={styles.summaryCard}>
          <Users size={18} color={COLORS.primary} />
          <Text style={styles.summaryValue}>{students.length}</Text>
          <Text style={styles.summaryLabel}>Registered</Text>
        </View>
        <View style={styles.summaryCard}>
          <GraduationCap size={18} color={COLORS.secondary} />
          <Text style={styles.summaryValue}>
            {students.filter((s) => s.openCount > 0).length}
          </Text>
          <Text style={styles.summaryLabel}>With open issues</Text>
        </View>
      </View>

      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Users size={34} color={COLORS.primary} />
            <Text style={styles.emptyTitle}>No students registered</Text>
            <Text style={styles.emptyText}>Student accounts will appear here.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  summaryRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  summaryCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    marginRight: 10,
    ...SHADOWS.soft,
  },
  summaryValue: {
    ...TYPOGRAPHY.h3,
    fontSize: 18,
    color: COLORS.text,
    marginLeft: 8,
  },
  summaryLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textMuted,
    marginLeft: 6,
    flex: 1,
  },
  listContent: {
    padding: 20,
    paddingTop: 8,
    paddingBottom: 32,
    flexGrow: 1,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  studentInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  studentName: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  studentMeta: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  studentStats: {
    flexDirection: 'row',
    marginTop: 6,
  },
  statPill: {
    backgroundColor: COLORS.divider,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
    marginRight: 6,
  },
  openPill: {
    backgroundColor: COLORS.warning + '15',
  },
  clearPill: {
    backgroundColor: COLORS.success + '15',
  },
  statPillText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
    color: COLORS.text,
    marginTop: 12,
  },
  emptyText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
});

export default AdminStudents;
