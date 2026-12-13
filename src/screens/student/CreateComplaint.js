import React, { useRef, useState } from 'react';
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
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, GRADIENTS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import VoiceInputButton from '../../components/VoiceInputButton';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { analyzeComplaint } from '../../services/ai';
import {
  Sparkles,
  Wand2,
  Send,
  CheckCircle2,
  Check,
  X,
} from 'lucide-react-native';

const MIN_LENGTH = 15;

const CreateComplaint = ({ navigation }) => {
  const [description, setDescription] = useState('');
  const [suggestion, setSuggestion] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [improved, setImproved] = useState(false);

  const { user } = useAuth();
  const { addComplaint } = useComplaints();

  // The student's own words before any AI rewrite. Never overwritten by AI.
  const originalRef = useRef('');
  // Cache the AI result so we only call the model once per message.
  const analysisRef = useRef(null);

  const analyze = async (text) => {
    const result = await analyzeComplaint({ description: text });
    analysisRef.current = { forText: text, result };
    return result;
  };

  const handleChange = (value) => {
    setDescription(value);
    setSuggestion(null);
    // While the student is writing (or after rejecting AI), this is the original.
    if (!improved) originalRef.current = value;
    if (analysisRef.current && analysisRef.current.forText !== value.trim()) {
      analysisRef.current = null;
      setImproved(false);
    }
  };

  const handleImprove = async () => {
    const clean = description.trim();
    if (clean.length < MIN_LENGTH) {
      Alert.alert(
        'Add More Detail',
        'Please write a little more about your issue (at least a short sentence).'
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyze(clean);
      setSuggestion(result);
    } catch (e) {
      Alert.alert(
        'AI Unavailable',
        'Could not improve the message right now. You can still submit your original text.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applySuggestion = () => {
    if (!suggestion) return;
    const rewritten = suggestion.rewritten || description.trim();
    setDescription(rewritten);
    setImproved(true);
    analysisRef.current = { forText: rewritten.trim(), result: suggestion };
    setSuggestion(null);
  };

  const discardSuggestion = () => setSuggestion(null);

  const handleSubmit = async () => {
    const clean = description.trim();
    if (clean.length < MIN_LENGTH) {
      Alert.alert(
        'Complaint Too Short',
        'Please describe your issue in at least one sentence so the administration can help.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      let result;
      if (analysisRef.current && analysisRef.current.forText === clean) {
        result = analysisRef.current.result;
      } else {
        result = await analyze(clean);
      }

      const originalText = (originalRef.current || clean).trim();

      const newId = await addComplaint({
        studentId: user.id,
        title: result.title,
        description: clean,
        originalDescription: originalText,
        category: result.category,
        priority: result.priority,
        aiSummary: result.summary,
        aiReason: result.reason,
        aiCategory: result.category,
        aiPriority: result.priority,
      });

      setDescription('');
      setSuggestion(null);
      setImproved(false);
      originalRef.current = '';
      analysisRef.current = null;

      Alert.alert(
        'Complaint Submitted',
        'Your complaint has been sent to the university administration.',
        [
          {
            text: 'View Complaint',
            onPress: () => navigation.navigate('ComplaintDetail', { complaintId: newId }),
          },
          { text: 'OK', style: 'cancel' },
        ]
      );
    } catch (e) {
      Alert.alert('Error', 'Could not submit your complaint. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) return null;

  const busy = isSubmitting || isAnalyzing;
  const charCount = description.trim().length;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.container}
    >
      <Header title="New Complaint" />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={GRADIENTS.primaryDark}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.intro}
        >
          <View style={styles.introDecor1} />
          <View style={styles.introDecor2} />
          <View style={styles.introIcon}>
            <Sparkles size={20} color={COLORS.white} />
          </View>
          <Text style={styles.introTitle}>Tell us what happened</Text>
          <Text style={styles.introText}>
            Describe your issue clearly. AI will prepare the title, category,
            priority and summary automatically when you submit.
          </Text>
        </LinearGradient>

        <View style={styles.card}>
          <View style={styles.cardTopRow}>
            <Text style={styles.label}>YOUR COMPLAINT</Text>
            <View style={styles.metaRight}>
              {improved ? (
                <View style={styles.improvedPill}>
                  <Check size={10} color={COLORS.success} />
                  <Text style={styles.improvedPillText}>AI improved</Text>
                </View>
              ) : null}
              <Text style={styles.counter}>{charCount} characters</Text>
            </View>
          </View>

          <TextInput
            style={styles.input}
            placeholder="Example: The air conditioner in Hostel Room 204 has not been working for two days. The room is very hot and it is affecting my studies. Please fix this as soon as possible."
            placeholderTextColor={COLORS.textMuted}
            value={description}
            onChangeText={handleChange}
            multiline
            textAlignVertical="top"
            editable={!busy}
          />

          <View style={styles.divider} />

          <View style={styles.actionsRow}>
            <TouchableOpacity
              style={[styles.improveBtn, improved && styles.improveBtnDone]}
              onPress={handleImprove}
              disabled={busy}
              activeOpacity={0.85}
            >
              {isAnalyzing ? (
                <ActivityIndicator size="small" color={COLORS.accent} />
              ) : improved ? (
                <CheckCircle2 size={15} color={COLORS.success} />
              ) : (
                <Wand2 size={15} color={COLORS.accent} />
              )}
              <Text style={[styles.improveText, improved && styles.improveTextDone]}>
                {isAnalyzing
                  ? 'Improving...'
                  : improved
                    ? 'Improve Again'
                    : 'Improve with AI'}
              </Text>
            </TouchableOpacity>

            <View style={styles.voiceWrap}>
              <VoiceInputButton
                value={description}
                onText={handleChange}
                onUnavailable={() =>
                  Alert.alert(
                    'Voice input',
                    'Use your phone keyboard microphone to dictate text into this field.'
                  )
                }
              />
              <Text style={styles.voiceLabel}>Speak</Text>
            </View>
          </View>

          {suggestion ? (
            <View style={styles.suggestionCard}>
              <View style={styles.suggestionHeader}>
                <View style={styles.suggestionIcon}>
                  <Sparkles size={14} color={COLORS.accent} />
                </View>
                <View style={styles.suggestionHeaderText}>
                  <Text style={styles.suggestionTitle}>AI Improvement Ready</Text>
                  <Text style={styles.suggestionSub}>
                    Review it - your original message is kept as a reference.
                  </Text>
                </View>
              </View>

              <Text style={styles.suggestionText}>{suggestion.rewritten}</Text>

              <View style={styles.suggestionActions}>
                <TouchableOpacity
                  style={styles.useBtn}
                  onPress={applySuggestion}
                  activeOpacity={0.85}
                >
                  <Check size={14} color={COLORS.white} />
                  <Text style={styles.useBtnText}>Use AI Version</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.keepBtn}
                  onPress={discardSuggestion}
                  activeOpacity={0.85}
                >
                  <X size={14} color={COLORS.textSecondary} />
                  <Text style={styles.keepBtnText}>Keep My Text</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}

        </View>

        <TouchableOpacity
          onPress={handleSubmit}
          disabled={busy}
          activeOpacity={0.9}
          style={styles.submitWrap}
        >
          <LinearGradient
            colors={busy ? [COLORS.textMuted, COLORS.textMuted] : GRADIENTS.primary}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.submitBtn}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color={COLORS.white} />
            ) : (
              <Send size={18} color={COLORS.white} />
            )}
            <Text style={styles.submitText}>
              {isSubmitting ? 'Sending to administration...' : 'Submit Complaint'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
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
    padding: 20,
    paddingBottom: 40,
  },
  intro: {
    borderRadius: 22,
    padding: 18,
    overflow: 'hidden',
    marginBottom: 16,
    ...SHADOWS.medium,
  },
  introDecor1: {
    position: 'absolute',
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: 'rgba(255,255,255,0.07)',
    top: -50,
    right: -30,
  },
  introDecor2: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.05)',
    bottom: -30,
    left: -20,
  },
  introIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.16)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  introTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 19,
    color: COLORS.white,
  },
  introText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12.5,
    color: 'rgba(255,255,255,0.84)',
    marginTop: 5,
    lineHeight: 19,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.soft,
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  label: {
    ...TYPOGRAPHY.caption,
    fontSize: 9.5,
    fontWeight: '800',
    color: COLORS.textSecondary,
    letterSpacing: 0.7,
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  improvedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success + '14',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginRight: 8,
  },
  improvedPillText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 9,
    fontWeight: '800',
    color: COLORS.success,
    marginLeft: 3,
  },
  counter: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textMuted,
  },
  input: {
    minHeight: 170,
    maxHeight: 320,
    backgroundColor: COLORS.background,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    fontSize: 14,
    lineHeight: 21,
    color: COLORS.text,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 12,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  improveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.accent + '12',
    borderWidth: 1,
    borderColor: COLORS.accent + '30',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 38,
  },
  improveBtnDone: {
    backgroundColor: COLORS.success + '12',
    borderColor: COLORS.success + '30',
  },
  improveText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
    marginLeft: 6,
  },
  improveTextDone: {
    color: COLORS.success,
  },
  voiceWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  voiceLabel: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
  suggestionCard: {
    backgroundColor: COLORS.accent + '0A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.accent + '30',
    padding: 13,
    marginTop: 12,
  },
  suggestionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  suggestionIcon: {
    width: 28,
    height: 28,
    borderRadius: 9,
    backgroundColor: COLORS.accent + '18',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },
  suggestionHeaderText: {
    flex: 1,
  },
  suggestionTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.text,
  },
  suggestionSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10.5,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  suggestionText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textSecondary,
  },
  suggestionActions: {
    flexDirection: 'row',
    marginTop: 12,
  },
  useBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 36,
    marginRight: 8,
  },
  useBtnText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.white,
    marginLeft: 5,
  },
  keepBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    height: 36,
  },
  keepBtnText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginLeft: 5,
  },
  submitWrap: {
    marginTop: 18,
    borderRadius: 16,
    ...SHADOWS.medium,
  },
  submitBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 54,
    borderRadius: 16,
  },
  submitText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.white,
    marginLeft: 8,
  },
});

export default CreateComplaint;
