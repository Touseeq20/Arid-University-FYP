import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import Avatar from '../../components/Avatar';
import Chip from '../../components/Chip';
import ConversationThread from '../../components/ConversationThread';
import VoiceInputButton from '../../components/VoiceInputButton';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import {
  ASSIGNABLE_DEPARTMENTS,
  CATEGORIES,
  PRIORITY_ORDER,
  PRIORITIES,
  STATUS_LIST,
  complaintRef,
  formatDateTime,
  getPriorityConfig,
  getStatusConfig,
} from '../../utils/dummyData';
import { rewriteReply } from '../../services/ai';
import {
  Sparkles,
  Send,
  Calendar,
  Building2,
  ChevronRight,
  Hash,
  MessageSquare,
  Inbox,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react-native';

const CLOSING_STATUSES = ['Resolved', 'Rejected'];

const AdminComplaintDetail = ({ route, navigation }) => {
  const { complaintId } = route.params;
  const { user } = useAuth();
  const {
    complaints,
    updateComplaintStatus,
    updateComplaintPriority,
    updateComplaintCategory,
    assignDepartment,
    addReply,
  } = useComplaints();

  const [message, setMessage] = useState('');
  const [isRewriting, setIsRewriting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  const complaint = useMemo(
    () => complaints.find((c) => c.id === complaintId),
    [complaints, complaintId]
  );

  if (!complaint) {
    return (
      <View style={styles.container}>
        <Header title="Manage Complaint" showBack />
        <View style={styles.notFound}>
          <View style={styles.notFoundIcon}>
            <Inbox size={30} color={COLORS.primary} />
          </View>
          <Text style={styles.notFoundTitle}>Complaint not found</Text>
          <Text style={styles.notFoundText}>
            This complaint may have been removed or is no longer available.
          </Text>
        </View>
      </View>
    );
  }

  const statusConfig = getStatusConfig(complaint.status);
  const priorityConfig = getPriorityConfig(complaint.priority);
  const originalText = complaint.originalDescription || '';
  const hasOriginal =
    Boolean(originalText.trim()) &&
    originalText.trim() !== (complaint.description || '').trim();
  const isClosed = CLOSING_STATUSES.includes(complaint.status);
  const pendingConfig = pendingStatus ? getStatusConfig(pendingStatus) : null;

  const handleStatus = (status) => {
    if (status === complaint.status) return;
    setStatusNote('');
    setPendingStatus(status);
  };

  const confirmStatus = async () => {
    const note = statusNote.trim();
    if (!note) {
      Alert.alert(
        'Reason required',
        'Please write a short reason so the student understands this status change.'
      );
      return;
    }
    if (isUpdatingStatus) return;
    setIsUpdatingStatus(true);
    try {
      await updateComplaintStatus(complaint.id, pendingStatus, user.id);
      await addReply({
        complaintId: complaint.id,
        senderId: user.id,
        senderName: user.name,
        senderRole: 'admin',
        message: note,
      });
      setPendingStatus(null);
      setStatusNote('');
    } catch (e) {
      Alert.alert('Error', 'Could not update the status. Please try again.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handlePriority = (priority) => {
    if (priority === complaint.priority) return;
    updateComplaintPriority(complaint.id, priority).catch(() =>
      Alert.alert('Error', 'Could not update the priority.')
    );
  };

  const handleCategory = (category) => {
    if (category === complaint.category) return;
    updateComplaintCategory(complaint.id, category).catch(() =>
      Alert.alert('Error', 'Could not update the category.')
    );
  };

  const handleDepartment = (department) => {
    if (department === complaint.assignedDepartment) return;
    assignDepartment(complaint.id, department).catch(() =>
      Alert.alert('Error', 'Could not assign the department.')
    );
  };

  const handleAiRewrite = async () => {
    if (isRewriting) return;
    if (!message.trim()) {
      Alert.alert('Write a draft first', 'Type your reply, then improve it with AI.');
      return;
    }
    setIsRewriting(true);
    try {
      const text = await rewriteReply({ text: message, complaint });
      if (text) setMessage(text);
    } catch (e) {
      Alert.alert('AI unavailable', 'Please write the reply manually.');
    } finally {
      setIsRewriting(false);
    }
  };

  const handleSend = async () => {
    if (!message.trim() || isSending) return;
    setIsSending(true);
    try {
      await addReply({
        complaintId: complaint.id,
        senderId: user.id,
        senderName: user.name,
        senderRole: 'admin',
        message,
      });
      setMessage('');
    } catch (e) {
      Alert.alert('Error', 'Could not send the reply.');
    } finally {
      setIsSending(false);
    }
  };

  const sendDisabled = !message.trim() || isSending;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Header title="Manage Complaint" showBack />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={styles.studentCard}
          onPress={() =>
            navigation.navigate('StudentDetail', { studentId: complaint.studentId })
          }
          activeOpacity={0.85}
        >
          <Avatar uri={complaint.studentAvatar} name={complaint.studentName} size={42} />
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{complaint.studentName}</Text>
            <Text style={styles.studentMeta} numberOfLines={1}>
              {[complaint.studentRoll, complaint.studentDepartment]
                .filter(Boolean)
                .join(' • ') || 'Student'}
            </Text>
          </View>
          <ChevronRight size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <LinearGradient
          colors={GRADIENTS.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroDecor} />
          <View style={styles.heroTopRow}>
            <View style={styles.refPill}>
              <Hash size={11} color={COLORS.white} />
              <Text style={styles.refText}>{complaintRef(complaint.id)}</Text>
            </View>
            <View style={styles.heroStatusPill}>
              <View style={[styles.heroStatusDot, { backgroundColor: statusConfig.color }]} />
              <Text style={styles.heroStatusText}>{statusConfig.label}</Text>
            </View>
          </View>

          <Text style={styles.heroTitle}>{complaint.title}</Text>

          <View style={styles.heroMetaRow}>
            <Calendar size={12} color="rgba(255,255,255,0.75)" />
            <Text style={styles.heroMetaText}>{formatDateTime(complaint.createdAt)}</Text>
          </View>

          <View style={styles.heroFooter}>
            <Text style={styles.heroCategory} numberOfLines={1}>
              {complaint.category}
            </Text>
            <View style={[styles.heroPriorityPill, { backgroundColor: priorityConfig.color }]}>
              <Text style={styles.heroPriorityText}>{priorityConfig.label}</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardLabel}>STATUS</Text>
            {isClosed ? (
              <View style={styles.closedPill}>
                <CheckCircle2 size={11} color={COLORS.success} />
                <Text style={styles.closedPillText}>Closed</Text>
              </View>
            ) : null}
          </View>
          <View style={styles.chipWrap}>
            {STATUS_LIST.map((status) => {
              const config = getStatusConfig(status);
              return (
                <Chip
                  key={status}
                  label={status}
                  color={config.color}
                  active={complaint.status === status}
                  onPress={() => handleStatus(status)}
                />
              );
            })}
          </View>

          <Text style={[styles.cardLabel, styles.labelSpaced]}>PRIORITY</Text>
          <View style={styles.chipWrap}>
            {PRIORITY_ORDER.map((p) => (
              <Chip
                key={p}
                label={p}
                color={PRIORITIES[p].color}
                active={complaint.priority === p}
                onPress={() => handlePriority(p)}
              />
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>CATEGORY</Text>
          <View style={styles.chipWrap}>
            {CATEGORIES.map((category) => (
              <Chip
                key={category}
                label={category}
                active={complaint.category === category}
                onPress={() => handleCategory(category)}
              />
            ))}
          </View>

          <Text style={[styles.cardLabel, styles.labelSpaced]}>DEPARTMENT</Text>
          <View style={styles.deptRow}>
            <View style={styles.deptPill}>
              <Building2 size={12} color={COLORS.primary} />
              <Text style={styles.deptText} numberOfLines={1}>
                {complaint.assignedDepartment || 'Unassigned'}
              </Text>
            </View>
          </View>
          <View style={styles.chipWrap}>
            {ASSIGNABLE_DEPARTMENTS.map((department) => (
              <Chip
                key={department}
                label={department}
                active={complaint.assignedDepartment === department}
                onPress={() => handleDepartment(department)}
              />
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardLabel}>COMPLAINT</Text>

          {complaint.aiSummary ? (
            <View style={styles.summaryBox}>
              <View style={styles.summaryIcon}>
                <Sparkles size={13} color={COLORS.accent} />
              </View>
              <View style={styles.summaryTextWrap}>
                <Text style={styles.summaryLabel}>AI SUMMARY</Text>
                <Text style={styles.summaryText}>{complaint.aiSummary}</Text>
              </View>
            </View>
          ) : null}

          <Text style={styles.description}>{complaint.description}</Text>

          {hasOriginal ? (
            <>
              <TouchableOpacity
                style={styles.originalToggle}
                onPress={() => setShowOriginal((v) => !v)}
                activeOpacity={0.8}
              >
                <Text style={styles.originalToggleText}>
                  {showOriginal ? 'Hide original message' : 'View original message'}
                </Text>
                {showOriginal ? (
                  <ChevronUp size={14} color={COLORS.primary} />
                ) : (
                  <ChevronDown size={14} color={COLORS.primary} />
                )}
              </TouchableOpacity>
              {showOriginal ? (
                <View style={styles.originalBox}>
                  <Text style={styles.originalLabel}>ORIGINAL MESSAGE</Text>
                  <Text style={styles.originalText}>{originalText}</Text>
                </View>
              ) : null}
            </>
          ) : null}
        </View>

        <View style={styles.card}>
          <View style={styles.chatHeader}>
            <View style={styles.chatHeaderLeft}>
              <MessageSquare size={15} color={COLORS.primary} />
              <Text style={styles.chatTitle}>Conversation</Text>
            </View>
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>{complaint.replies.length}</Text>
            </View>
          </View>

          <ConversationThread
            replies={complaint.replies}
            ownRole="admin"
            complaint={complaint}
          />

          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Write a reply to the student..."
              placeholderTextColor={COLORS.textMuted}
              value={message}
              onChangeText={setMessage}
              multiline
            />
            <View style={styles.toolRow}>
              <TouchableOpacity
                style={styles.aiChip}
                onPress={handleAiRewrite}
                disabled={isRewriting}
                activeOpacity={0.85}
              >
                {isRewriting ? (
                  <ActivityIndicator size="small" color={COLORS.accent} />
                ) : (
                  <Sparkles size={13} color={COLORS.accent} />
                )}
                <Text style={styles.aiChipText}>
                  {isRewriting ? 'Improving...' : 'Improve with AI'}
                </Text>
              </TouchableOpacity>

              <VoiceInputButton
                onUnavailable={() =>
                  Alert.alert(
                    'Voice input',
                    'Aap keyboard ke microphone icon se bol kar likh sakte hain.'
                  )
                }
              />
            </View>
          </View>

          <TouchableOpacity
            onPress={handleSend}
            disabled={sendDisabled}
            activeOpacity={0.9}
            style={styles.sendWrap}
          >
            <LinearGradient
              colors={sendDisabled ? [COLORS.textMuted, COLORS.textMuted] : GRADIENTS.primary}
              style={styles.sendButton}
            >
              {isSending ? (
                <ActivityIndicator size="small" color={COLORS.white} />
              ) : (
                <Send size={16} color={COLORS.white} />
              )}
              <Text style={styles.sendText}>Send Reply</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <Modal
        visible={Boolean(pendingStatus)}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingStatus(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View
                style={[
                  styles.modalIcon,
                  {
                    backgroundColor: pendingStatus === 'Resolved'
                      ? COLORS.success + '14'
                      : pendingStatus === 'Rejected'
                        ? COLORS.danger + '14'
                        : (pendingConfig?.color || COLORS.primary) + '14',
                  },
                ]}
              >
                {pendingStatus === 'Resolved' ? (
                  <CheckCircle2 size={20} color={COLORS.success} />
                ) : (
                  <AlertCircle
                    size={20}
                    color={pendingStatus === 'Rejected' ? COLORS.danger : pendingConfig?.color || COLORS.primary}
                  />
                )}
              </View>
              <TouchableOpacity
                style={styles.modalClose}
                onPress={() => setPendingStatus(null)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <X size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalTitle}>
              {pendingStatus === 'Resolved'
                ? 'Resolve complaint'
                : pendingStatus === 'Rejected'
                  ? 'Reject complaint'
                  : `Change status to ${pendingStatus || ''}`}
            </Text>
            <Text style={styles.modalSub}>
              Add a reason for this update. It will be sent to the student in the conversation.
            </Text>

            <TextInput
              style={styles.modalInput}
              placeholder={
                pendingStatus === 'Resolved'
                  ? 'e.g. The issue has been fixed and verified.'
                  : pendingStatus === 'Rejected'
                    ? 'e.g. This complaint is outside the university policy.'
                    : pendingStatus === 'In Progress'
                      ? 'e.g. The maintenance team is working on this issue.'
                      : pendingStatus === 'Under Review'
                        ? 'e.g. Our team is reviewing your complaint.'
                        : 'e.g. Reopening this complaint for review.'
              }
              placeholderTextColor={COLORS.textMuted}
              value={statusNote}
              onChangeText={setStatusNote}
              multiline
              textAlignVertical="top"
              autoFocus
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setPendingStatus(null)}
                activeOpacity={0.85}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalConfirmWrap}
                onPress={confirmStatus}
                disabled={isUpdatingStatus}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={
                    pendingStatus === 'Rejected'
                      ? [COLORS.danger, '#B91C1C']
                      : GRADIENTS.primary
                  }
                  style={styles.modalConfirm}
                >
                  {isUpdatingStatus ? (
                    <ActivityIndicator size="small" color={COLORS.white} />
                  ) : (
                    <Text style={styles.modalConfirmText}>Update & Send</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 36,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  notFoundIcon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  notFoundTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 18,
    color: COLORS.text,
    marginBottom: 5,
  },
  notFoundText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
  },
  studentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    ...SHADOWS.soft,
  },
  studentInfo: {
    flex: 1,
    marginLeft: 11,
    marginRight: 8,
  },
  studentName: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  studentMeta: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  hero: {
    borderRadius: 22,
    padding: 18,
    overflow: 'hidden',
    marginBottom: 12,
    ...SHADOWS.strong,
  },
  heroDecor: {
    position: 'absolute',
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -60,
    right: -40,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  refPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  refText: {
    ...TYPOGRAPHY.caption,
    fontSize: 9,
    color: COLORS.white,
    fontWeight: '800',
    marginLeft: 4,
    letterSpacing: 0.5,
  },
  heroStatusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  heroStatusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 5,
  },
  heroStatusText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.text,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  heroTitle: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    color: COLORS.white,
    lineHeight: 26,
  },
  heroMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 7,
  },
  heroMetaText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: 'rgba(255,255,255,0.82)',
    marginLeft: 6,
  },
  heroFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.18)',
  },
  heroCategory: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.white,
    flex: 1,
    marginRight: 10,
  },
  heroPriorityPill: {
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  heroPriorityText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.white,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    padding: 15,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    ...SHADOWS.soft,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 9,
  },
  cardLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.7,
    marginBottom: 9,
  },
  labelSpaced: {
    marginTop: 14,
  },
  closedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success + '12',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  closedPillText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 9.5,
    fontWeight: '700',
    color: COLORS.success,
    marginLeft: 3,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  deptRow: {
    flexDirection: 'row',
    marginBottom: 9,
  },
  deptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    maxWidth: '100%',
  },
  deptText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    marginLeft: 5,
  },
  summaryBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.accent + '08',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent + '20',
    padding: 10,
    marginBottom: 11,
  },
  summaryIcon: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: COLORS.accent + '14',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },
  summaryTextWrap: {
    flex: 1,
  },
  summaryLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.accent,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  summaryText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    color: COLORS.textSecondary,
    lineHeight: 16.5,
  },
  description: {
    ...TYPOGRAPHY.body,
    fontSize: 13.5,
    color: COLORS.text,
    lineHeight: 21,
  },
  originalToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 4,
  },
  originalToggleText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
    marginRight: 4,
  },
  originalBox: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 11,
    marginTop: 6,
  },
  originalLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  originalText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 18,
    fontStyle: 'italic',
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  chatHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chatTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 15,
    color: COLORS.text,
    marginLeft: 7,
  },
  countPill: {
    minWidth: 22,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 7,
  },
  countPillText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.primary,
  },
  inputWrap: {
    backgroundColor: COLORS.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    marginTop: 6,
  },
  input: {
    minHeight: 58,
    maxHeight: 130,
    fontSize: 13,
    color: COLORS.text,
    paddingVertical: 2,
    textAlignVertical: 'top',
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  aiChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent + '10',
    borderRadius: 9,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  aiChipText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.accent,
    marginLeft: 5,
  },
  sendWrap: {
    marginTop: 10,
    borderRadius: 12,
    ...SHADOWS.soft,
  },
  sendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 44,
    borderRadius: 12,
  },
  sendText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
    marginLeft: 7,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderRadius: 22,
    padding: 18,
    ...SHADOWS.strong,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  modalIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalClose: {
    padding: 4,
  },
  modalTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 18,
    color: COLORS.text,
  },
  modalSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  modalInput: {
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    minHeight: 96,
    fontSize: 13,
    color: COLORS.text,
    marginTop: 14,
  },
  modalActions: {
    flexDirection: 'row',
    marginTop: 14,
  },
  modalCancel: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  modalCancelText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  modalConfirmWrap: {
    flex: 1.4,
    borderRadius: 12,
    overflow: 'hidden',
  },
  modalConfirm: {
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalConfirmText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
  },
});

export default AdminComplaintDetail;
