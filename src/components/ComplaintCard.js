import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOWS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { ChevronRight, Calendar } from 'lucide-react-native';

const ComplaintCard = ({ complaint, onPress }) => {
  const formattedDate = new Date(complaint.createdAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.category}>{complaint.category}</Text>
          <Text style={styles.title} numberOfLines={1}>{complaint.title}</Text>
        </View>
        <ChevronRight size={20} color={COLORS.textMuted} />
      </View>

      <Text style={styles.description} numberOfLines={2}>
        {complaint.description}
      </Text>

      <View style={styles.footer}>
        <View style={styles.badges}>
          <StatusBadge status={complaint.status} />
          <View style={{ width: 8 }} />
          <PriorityBadge priority={complaint.priority} />
        </View>
        <View style={styles.dateContainer}>
          <Calendar size={14} color={COLORS.textMuted} />
          <Text style={styles.dateText}>{formattedDate}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  titleContainer: {
    flex: 1,
    marginRight: 10,
  },
  category: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    marginBottom: 4,
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 18,
    color: COLORS.text,
  },
  description: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: 16,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: 12,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textMuted,
    marginLeft: 4,
  },
});

export default ComplaintCard;
