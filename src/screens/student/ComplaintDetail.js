import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import { useComplaints } from '../../context/ComplaintContext';
import { Calendar, User, Tag } from 'lucide-react-native';

const ComplaintDetail = ({ route }) => {
  const { complaintId } = route.params;
  const { complaints } = useComplaints();
  
  const complaint = complaints.find(c => c.id === complaintId);

  if (!complaint) return null;

  const formattedDate = new Date(complaint.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <View style={styles.container}>
      <Header title="Details" showBack />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.statusSection}>
          <StatusBadge status={complaint.status} />
          <PriorityBadge priority={complaint.priority} />
        </View>

        <Text style={styles.title}>{complaint.title}</Text>
        
        <View style={styles.metaContainer}>
          <View style={styles.metaItem}>
            <Calendar size={16} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{formattedDate}</Text>
          </View>
          <View style={styles.metaItem}>
            <Tag size={16} color={COLORS.textSecondary} />
            <Text style={styles.metaText}>{complaint.category}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Description</Text>
        <Text style={styles.description}>{complaint.description}</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Responses</Text>
        {complaint.replies.length > 0 ? (
          complaint.replies.map((reply, index) => (
            <View key={index} style={styles.replyCard}>
              <View style={styles.replyHeader}>
                <View style={styles.replyAvatar}>
                  <Text style={styles.avatarText}>{reply.sender[0]}</Text>
                </View>
                <View>
                  <Text style={styles.replySender}>{reply.sender}</Text>
                  <Text style={styles.replyTime}>
                    {new Date(reply.createdAt).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <Text style={styles.replyMessage}>{reply.message}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyReplies}>
            <Text style={styles.emptyRepliesText}>No responses yet. Please wait for an admin to review.</Text>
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
  },
  statusSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  title: {
    ...TYPOGRAPHY.h1,
    fontSize: 26,
    color: COLORS.text,
    marginBottom: 16,
  },
  metaContainer: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 20,
  },
  metaText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 24,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    marginBottom: 12,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  replyCard: {
    backgroundColor: COLORS.surface,
    padding: 16,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  replyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  replyAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  replySender: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '700',
    color: COLORS.text,
  },
  replyTime: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  replyMessage: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  emptyReplies: {
    padding: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    borderStyle: 'dashed',
    borderWidth: 1,
    borderColor: COLORS.textMuted,
    alignItems: 'center',
  },
  emptyRepliesText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});

export default ComplaintDetail;
