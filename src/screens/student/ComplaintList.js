import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import ComplaintCard from '../../components/ComplaintCard';
import Chip from '../../components/Chip';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { Search, Inbox, X } from 'lucide-react-native';
import { STATUS_LIST, normalizeStatus } from '../../utils/dummyData';

const FILTERS = ['All', ...STATUS_LIST];

const ComplaintList = ({ navigation }) => {
  const { user } = useAuth();
  const { complaints, refresh } = useComplaints();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const studentComplaints = useMemo(
    () => (user ? complaints.filter((c) => c.studentId === user.id) : []),
    [complaints, user]
  );

  const data = useMemo(() => {
    const q = query.trim().toLowerCase();
    return studentComplaints.filter((c) => {
      const matchesFilter =
        filter === 'All' || normalizeStatus(c.status) === filter;
      const matchesQuery =
        !q ||
        c.title.toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        (c.aiSummary || '').toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [studentComplaints, query, filter]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  }, [refresh]);

  const renderItem = useCallback(
    ({ item }) => (
      <ComplaintCard
        complaint={item}
        onPress={() => navigation.navigate('ComplaintDetail', { complaintId: item.id })}
      />
    ),
    [navigation]
  );

  if (!user) return null;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Header title="My Complaints" />

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Search size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search your complaints..."
            placeholderTextColor={COLORS.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <X size={16} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      <View style={styles.filterWrap}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <Chip label={item} active={filter === item} onPress={() => setFilter(item)} />
          )}
        />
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
            <Text style={styles.emptyText}>
              {studentComplaints.length === 0
                ? 'You have not submitted any complaints yet.'
                : 'Try changing the search or filter.'}
            </Text>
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
  searchWrap: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  searchBar: {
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
  filterWrap: {
    marginBottom: 6,
  },
  filterList: {
    paddingHorizontal: 20,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    flexGrow: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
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
    textAlign: 'center',
    lineHeight: 19,
  },
});

export default ComplaintList;
