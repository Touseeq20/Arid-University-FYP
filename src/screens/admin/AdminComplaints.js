import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import ComplaintCard from '../../components/ComplaintCard';
import Chip from '../../components/Chip';
import { useComplaints } from '../../context/ComplaintContext';
import {
  CATEGORIES,
  PRIORITY_ORDER,
  PRIORITIES,
  STATUS_LIST,
  isUrgentPriority,
  normalizeStatus,
  priorityRank,
} from '../../utils/dummyData';
import {
  Search,
  Inbox,
  X,
  SlidersHorizontal,
  AlertTriangle,
  ArrowUpDown,
  Clock,
} from 'lucide-react-native';

const STATUS_FILTERS = ['All', ...STATUS_LIST];

const SORTS = [
  { key: 'newest', label: 'Newest' },
  { key: 'oldest', label: 'Oldest' },
  { key: 'priority', label: 'Priority' },
];

const AdminComplaints = ({ navigation }) => {
  const { complaints, refresh } = useComplaints();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [priority, setPriority] = useState('All');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const urgentOpen = useMemo(
    () =>
      complaints.filter(
        (c) =>
          isUrgentPriority(c.priority) &&
          normalizeStatus(c.status) !== 'Resolved' &&
          normalizeStatus(c.status) !== 'Rejected'
      ),
    [complaints]
  );

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = complaints.filter((c) => {
      const cStatus = normalizeStatus(c.status);
      const matchesStatus = status === 'All' || cStatus === status;
      const matchesPriority = priority === 'All' || c.priority === priority;
      const matchesCategory = category === 'All' || c.category === category;
      const matchesUrgent =
        !urgentOnly ||
        (isUrgentPriority(c.priority) && cStatus !== 'Resolved' && cStatus !== 'Rejected');
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.aiSummary || '').toLowerCase().includes(q) ||
        c.studentName.toLowerCase().includes(q) ||
        (c.studentRoll || '').toLowerCase().includes(q) ||
        (c.assignedDepartment || '').toLowerCase().includes(q);
      return (
        matchesStatus &&
        matchesPriority &&
        matchesCategory &&
        matchesUrgent &&
        matchesQuery
      );
    });

    return filtered.sort((a, b) => {
      if (sort === 'priority') {
        const diff = priorityRank(b.priority) - priorityRank(a.priority);
        if (diff !== 0) return diff;
      }
      const aTime = new Date(a.createdAt).getTime();
      const bTime = new Date(b.createdAt).getTime();
      return sort === 'oldest' ? aTime - bTime : bTime - aTime;
    });
  }, [complaints, query, status, priority, category, sort, urgentOnly]);

  const activeFilterCount =
    (priority !== 'All' ? 1 : 0) +
    (category !== 'All' ? 1 : 0) +
    (urgentOnly ? 1 : 0);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const clearAll = () => {
    setStatus('All');
    setPriority('All');
    setCategory('All');
    setUrgentOnly(false);
    setQuery('');
  };

  const renderItem = useCallback(
    ({ item }) => (
      <ComplaintCard
        complaint={item}
        showStudent
        onPress={() =>
          navigation.navigate('AdminComplaintDetail', { complaintId: item.id })
        }
      />
    ),
    [navigation]
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Header title="Complaints" />

      <View style={styles.searchRow}>
        <View style={styles.searchBar}>
          <Search size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search title, student, roll no..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
          {query ? (
            <TouchableOpacity
              onPress={() => setQuery('')}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
        <TouchableOpacity
          style={[styles.filterButton, showFilters && styles.filterButtonActive]}
          onPress={() => setShowFilters((v) => !v)}
        >
          <SlidersHorizontal size={18} color={showFilters ? COLORS.white : COLORS.primary} />
          {activeFilterCount > 0 ? (
            <View style={styles.filterCount}>
              <Text style={styles.filterCountText}>{activeFilterCount}</Text>
            </View>
          ) : null}
        </TouchableOpacity>
      </View>

      <View style={styles.statusWrap}>
        <FlatList
          horizontal
          data={STATUS_FILTERS}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statusList}
          renderItem={({ item }) => (
            <Chip
              label={item}
              active={status === item}
              onPress={() => setStatus(item)}
              style={styles.smallChip}
            />
          )}
        />
      </View>

      <View style={styles.sortRow}>
        <ArrowUpDown size={13} color={COLORS.textMuted} />
        <Text style={styles.sortLabel}>Sort</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.sortChips}>
          {SORTS.map((option) => (
            <Chip
              key={option.key}
              label={option.label}
              active={sort === option.key}
              onPress={() => setSort(option.key)}
              style={styles.sortChip}
            />
          ))}
        </ScrollView>
      </View>

      {showFilters ? (
        <View style={styles.extraFilters}>
          <Text style={styles.filterLabel}>Priority</Text>
          <View style={styles.filterChips}>
            <Chip
              label="All"
              active={priority === 'All'}
              onPress={() => setPriority('All')}
              style={styles.smallChip}
            />
            {PRIORITY_ORDER.map((p) => (
              <Chip
                key={p}
                label={p}
                color={PRIORITIES[p].color}
                active={priority === p}
                onPress={() => setPriority(p)}
                style={styles.smallChip}
              />
            ))}
          </View>
          <Text style={styles.filterLabel}>Category</Text>
          <View style={styles.filterChips}>
            <Chip
              label="All"
              active={category === 'All'}
              onPress={() => setCategory('All')}
              style={styles.smallChip}
            />
            {CATEGORIES.map((c) => (
              <Chip
                key={c}
                label={c}
                active={category === c}
                onPress={() => setCategory(c)}
                style={styles.smallChip}
              />
            ))}
          </View>
        </View>
      ) : null}

      {urgentOpen.length > 0 && !urgentOnly ? (
        <TouchableOpacity
          style={styles.urgentBanner}
          activeOpacity={0.9}
          onPress={() => {
            setUrgentOnly(true);
            setStatus('All');
            setPriority('All');
            setCategory('All');
          }}
        >
          <View style={styles.urgentIcon}>
            <AlertTriangle size={18} color={COLORS.danger} />
          </View>
          <View style={styles.urgentTextWrap}>
            <Text style={styles.urgentTitle}>
              {urgentOpen.length} complaint{urgentOpen.length === 1 ? '' : 's'} need
              immediate attention
            </Text>
            <Text style={styles.urgentSub}>
              Critical / High priority • tap to review them first
            </Text>
          </View>
          <Text style={styles.urgentAction}>Review</Text>
        </TouchableOpacity>
      ) : null}

      <View style={styles.countRow}>
        <Text style={styles.countText}>
          {data.length} complaint{data.length === 1 ? '' : 's'}
          {urgentOnly ? ' • urgent' : ''}
        </Text>
        {status !== 'All' || activeFilterCount > 0 || query ? (
          <TouchableOpacity onPress={clearAll}>
            <Text style={styles.clearText}>Clear filters</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <FlatList
        data={data}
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
            <View style={styles.emptyIcon}>
              <Inbox size={34} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No complaints found</Text>
            <Text style={styles.emptyText}>Try changing the search or filters.</Text>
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
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    height: 46,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: COLORS.text,
  },
  filterButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.primary + '40',
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterCount: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  filterCountText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  statusWrap: {
    marginBottom: 2,
  },
  statusList: {
    paddingHorizontal: 20,
  },
  sortRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 20,
    marginTop: 2,
    marginBottom: 4,
  },
  sortLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginLeft: 5,
    marginRight: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  sortChips: {
    paddingRight: 20,
  },
  sortChip: {
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  extraFilters: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 20,
    marginTop: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  filterLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6,
  },
  filterChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 6,
  },
  smallChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    marginBottom: 6,
  },
  urgentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF1F1',
    borderWidth: 1,
    borderColor: COLORS.danger + '30',
    borderRadius: 16,
    marginHorizontal: 20,
    marginTop: 8,
    padding: 12,
  },
  urgentIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.danger + '14',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  urgentTextWrap: {
    flex: 1,
  },
  urgentTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.danger,
  },
  urgentSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  urgentAction: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.danger,
    marginLeft: 8,
  },
  countRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 10,
    marginBottom: 6,
  },
  countText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  clearText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 6,
    paddingBottom: 32,
    flexGrow: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
    color: COLORS.text,
    marginBottom: 6,
  },
  emptyText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
});

export default AdminComplaints;
