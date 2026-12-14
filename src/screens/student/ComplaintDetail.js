import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Keyboard,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import ComplaintProgress from '../../components/ComplaintProgress';
import ConversationThread from '../../components/ConversationThread';
import VoiceInputButton from '../../components/VoiceInputButton';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { rewriteReply } from '../../services/ai';
import {
  complaintRef,
  formatDateTime,
  formatDuration,
  getPriorityConfig,
  getStatusConfig,
} from '../../utils/dummyData';
import {
  Calendar,
  Send,
  Hash,
  Sparkles,
  MessageSquare,
  Inbox,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
} from 'lucide-react-native';

const ComplaintDetail = ({ route, navigation }) => {
  const { complaintId } = route.params;
  const { user } = useAuth();
  const { complaints, addReply, markComplaintRead } = useComplaints();
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [isRewriting, setIsRewriting] = useState(false);
  const [showOriginal, setShowOriginal] = useState(false);
  const chatScrollRef = useRef(null);

  const complaint = useMemo(
    () => complaints.find((c) => c.id === complaintId),
    [complaints, complaintId]
  );

  const isOwner = Boolean(complaint && user && complaint.studentId === user.id);

  useEffect(() => {
    if (isOwner) {
      markComplaintRead(complaintId);
    }
  }, [isOwner, complaintId]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const sub = Keyboard.addListener(showEvent, () => {
      setTimeout(() => chatScrollRef.current?.scrollToEnd?.({ animated: true }), 150);
    });
    return () => sub.remove();
  }, []);

  if (!complaint || !isOwner) {
    return (
      <View style={styles.container}>
        <Header title="Complaint Details" showBack />
        <View style={styles.notFound}>
          <View style={styles.notFoundIcon}>
            <Inbox size={30} color={COLORS.primary} />
          </View>
          <Text style={styles.notFoundTitle}>Complaint not found</Text>
          <Text style={styles.notFoundText}>
            This complaint may have been removed or is not available for your account.
          </Text>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
            activeOpacity={0.85}
          >
            <ChevronLeft size={16} color={COLORS.white} />
            <Text style={styles.backBtnText}>Go back</Text>
          </TouchableOpacity>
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
  const isClosed = complaint.status === 'Resolved' || complaint.status === 'Rejected';
  const closedEntry = [...(complaint.history || [])].reverse().find((h) => h.status === 'Resolved' || h.status === 'Rejected');
  const closedAt = closedEntry?.createdAt || (isClosed ? complaint.updatedAt : null);
  const resolutionDuration = formatDuration(complaint.createdAt, closedAt);

  const handleAiRewrite = async () => {
    if (isRewriting) return;
    if (!message.trim()) {
      Alert.alert('Write a draft first', 'Type your message, then improve it with AI.');
      return;
    }
    setIsRewriting(true);
    try {
      const text = await rewriteReply({ text: message, complaint });
      if (text) setMessage(text);
    } catch (e) {
      Alert.alert('AI unavailable', 'Please write the message manually.');
    } finally {
      setIsRewriting(false);
    }
  };

  const handleSend = async () => {
    const text = message.trim();
    if (!text || sending) return;
    setSending(true);
    try {
      await addReply({
        complaintId: complaint.id,
        senderId: user.id,
        senderName: user.name,
        senderRole: 'student',
        message: text,
      });
      setMessage('');
      setTimeout(() => chatScrollRef.current?.scrollToEnd?.({ animated: true }), 120);
    } catch (e) {
      Alert.alert('Error', 'Could not send your message. Please try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Header title="Complaint Details" showBack />
      <ScrollView
        ref={chatScrollRef}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: 36 + Math.max(insets.bottom, 8) }]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <LinearGradient
          colors={GRADIENTS.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroDecor1} />
          <View style={styles.heroTopRow}>
            <View style={styles.refPill}>
              <Hash size={11} color={COLORS.white} />
              <Text style={styles.refText}>{complaintRef(complaint)}</Text>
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
          <Text style={styles.cardLabel}>PROGRESS</Text>
          <ComplaintProgress status={complaint.status} />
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

          <Text style={styles.messageText}>{complaint.description}</Text>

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

        <View style={[styles.card, styles.chatCard]}>
          <View style={styles.chatHeader}>
            <View style={styles.chatHeaderLeft}>
              <MessageSquare size={16} color={COLORS.primary} />
              <Text style={styles.chatTitle}>Conversation</Text>
            </View>
            <View style={styles.countPill}>
              <Text style={styles.countPillText}>{complaint.replies.length}</Text>
            </View>
          </View>

          <ConversationThread
            replies={complaint.replies}
            ownRole="student"
            complaint={complaint}
          />

          <View style={styles.composer}>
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
            <TouchableOpacity
              style={styles.aiBtn}
              onPress={handleAiRewrite}
              disabled={isRewriting}
              activeOpacity={0.85}
            >
              {isRewriting ? (
                <ActivityIndicator size="small" color={COLORS.accent} />
              ) : (
                <Sparkles size={16} color={COLORS.accent} />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSend}
              disabled={!message.trim() || sending}
              activeOpacity={0.85}
              style={styles.sendWrap}
            >
              <LinearGradient
                colors={
                  !message.trim() || sending
                    ? [COLORS.textMuted, COLORS.textMuted]
                    : GRADIENTS.primary
                }
                style={styles.sendButton}
              >
                {sending ? <ActivityIndicator size="small" color={COLORS.white} /> : <Send size={16} color={COLORS.white} />}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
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
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 9,
    marginTop: 16,
  },
  backBtnText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.white,
    fontWeight: '700',
    marginLeft: 4,
  },
  hero: {
    borderRadius: 22,
    padding: 18,
    overflow: 'hidden',
    marginBottom: 12,
    ...SHADOWS.strong,
  },
  heroDecor1: {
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
  cardLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  summaryBox: {
    flexDirection: 'row',
    backgroundColor: COLORS.accent + '08',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.accent + '20',
    padding: 10,
    marginBottom: 10,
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
  messageText: {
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
  chatCard: {
    paddingBottom: 13,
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
  composer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.divider,
  },
  inputWrap: {
    flex: 1,
    marginRight: 6,
    backgroundColor: COLORS.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 2,
    minHeight: 40,
    justifyContent: 'center',
  },
  input: {
    fontSize: 13,
    color: COLORS.text,
    paddingVertical: 8,
    maxHeight: 100,
  },
  micBtn: {
    marginRight: 6,
    marginBottom: 1,
  },
  aiBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.accent + '10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 6,
    marginBottom: 1,
  },
  sendWrap: {
    borderRadius: 12,
    ...SHADOWS.soft,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ComplaintDetail;
