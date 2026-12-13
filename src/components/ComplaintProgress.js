import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import { FileText, Eye, Wrench, CheckCircle2, XCircle } from 'lucide-react-native';
import { normalizeStatus } from '../utils/dummyData';

const STEPS = [
  { key: 'Submitted', label: 'Submitted', Icon: FileText },
  { key: 'Under Review', label: 'Under Review', Icon: Eye },
  { key: 'In Progress', label: 'In Progress', Icon: Wrench },
  { key: 'Resolved', label: 'Resolved', Icon: CheckCircle2 },
];

const stepIndexFor = (status) => {
  const normalized = normalizeStatus(status);
  if (normalized === 'Under Review') return 1;
  if (normalized === 'In Progress') return 2;
  if (normalized === 'Resolved') return 3;
  return 0;
};

// Horizontal progress stepper for a complaint's lifecycle.
const ComplaintProgress = ({ status }) => {
  if (normalizeStatus(status) === 'Rejected') {
    return (
      <View style={styles.rejectedBanner}>
        <View style={styles.rejectedIcon}>
          <XCircle size={18} color={COLORS.danger} />
        </View>
        <View style={styles.rejectedText}>
          <Text style={styles.rejectedTitle}>Complaint closed</Text>
          <Text style={styles.rejectedSub}>
            This complaint was reviewed and rejected by the administration.
          </Text>
        </View>
      </View>
    );
  }

  const current = stepIndexFor(status);

  return (
    <View style={styles.row}>
      {STEPS.map((step, index) => {
        const isDone = index < current;
        const isCurrent = index === current;
        const isActive = isDone || isCurrent;
        const Icon = step.Icon;

        return (
          <View key={step.key} style={styles.step}>
            <View style={styles.rail}>
              <View
                style={[
                  styles.connector,
                  index === 0 && styles.connectorHidden,
                  isDone || isCurrent ? styles.connectorDone : null,
                ]}
              />
              <View
                style={[
                  styles.circle,
                  isActive ? styles.circleActive : styles.circleIdle,
                  isCurrent && styles.circleCurrent,
                ]}
              >
                <Icon size={13} color={isActive ? COLORS.white : COLORS.textMuted} />
              </View>
              <View
                style={[
                  styles.connector,
                  index === STEPS.length - 1 && styles.connectorHidden,
                  isDone ? styles.connectorDone : null,
                ]}
              />
            </View>
            <Text
              style={[
                styles.label,
                isDone && styles.labelDone,
                isCurrent && styles.labelCurrent,
              ]}
              numberOfLines={1}
            >
              {step.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 4,
  },
  step: {
    flex: 1,
    alignItems: 'center',
  },
  rail: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
  },
  connector: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.border,
  },
  connectorHidden: {
    backgroundColor: 'transparent',
  },
  connectorDone: {
    backgroundColor: COLORS.primary,
  },
  circle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  circleActive: {
    backgroundColor: COLORS.primary,
  },
  circleIdle: {
    backgroundColor: COLORS.divider,
  },
  circleCurrent: {
    borderWidth: 3,
    borderColor: COLORS.primaryLight,
  },
  label: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 9.5,
    color: COLORS.textMuted,
    marginTop: 6,
    textAlign: 'center',
  },
  labelDone: {
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  labelCurrent: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  rejectedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.danger + '0D',
    borderWidth: 1,
    borderColor: COLORS.danger + '26',
    borderRadius: 14,
    padding: 12,
  },
  rejectedIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.danger + '14',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rejectedText: {
    flex: 1,
  },
  rejectedTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.danger,
  },
  rejectedSub: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
});

export default ComplaintProgress;
