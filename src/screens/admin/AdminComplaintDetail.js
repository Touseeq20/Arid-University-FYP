import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, Modal, TextInput, TouchableOpacity } from 'react-native';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import StatusBadge from '../../components/StatusBadge';
import PriorityBadge from '../../components/PriorityBadge';
import CustomButton from '../../components/CustomButton';
import { useComplaints } from '../../context/ComplaintContext';
import { Sparkles, Send, CheckCircle2 } from 'lucide-react-native';

const AdminComplaintDetail = ({ route, navigation }) => {
  const { complaintId } = route.params;
  const { complaints, updateComplaintStatus, addReply } = useComplaints();
  
  const [replyMessage, setReplyMessage] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);

  const complaint = complaints.find(c => c.id === complaintId);
  if (!complaint) return null;

  const generateAIReply = () => {
    setIsGenerating(true);
    
    // Simulate AI thinking
    setTimeout(() => {
      const responses = {
        'IT Support': `Dear Student, we have received your complaint regarding ${complaint.title}. Our technical team is currently investigating the issue. We expect it to be resolved within 24 hours. Thank you for your patience.`,
        'Academic': `Hello, thank you for bringing up the concern about ${complaint.title}. We have forwarded this to the academic department head. They will review it and get back to you shortly.`,
        'Finance': `We acknowledge your query regarding ${complaint.title}. Please provide any payment receipts if available to speed up the verification process.`,
        'Hostel': `Your complaint about hostel facilities has been noted. Our maintenance staff has been notified and will visit the site soon.`,
        'Administration': `Thank you for your feedback. We are reviewing the matter and will take appropriate action as per university guidelines.`,
      };

      const aiText = responses[complaint.category] || "Thank you for your complaint. We are looking into it and will update you soon.";
      setReplyMessage(aiText);
      setIsGenerating(false);
    }, 1200);
  };

  const handleSendReply = () => {
    if (!replyMessage.trim()) return;
    addReply(complaint.id, replyMessage);
    setReplyMessage('');
    Alert.alert('Sent', 'Your reply has been sent to the student.');
  };

  const handleStatusUpdate = (newStatus) => {
    updateComplaintStatus(complaint.id, newStatus);
    setShowStatusModal(false);
    Alert.alert('Updated', `Complaint status changed to ${newStatus}`);
  };

  return (
    <View style={styles.container}>
      <Header title="Manage Complaint" showBack />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.headerInfo}>
          <View>
            <Text style={styles.studentLabel}>SUBMITTED BY</Text>
            <Text style={styles.studentName}>{complaint.studentName}</Text>
          </View>
          <StatusBadge status={complaint.status} />
        </View>

        <View style={styles.complaintBox}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{complaint.title}</Text>
            <PriorityBadge priority={complaint.priority} />
          </View>
          <Text style={styles.category}>{complaint.category}</Text>
          <Text style={styles.description}>{complaint.description}</Text>
        </View>

        <View style={styles.actionSection}>
          <Text style={styles.sectionTitle}>Update Status</Text>
          <View style={styles.statusButtons}>
            {['In Progress', 'Resolved', 'Rejected'].map((status) => (
              <TouchableOpacity 
                key={status}
                style={[
                  styles.statusBtn, 
                  complaint.status === status && styles.activeStatusBtn,
                  { borderColor: COLORS.primary }
                ]}
                onPress={() => handleStatusUpdate(status)}
              >
                <Text style={[
                  styles.statusBtnText,
                  complaint.status === status && styles.activeStatusBtnText
                ]}>{status}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.replySection}>
          <View style={styles.replyHeader}>
            <Text style={styles.sectionTitle}>Send Reply</Text>
            <TouchableOpacity 
              style={styles.aiButton} 
              onPress={generateAIReply}
              disabled={isGenerating}
            >
              <Sparkles size={16} color={COLORS.accent} />
              <Text style={styles.aiButtonText}>
                {isGenerating ? 'Generating...' : 'AI Suggest'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.replyInputContainer}>
            <TextInput
              style={styles.replyInput}
              placeholder="Type your response here..."
              multiline
              value={replyMessage}
              onChangeText={setReplyMessage}
            />
            <TouchableOpacity 
              style={[styles.sendButton, !replyMessage.trim() && styles.sendButtonDisabled]}
              onPress={handleSendReply}
              disabled={!replyMessage.trim()}
            >
              <Send size={20} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {complaint.replies.length > 0 && (
          <View style={styles.historySection}>
            <Text style={styles.sectionTitle}>Reply History</Text>
            {complaint.replies.map((reply, index) => (
              <View key={index} style={styles.historyCard}>
                <Text style={styles.historyMessage}>{reply.message}</Text>
                <Text style={styles.historyDate}>{new Date(reply.createdAt).toLocaleString()}</Text>
              </View>
            ))}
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
  headerInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  studentLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  studentName: {
    ...TYPOGRAPHY.h3,
    fontSize: 18,
    color: COLORS.text,
  },
  complaintBox: {
    backgroundColor: COLORS.surface,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 24,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  title: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    flex: 1,
    marginRight: 10,
  },
  category: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    marginBottom: 12,
  },
  description: {
    ...TYPOGRAPHY.body,
    color: COLORS.textSecondary,
    lineHeight: 22,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    color: COLORS.text,
    marginBottom: 12,
  },
  actionSection: {
    marginBottom: 24,
  },
  statusButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statusBtn: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 4,
  },
  activeStatusBtn: {
    backgroundColor: COLORS.primary,
  },
  statusBtnText: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '700',
    color: COLORS.primary,
  },
  activeStatusBtnText: {
    color: COLORS.white,
  },
  replySection: {
    marginBottom: 24,
  },
  replyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  aiButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent + '15',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.accent + '30',
  },
  aiButtonText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.accent,
    fontWeight: '700',
    marginLeft: 6,
  },
  replyInputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
  },
  replyInput: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    paddingRight: 60,
    minHeight: 100,
    textAlignVertical: 'top',
    color: COLORS.text,
  },
  sendButton: {
    position: 'absolute',
    right: 8,
    bottom: 8,
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  historySection: {
    marginBottom: 40,
  },
  historyCard: {
    backgroundColor: COLORS.divider,
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
  },
  historyMessage: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.text,
    marginBottom: 4,
  },
  historyDate: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
});

export default AdminComplaintDetail;
