import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import { COLORS, SHADOWS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import Avatar from './Avatar';
import {
  ChevronRight,
  Calendar,
  Sparkles,
  GraduationCap,
  AlertTriangle,
} from 'lucide-react-native';
import { formatDateTime, isUrgentPriority } from '../utils/dummyData';

const ComplaintCard = ({ complaint, onPress, showStudent = false }) => {
  const urgent = isUrgentPriority(complaint.priority) &&
    complaint.status !== 'Resolved' &&
    complaint.status !== 'Rejected';
  const urgentColor =
    complaint.priority === 'Critical' ? '#7F1D1D' : COLORS.danger;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        urgent && styles.urgentCard,
        urgent && { borderLeftColor: urgentColor },
      ]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {showStudent ? (
        <View style={styles.studentRow}>
          <Avatar uri={complaint.studentAvatar} name={complaint.studentName} size={34} />
          <View style={styles.studentInfo}>
            <Text style={styles.studentName} numberOfLines={1}>
              {complaint.studentName}
            </Text>
            <View style={styles.studentMetaRow}>
              <GraduationCap size={11} color={COLORS.textMuted} />
              <Text style={styles.studentMeta} numberOfLines={1}>
                {[complaint.studentRoll, complaint.studentDepartment]
                  .filter(Boolean)
                  .join(' • ') || 'Student'}
              </Text>
            </View>
          </View>
        </View>
      ) : null}

      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <View style={styles.metaRow}>
            <Text style={styles.category} numberOfLines={1}>
              {complaint.category}
            </Text>
            {urgent ? (
              <View style={[styles.urgentPill, { backgroundColor: urgentColor + '16' }]}>
                <AlertTriangle size={9} color={urgentColor} />
                <Text style={[styles.urgentText, { color: urgentColor }]}>URGENT</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.title} numberOfLines={2}>
            {complaint.title}
          </Text>
        </View>
        <ChevronRight size={20} color={COLORS.textMuted} />
      </View>

      {complaint.aiSummary ? (
        <View style={styles.summaryBox}>
          <Sparkles size={12} color={COLORS.accent} />
          <Text style={styles.summaryText} numberOfLines={2}>
            {complaint.aiSummary}
          </Text>
        </View>
      ) : null}

      {!complaint.aiSummary && complaint.description ? (
        <Text style={styles.description} numberOfLines={2}>
          {complaint.description}
        </Text>
      ) : null}

      <View style={styles.footer}>
        <View style={styles.badges}>
          <StatusBadge status={complaint.status} />
          <View style={{ width: 8 }} />
          <PriorityBadge priority={complaint.priority} />
        </View>
        <View style={styles.dateContainer}>
          <Calendar size={12} color={COLORS.textMuted} />
          <Text style={styles.dateText} numberOfLines={1}>
            {formatDateTime(complaint.createdAt)}
          </Text>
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
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderLeftWidth: 4,
    borderLeftColor: 'transparent',
    ...SHADOWS.soft,
  },
  urgentCard: {
    backgroundColor: '#FFF9F8',
    borderColor: COLORS.danger + '26',
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  studentInfo: {
    marginLeft: 10,
    flex: 1,
  },
  studentName: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '700',
    color: COLORS.text,
  },
  studentMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  studentMeta: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.textMuted,
    marginLeft: 4,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  titleContainer: {
    flex: 1,
    marginRight: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  category: {
    ...TYPOGRAPHY.caption,
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  urgentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 6,
    paddingHorizontal: 5,
    paddingVertical: 1.5,
    marginLeft: 6,
  },
  urgentText: {
    fontSize: 8,
    fontWeight: '900',
    marginLeft: 2,
    letterSpacing: 0.4,
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 17,
    color: COLORS.text,
    lineHeight: 22,
  },
  summaryBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: COLORS.accent + '08',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 12,
  },
  summaryText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.textSecondary,
    marginLeft: 6,
    flex: 1,
    fontStyle: 'italic',
  },
  description: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: 12,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
    paddingTop: 10,
  },
  badges: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    flexShrink: 0,
  },
  dateText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    color: COLORS.textMuted,
    marginLeft: 4,
  },
});

export default React.memo(ComplaintCard);
