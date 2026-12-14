import React, { useEffect, useMemo, useRef, useState } from 'react';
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
  Keyboard,
} from 'react-native';
import { COLORS, GRADIENTS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import Avatar from '../../components/Avatar';
import ConversationThread from '../../components/ConversationThread';
import VoiceInputButton from '../../components/VoiceInputButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import {
  complaintRef,
  formatDateTime,
  formatDuration,
  getStatusConfig,
} from '../../utils/dummyData';
import { rewriteReply } from '../../services/ai';
import { LinearGradient } from 'expo-linear-gradient';
import {
  Send,
  Calendar,
  ChevronRight,
  Hash,
  MessageSquare,
  Inbox,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  X,
  Clock,
  Sparkles,
} from 'lucide-react-native';

const CLOSED = ['Resolved', 'Rejected'];

const AdminComplaintDetail = ({ route, navigation }) => {
  const { complaintId } = route.params;
  const { user } = useAuth();
  const { complaints, updateComplaintStatus, addReply } = useComplaints();

  const [message, setMessage] = useState('');
  const [isRewriting, setIsRewriting] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [statusNote, setStatusNote] = useState('');
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const openedRef = useRef(false);
  const chatScrollRef = useRef(null);

  const complaint = useMemo(
    () => complaints.find((c) => c.id === complaintId),
    [complaints, complaintId]
  );

  // Auto-move Submitted complaints to Under Review when admin opens them.
  useEffect(() => {
    if (!complaint || !user || openedRef.current) return;
    if (complaint.status === 'Submitted') {
      openedRef.current = true;
      updateComplaintStatus(complaint.id, 'Under Review', user.id).catch(() => {});
    } else {
      openedRef.current = true;
    }
  }, [complaint?.id, complaint?.status, user?.id]);

  // Keep latest messages visible when keyboard opens.
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const sub = Keyboard.addListener(showEvent, () => {
      setTimeout(() => chatScrollRef.current?.scrollToEnd?.({ animated: true }), 120);
    });
    return () => sub.remove();
  }, []);

  if (!complaint) {
    return (
      <View style={styles.container}>
        <Header title="Complaint" showBack />
        <View style={styles.notFound}>
          <View style={styles.notFoundIcon}>
            <Inbox size={30} color={COLORS.primary} />
          </View>
          <Text style={styles.notFoundTitle}>Complaint not found</Text>
          <Text style={styles.notFoundText}>This complaint is no longer available.</Text>
        </View>
      </View>
    );
  }

  const statusConfig = getStatusConfig(complaint.status);
  const isClosed = CLOSED.includes(complaint.status);
  const originalText = complaint.originalDescription || '';
  const hasOriginal =
    Boolean(originalText.trim()) && originalText.trim() !== (complaint.description || '').trim();

  const closedEntry = useMemo(() => {
    const history = complaint.history || [];
    for (let i = history.length - 1; i >= 0; i -= 1) {
      if (CLOSED.includes(history[i].status)) return history[i];
    }
    return isClosed ? { status: complaint.status, createdAt: complaint.updatedAt } : null;
  }, [complaint.history, complaint.updatedAt, complaint.status, isClosed]);

  const resolutionTime = closedEntry?.createdAt || (isClosed ? complaint.updatedAt : null);
  const duration = formatDuration(complaint.createdAt, resolutionTime);

  const openStatusModal = (status) => {
    setStatusNote('');
    setPendingStatus(status);
  };

  const confirmStatus = async () => {
    const note = statusNote.trim();
    if (!note) {
      Alert.alert('Reason required', 'Please write a short message for the student.');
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
    const text = message.trim();
    if (!text || isSending) return;
    setIsSending(true);
    try {
      // When the conversation starts, move to In Progress automatically.
      if (complaint.status === 'Submitted' || complaint.status === 'Under Review') {
        try {
          await updateComplaintStatus(complaint.id, 'In Progress', user.id);
        } catch (e) {
          // Status update is best-effort; the reply should still be sent.
        }
      }
      await addReply({
        complaintId: complaint.id,
        senderId: user.id,
        senderName: user.name,
        senderRole: 'admin',
        message: text,
      });
      setMessage('');
      setTimeout(() => chatScrollRef.current?.scrollToEnd?.({ animated: true }), 120);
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
      keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
    >
      <Header title="Complaint" showBack />

      <ScrollView
        ref={chatScrollRef}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <TouchableOpacity
          style={styles.studentRow}
          onPress={() => navigation.navigate('StudentDetail', { studentId: complaint.studentId })}
          activeOpacity={0.85}
        >
          <Avatar uri={complaint.studentAvatar} name={complaint.studentName} size={38} />
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{complaint.studentName}</Text>
            <Text style={styles.studentMeta} numberOfLines={1}>
              {[complaint.studentRoll, complaint.studentDepartment].filter(Boolean).join(' • ') || 'Student'}
            </Text>
          </View>
          <ChevronRight size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <View style={styles.summaryCard}>
          <LinearGradient
            colors={['#0B6B3A', '#149157', '#1C8F8A']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.summaryHero}
          >
            <View style={styles.summaryHeroDecor} />
            <View style={styles.topMeta}>
              <View style={styles.refPill}>
                <Hash size={10} color="rgba(255,255,255,0.85)" />
                <Text style={styles.refText}>{complaintRef(complaint)}</Text>
              </View>
              <View style={styles.statusPill}>
                <View style={[styles.statusDot, { backgroundColor: statusConfig.color }]} />
                <Text style={styles.statusText}>{statusConfig.label}</Text>
              </View>
            </View>

            <Text style={styles.title}>{complaint.title}</Text>

            <View style={styles.metaLine}>
              <Calendar size={12} color="rgba(255,255,255,0.8)" />
              <Text style={styles.metaText}>{formatDateTime(complaint.createdAt)}</Text>
              <Text style={styles.metaDot}>•</Text>
              <Text style={styles.metaText} numberOfLines={1}>{complaint.category}</Text>
            </View>
          </LinearGradient>

          {complaint.aiSummary ? (
            <View style={styles.aiSummaryCard}>
              <View style={styles.aiSummaryIcon}>
                <Sparkles size={14} color={COLORS.white} />
              </View>
              <View style={styles.aiSummaryBody}>
                <Text style={styles.aiSummaryLabel}>AI SUMMARY</Text>
                <Text style={styles.aiSummary}>{complaint.aiSummary}</Text>
              </View>
            </View>
          ) : null}

          {isClosed ? (
            <View style={[styles.closedBanner, complaint.status === 'Resolved' ? styles.resolvedBanner : styles.rejectedBanner]}>
              {complaint.status === 'Resolved' ? (
                <CheckCircle2 size={15} color={COLORS.success} />
              ) : (
                <XCircle size={15} color={COLORS.danger} />
              )}
              <View style={styles.closedBannerText}>
                <Text style={[styles.closedTitle, { color: complaint.status === 'Resolved' ? COLORS.success : COLORS.danger }]}>
                  {complaint.status === 'Resolved' ? 'Complaint resolved' : 'Complaint rejected'}
                </Text>
                <Text style={styles.closedSub}>
                  {resolutionTime ? `Ended ${formatDateTime(resolutionTime)}` : 'Closed'}
                  {duration ? ` • ${duration}` : ''}
                </Text>
              </View>
            </View>
          ) : null}

          <TouchableOpacity style={styles.detailsToggle} onPress={() => setShowDetails((v) => !v)} activeOpacity={0.8}>
            <Text style={styles.detailsToggleText}>{showDetails ? 'Hide details' : 'View complaint details'}</Text>
            {showDetails ? <ChevronUp size={14} color={COLORS.primary} /> : <ChevronDown size={14} color={COLORS.primary} />}
          </TouchableOpacity>

          {showDetails ? (
            <View style={styles.detailsBox}>
              <Text style={styles.description}>{complaint.description}</Text>
              {hasOriginal ? (
                <>
                  <TouchableOpacity style={styles.originalToggle} onPress={() => setShowOriginal((v) => !v)}>
                    <Text style={styles.originalToggleText}>{showOriginal ? 'Hide original' : 'Show original message'}</Text>
                  </TouchableOpacity>
                  {showOriginal ? <Text style={styles.originalText}>{originalText}</Text> : null}
                </>
              ) : null}
              <Text style={styles.detailMeta}>Department: {complaint.assignedDepartment || 'Not assigned'}</Text>
            </View>
          ) : null}
        </View>

        <View style={styles.chatSection}>
          <View style={styles.chatHeader}>
            <View style={styles.chatHeaderLeft}>
              <MessageSquare size={15} color={COLORS.primary} />
              <Text style={styles.chatTitle}>Conversation</Text>
            </View>
            <Text style={styles.chatCount}>{complaint.replies.length} replies</Text>
          </View>

          <ConversationThread replies={complaint.replies} ownRole="admin" complaint={complaint} />
        </View>
      </ScrollView>

      <View style={[styles.composerWrap, { paddingBottom: Math.max(insets.bottom, 10) }]}>
        {!isClosed ? (
          <View style={styles.actionRow}>
            <TouchableOpacity style={[styles.actionBtn, styles.resolveBtn]} onPress={() => openStatusModal('Resolved')} activeOpacity={0.85}>
              <CheckCircle2 size={14} color={COLORS.success} />
              <Text style={[styles.actionBtnText, { color: COLORS.success }]}>Resolve</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.actionBtn, styles.rejectBtn]} onPress={() => openStatusModal('Rejected')} activeOpacity={0.85}>
              <XCircle size={14} color={COLORS.danger} />
              <Text style={[styles.actionBtnText, { color: COLORS.danger }]}>Reject</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.closedComposerNote}>
            <Clock size={13} color={COLORS.textMuted} />
            <Text style={styles.closedComposerText}>
              Complaint closed{duration ? ` in ${duration}` : ''}. You can still send a message if needed.
            </Text>
          </View>
        )}

        <View style={styles.inputRow}>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Write a message..."
              placeholderTextColor={COLORS.textMuted}
              value={message}
              onChangeText={setMessage}
              multiline
            />
          </View>
          <VoiceInputButton
            onUnavailable={() =>
              Alert.alert(
                'Voice input',
                'Use your phone keyboard microphone to dictate text into this field.'
              )
            }
            style={styles.micBtn}
          />
          <TouchableOpacity style={styles.aiBtn} onPress={handleAiRewrite} disabled={isRewriting} activeOpacity={0.85}>
            {isRewriting ? <ActivityIndicator size="small" color={COLORS.accent} /> : <Sparkles size={16} color={COLORS.accent} />}
          </TouchableOpacity>
          <TouchableOpacity onPress={handleSend} disabled={sendDisabled} activeOpacity={0.85}>
            <LinearGradient colors={sendDisabled ? [COLORS.border, COLORS.border] : GRADIENTS.primary} style={styles.sendBtn}>
              {isSending ? <ActivityIndicator size="small" color={COLORS.white} /> : <Send size={16} color={COLORS.white} />}
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      <Modal visible={Boolean(pendingStatus)} transparent animationType="fade" onRequestClose={() => setPendingStatus(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <View style={[styles.modalIcon, { backgroundColor: pendingStatus === 'Resolved' ? COLORS.success + '14' : COLORS.danger + '14' }]}>
                {pendingStatus === 'Resolved' ? <CheckCircle2 size={20} color={COLORS.success} /> : <XCircle size={20} color={COLORS.danger} />}
              </View>
              <TouchableOpacity onPress={() => setPendingStatus(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <X size={18} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalTitle}>{pendingStatus === 'Resolved' ? 'Resolve complaint' : 'Reject complaint'}</Text>
            <Text style={styles.modalSub}>Write a message for the student. This will close the complaint and save the end time.</Text>
            <TextInput
              style={styles.modalInput}
              placeholder={pendingStatus === 'Resolved' ? 'Explain how the issue was resolved...' : 'Explain why the complaint was rejected...'}
              placeholderTextColor={COLORS.textMuted}
              value={statusNote}
              onChangeText={setStatusNote}
              multiline
              textAlignVertical="top"
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => setPendingStatus(null)}>
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalConfirmWrap} onPress={confirmStatus} disabled={isUpdatingStatus} activeOpacity={0.9}>
                <LinearGradient colors={pendingStatus === 'Rejected' ? [COLORS.danger, '#B91C1C'] : GRADIENTS.primary} style={styles.modalConfirm}>
                  {isUpdatingStatus ? <ActivityIndicator size="small" color={COLORS.white} /> : <Text style={styles.modalConfirmText}>{pendingStatus === 'Resolved' ? 'Resolve & Send' : 'Reject & Send'}</Text>}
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
  container: { flex: 1, backgroundColor: COLORS.background },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 16, paddingBottom: 16 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  notFoundIcon: { width: 66, height: 66, borderRadius: 33, backgroundColor: COLORS.primaryLight, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  notFoundTitle: { ...TYPOGRAPHY.h3, fontSize: 18, color: COLORS.text, marginBottom: 5 },
  notFoundText: { ...TYPOGRAPHY.bodySmall, color: COLORS.textSecondary, textAlign: 'center' },

  studentRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: COLORS.border, marginBottom: 10 },
  studentInfo: { flex: 1, marginLeft: 10, marginRight: 8 },
  studentName: { ...TYPOGRAPHY.bodySmall, fontSize: 14, fontWeight: '700', color: COLORS.text },
  studentMeta: { ...TYPOGRAPHY.bodySmall, fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },

  summaryCard: { backgroundColor: COLORS.surface, borderRadius: 18, padding: 12, borderWidth: 1, borderColor: COLORS.border, marginBottom: 10, ...SHADOWS.soft },
  summaryHero: { borderRadius: 14, padding: 14, overflow: 'hidden' },
  summaryHeroDecor: { position: 'absolute', width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.08)', top: -45, right: -25 },
  topMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  refPill: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  refText: { ...TYPOGRAPHY.caption, fontSize: 9, color: COLORS.white, fontWeight: '800', marginLeft: 4, letterSpacing: 0.4 },
  statusPill: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4, backgroundColor: 'rgba(255,255,255,0.92)' },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 5 },
  statusText: { ...TYPOGRAPHY.bodySmall, fontSize: 10, fontWeight: '800', textTransform: 'uppercase', color: COLORS.text },
  title: { ...TYPOGRAPHY.h3, fontSize: 19, color: COLORS.white, lineHeight: 25 },
  metaLine: { flexDirection: 'row', alignItems: 'center', marginTop: 10, flexWrap: 'wrap' },
  metaText: { ...TYPOGRAPHY.bodySmall, fontSize: 11, color: 'rgba(255,255,255,0.88)', marginLeft: 5, flexShrink: 1 },
  metaDot: { marginHorizontal: 6, color: 'rgba(255,255,255,0.7)', fontSize: 11 },
  aiSummaryCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: '#FFF8E7', borderRadius: 12, padding: 12, marginTop: 12, borderWidth: 1, borderColor: '#F3D58A' },
  aiSummaryIcon: { width: 28, height: 28, borderRadius: 9, backgroundColor: COLORS.accent, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  aiSummaryBody: { flex: 1 },
  aiSummaryLabel: { ...TYPOGRAPHY.caption, fontSize: 8.5, fontWeight: '800', color: '#A16207', letterSpacing: 0.6, marginBottom: 3 },
  aiSummary: { ...TYPOGRAPHY.bodySmall, fontSize: 12, color: '#6B4E00', lineHeight: 17 },

  closedBanner: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, padding: 10, marginTop: 12 },
  resolvedBanner: { backgroundColor: COLORS.success + '10' },
  rejectedBanner: { backgroundColor: COLORS.danger + '10' },
  closedBannerText: { marginLeft: 9, flex: 1 },
  closedTitle: { ...TYPOGRAPHY.bodySmall, fontSize: 12.5, fontWeight: '700' },
  closedSub: { ...TYPOGRAPHY.bodySmall, fontSize: 10.5, color: COLORS.textSecondary, marginTop: 2 },

  detailsToggle: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginTop: 12, paddingVertical: 2 },
  detailsToggleText: { ...TYPOGRAPHY.bodySmall, fontSize: 11.5, fontWeight: '700', color: COLORS.primary, marginRight: 4 },
  detailsBox: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.divider },
  description: { ...TYPOGRAPHY.body, fontSize: 13.5, color: COLORS.text, lineHeight: 20 },
  originalToggle: { marginTop: 10 },
  originalToggleText: { ...TYPOGRAPHY.bodySmall, fontSize: 11, color: COLORS.primary, fontWeight: '700' },
  originalText: { ...TYPOGRAPHY.bodySmall, fontSize: 12, color: COLORS.textSecondary, lineHeight: 18, marginTop: 6, fontStyle: 'italic' },
  detailMeta: { ...TYPOGRAPHY.bodySmall, fontSize: 10.5, color: COLORS.textMuted, marginTop: 10 },

  chatSection: { backgroundColor: COLORS.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: COLORS.border, minHeight: 260 },
  chatHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, paddingBottom: 10, borderBottomWidth: 1, borderBottomColor: COLORS.divider },
  chatHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  chatTitle: { ...TYPOGRAPHY.h3, fontSize: 15, color: COLORS.text, marginLeft: 7 },
  chatCount: { ...TYPOGRAPHY.bodySmall, fontSize: 10.5, color: COLORS.textMuted },

  composerWrap: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 10, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border },
  actionRow: { flexDirection: 'row', marginBottom: 10 },
  actionBtn: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1, marginRight: 8 },
  resolveBtn: { backgroundColor: COLORS.success + '0D', borderColor: COLORS.success + '35' },
  rejectBtn: { backgroundColor: COLORS.danger + '0D', borderColor: COLORS.danger + '35' },
  actionBtnText: { ...TYPOGRAPHY.bodySmall, fontSize: 11.5, fontWeight: '700', marginLeft: 5 },
  closedComposerNote: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  closedComposerText: { ...TYPOGRAPHY.bodySmall, fontSize: 11, color: COLORS.textMuted, marginLeft: 6, flex: 1 },

  inputRow: { flexDirection: 'row', alignItems: 'flex-end' },
  inputWrap: { flex: 1, backgroundColor: COLORS.background, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 12, paddingVertical: 8, minHeight: 42, maxHeight: 120, justifyContent: 'center' },
  input: { fontSize: 13, color: COLORS.text, maxHeight: 100, padding: 0 },
  micBtn: { marginLeft: 8, marginBottom: 2 },
  aiBtn: { width: 38, height: 38, borderRadius: 10, backgroundColor: COLORS.accent + '10', justifyContent: 'center', alignItems: 'center', marginLeft: 8, marginBottom: 2 },
  sendBtn: { width: 40, height: 40, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginLeft: 8, marginBottom: 2 },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(15,23,42,0.45)', justifyContent: 'center', paddingHorizontal: 24 },
  modalCard: { backgroundColor: COLORS.surface, borderRadius: 22, padding: 18, ...SHADOWS.strong },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  modalIcon: { width: 42, height: 42, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  modalTitle: { ...TYPOGRAPHY.h3, fontSize: 18, color: COLORS.text },
  modalSub: { ...TYPOGRAPHY.bodySmall, fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 18 },
  modalInput: { backgroundColor: COLORS.background, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 12, minHeight: 96, fontSize: 13, color: COLORS.text, marginTop: 14 },
  modalActions: { flexDirection: 'row', marginTop: 14 },
  modalCancel: { flex: 1, height: 46, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, justifyContent: 'center', alignItems: 'center', marginRight: 10 },
  modalCancelText: { ...TYPOGRAPHY.bodySmall, fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  modalConfirmWrap: { flex: 1.4, borderRadius: 12, overflow: 'hidden' },
  modalConfirm: { height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  modalConfirmText: { ...TYPOGRAPHY.bodySmall, fontSize: 13, fontWeight: '800', color: COLORS.white },
});

export default AdminComplaintDetail;
