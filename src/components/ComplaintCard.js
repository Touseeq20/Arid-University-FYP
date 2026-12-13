import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOWS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import Avatar from './Avatar';
import { ChevronRight, Calendar, Clock } from 'lucide-react-native';
import { complaintRef, formatDateTime, formatDuration, isUrgentPriority } from '../utils/dummyData';

const ComplaintCard = ({ complaint, onPress, showStudent = false }) => {
  const urgent =
    isUrgentPriority(complaint.priority) &&
    complaint.status !== 'Resolved' &&
    complaint.status !== 'Rejected';
  const urgentColor = complaint.priority === 'Critical' ? '#7F1D1D' : COLORS.danger;
  const isClosed = complaint.status === 'Resolved' || complaint.status === 'Rejected';

  return (
    <TouchableOpacity
      style={[styles.card, urgent && styles.urgentCard]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      <View style={styles.topRow}>
        <View style={styles.titleWrap}>
          {showStudent ? (
            <View style={styles.studentRow}>
              <Avatar uri={complaint.studentAvatar} name={complaint.studentName} size={28} />
              <Text style={styles.studentName} numberOfLines={1}>
                {complaint.studentName}
              </Text>
              {complaint.studentRoll ? (
                <Text style={styles.roll} numberOfLines={1}>
                  • {complaint.studentRoll}
                </Text>
              ) : null}
            </View>
          ) : null}
          <Text style={styles.title} numberOfLines={2}>
            {complaint.title}
          </Text>
          <Text style={styles.category} numberOfLines={1}>
            {complaint.category}
          </Text>
        </View>
        <ChevronRight size={18} color={COLORS.textMuted} style={styles.chevron} />
      </View>

      {complaint.aiSummary ? (
        <Text style={styles.summary} numberOfLines={2}>
          {complaint.aiSummary}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.badges}>
          <StatusBadge status={complaint.status} />
          <View style={{ width: 6 }} />
          <PriorityBadge priority={complaint.priority} />
        </View>
        <View style={styles.metaRight}>
          {isClosed ? (
            <View style={styles.durationPill}>
              <Clock size={10} color={COLORS.textMuted} />
              <Text style={styles.durationText}>
                {formatDuration(complaint.createdAt, complaint.updatedAt) || 'Closed'}
              </Text>
            </View>
          ) : (
            <View style={styles.dateRow}>
              <Calendar size={11} color={COLORS.textMuted} />
              <Text style={styles.dateText}>{formatDateTime(complaint.createdAt)}</Text>
            </View>
          )}
        </View>
      </View>

      {urgent ? <View style={[styles.urgentBar, { backgroundColor: urgentColor }]} /> : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...SHADOWS.soft,
  },
  urgentCard: {
    borderColor: '#FECACA',
    backgroundColor: '#FFFCFC',
  },
  urgentBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    borderTopLeftRadius: 16,
    borderBottomLeftRadius: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  titleWrap: {
    flex: 1,
    paddingRight: 6,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  studentName: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginLeft: 7,
    flexShrink: 1,
  },
  roll: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    color: COLORS.textMuted,
    marginLeft: 4,
    flexShrink: 1,
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 20,
  },
  category: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: '600',
    marginTop: 3,
  },
  chevron: {
    marginTop: 2,
  },
  summary: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    color: COLORS.textSecondary,
    lineHeight: 16,
    marginTop: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  metaRight: {
    marginLeft: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textMuted,
    marginLeft: 4,
  },
  durationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 3,
  },
  durationText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textMuted,
    fontWeight: '600',
    marginLeft: 4,
  },
});

export default ComplaintCard;
