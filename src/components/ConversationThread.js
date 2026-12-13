import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import Avatar from './Avatar';
import { formatDateTime, formatDate } from '../utils/dummyData';
import { ShieldCheck, GraduationCap, MessageSquare } from 'lucide-react-native';

const dayKey = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
};

const dayLabel = (iso) => {
  const d = new Date(iso);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (dayKey(d) === dayKey(today)) return 'Today';
  if (dayKey(d) === dayKey(yesterday)) return 'Yesterday';
  return formatDate(iso);
};

/**
 * Chat-style conversation between a student and the administration.
 * The complaint itself is the first message, so the thread reads like a real
 * chat from the moment it is submitted.
 */
const ConversationThread = ({ replies = [], ownRole = 'student', complaint }) => {
  const messages = [];

  if (complaint && complaint.description) {
    messages.push({
      id: `original-${complaint.id || 'complaint'}`,
      sender: complaint.studentName || 'Student',
      senderRole: 'student',
      message: complaint.description,
      createdAt: complaint.createdAt,
      isComplaint: true,
    });
  }

  messages.push(...replies);

  if (!messages.length) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <MessageSquare size={18} color={COLORS.textMuted} />
        </View>
        <Text style={styles.emptyText}>
          No messages yet. The conversation will appear here once someone replies.
        </Text>
      </View>
    );
  }

  let lastDay = null;

  return (
    <View>
      {messages.map((reply) => {
        const isAdmin = reply.senderRole === 'admin';
        const isOwn = reply.senderRole === ownRole;
        const currentDay = dayKey(reply.createdAt);
        const showDay = currentDay !== lastDay;
        lastDay = currentDay;

        return (
          <View key={reply.id}>
            {showDay ? (
              <View style={styles.dayRow}>
                <View style={styles.dayLine} />
                <Text style={styles.dayText}>{dayLabel(reply.createdAt)}</Text>
                <View style={styles.dayLine} />
              </View>
            ) : null}

            <View style={[styles.row, isOwn && styles.rowOwn]}>
              {!isOwn ? (
                <Avatar name={reply.sender} size={30} style={styles.avatar} />
              ) : null}

              <View style={[styles.bubble, isOwn ? styles.ownBubble : styles.otherBubble]}>
                <View style={styles.header}>
                  <Text
                    style={[styles.sender, isOwn ? styles.textOnDark : styles.textOnLight]}
                    numberOfLines={1}
                  >
                    {isOwn ? 'You' : reply.sender}
                  </Text>
                  <View
                    style={[
                      styles.rolePill,
                      isAdmin
                        ? isOwn
                          ? styles.rolePillOnDark
                          : styles.adminPill
                        : isOwn
                          ? styles.rolePillOnDark
                          : styles.studentPill,
                    ]}
                  >
                    {isAdmin ? (
                      <ShieldCheck size={9} color={isOwn ? COLORS.white : COLORS.primary} />
                    ) : (
                      <GraduationCap size={9} color={isOwn ? COLORS.white : COLORS.secondary} />
                    )}
                    <Text
                      style={[
                        styles.roleText,
                        isOwn
                          ? styles.roleTextOnDark
                          : { color: isAdmin ? COLORS.primary : COLORS.secondary },
                      ]}
                    >
                      {isAdmin ? 'ADMIN' : 'STUDENT'}
                    </Text>
                  </View>
                  {reply.isComplaint ? (
                    <View style={styles.complaintPill}>
                      <Text style={styles.complaintPillText}>COMPLAINT</Text>
                    </View>
                  ) : null}
                </View>

                <Text style={[styles.message, isOwn ? styles.textOnDark : styles.textOnLight]}>
                  {reply.message}
                </Text>

                <Text style={[styles.time, isOwn ? styles.timeOnDark : styles.timeOnLight]}>
                  {formatDateTime(reply.createdAt)}
                </Text>
              </View>

              {isOwn ? <Avatar name={reply.sender} size={30} style={styles.avatar} /> : null}
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  dayLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.divider,
  },
  dayText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginHorizontal: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: 12,
  },
  rowOwn: {
    justifyContent: 'flex-end',
  },
  avatar: {
    marginBottom: 4,
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 9,
    marginHorizontal: 8,
  },
  ownBubble: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 5,
  },
  otherBubble: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderBottomLeftRadius: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  sender: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    fontWeight: '700',
    flexShrink: 1,
  },
  rolePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
    marginLeft: 5,
  },
  adminPill: {
    backgroundColor: COLORS.primary + '14',
  },
  studentPill: {
    backgroundColor: COLORS.secondary + '18',
  },
  rolePillOnDark: {
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  roleText: {
    fontSize: 7.5,
    fontWeight: '800',
    marginLeft: 3,
    letterSpacing: 0.3,
  },
  roleTextOnDark: {
    color: COLORS.white,
  },
  complaintPill: {
    marginLeft: 5,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 5,
    backgroundColor: COLORS.accent + '18',
  },
  complaintPillText: {
    fontSize: 7,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 0.3,
  },
  message: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    lineHeight: 19,
  },
  textOnDark: {
    color: COLORS.white,
  },
  textOnLight: {
    color: COLORS.text,
  },
  time: {
    fontSize: 9.5,
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  timeOnDark: {
    color: 'rgba(255,255,255,0.6)',
  },
  timeOnLight: {
    color: COLORS.textMuted,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 22,
    paddingHorizontal: 16,
    backgroundColor: COLORS.background,
    borderRadius: 14,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.border,
  },
  emptyIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.divider,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  emptyText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default ConversationThread;
