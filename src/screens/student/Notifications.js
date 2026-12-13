import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import { useComplaints } from '../../context/ComplaintContext';
import { formatDateTime } from '../../utils/dummyData';
import {
  Bell,
  MessageSquare,
  Activity,
  CheckCheck,
  ChevronRight,
  Inbox,
} from 'lucide-react-native';

const Notifications = ({ navigation }) => {
  const {
    notifications,
    unreadCount,
    complaints,
    markAllRead,
    markComplaintRead,
    refreshNotifications,
  } = useComplaints();
  const [refreshing, setRefreshing] = useState(false);
  const insets = useSafeAreaInsets();

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshNotifications();
    } finally {
      setRefreshing(false);
    }
  }, [refreshNotifications]);

  const openNotification = async (item) => {
    if (!item.complaintId) return;
    const complaint = complaints.find((c) => c.id === item.complaintId);
    if (!complaint) {
      Alert.alert('Complaint unavailable', 'This complaint is no longer available.');
      return;
    }
    await markComplaintRead(item.complaintId);
    navigation.navigate('ComplaintDetail', { complaintId: item.complaintId });
  };

  const renderItem = ({ item }) => {
    const isReply = item.type === 'reply';
    const Icon = isReply ? MessageSquare : Activity;
    const tint = isReply ? COLORS.primary : COLORS.info;

    return (
      <TouchableOpacity
        style={[styles.item, !item.isRead && styles.itemUnread]}
        activeOpacity={0.85}
        onPress={() => openNotification(item)}
      >
        <View style={[styles.iconWrap, { backgroundColor: tint + '12' }]}>
          <Icon size={17} color={tint} />
        </View>
        <View style={styles.body}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>
              {item.title}
            </Text>
            {!item.isRead ? <View style={styles.unreadDot} /> : null}
          </View>
          <Text style={styles.message} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.time}>{formatDateTime(item.createdAt)}</Text>
        </View>
        <ChevronRight size={16} color={COLORS.textMuted} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <Header
        title="Notifications"
        showBack
        rightElement={
          unreadCount > 0 ? (
            <TouchableOpacity style={styles.markAll} onPress={markAllRead} activeOpacity={0.8}>
              <CheckCheck size={14} color={COLORS.primary} />
              <Text style={styles.markAllText}>Read all</Text>
            </TouchableOpacity>
          ) : null
        }
      />

      <FlatList
        data={notifications}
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
          <View style={styles.empty}>
            <View style={styles.emptyIcon}>
              <Bell size={34} color={COLORS.primary} />
            </View>
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptyText}>
              Updates about your complaints and admin replies will appear here.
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
  markAll: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  markAllText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.primary,
    marginLeft: 4,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 32,
    flexGrow: 1,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 13,
    marginBottom: 10,
  },
  itemUnread: {
    borderColor: COLORS.primary + '40',
    backgroundColor: '#F7FCF9',
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  body: {
    flex: 1,
    marginRight: 6,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text,
    flexShrink: 1,
  },
  unreadDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: COLORS.primary,
    marginLeft: 6,
  },
  message: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  time: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 4,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 70,
    paddingHorizontal: 30,
  },
  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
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

export default Notifications;
