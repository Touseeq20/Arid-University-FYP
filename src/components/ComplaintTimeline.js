import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';
import {
  formatDateTime,
  getStatusConfig,
  normalizeStatus,
} from '../utils/dummyData';
import { Clock, CheckCircle2, XCircle, Activity, Eye } from 'lucide-react-native';

const TimelineIcon = ({ status, color }) => {
  const normalized = normalizeStatus(status);
  if (normalized === 'Resolved') return <CheckCircle2 size={14} color={color} />;
  if (normalized === 'Rejected') return <XCircle size={14} color={color} />;
  if (normalized === 'In Progress') return <Activity size={14} color={color} />;
  if (normalized === 'Under Review') return <Eye size={14} color={color} />;
  return <Clock size={14} color={color} />;
};

// Vertical activity timeline, newest entry first.
const ComplaintTimeline = ({ history = [] }) => {
  const entries = [...history].reverse();

  if (entries.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No activity recorded yet.</Text>
      </View>
    );
  }

  return (
    <View>
      {entries.map((entry, index) => {
        const config = getStatusConfig(entry.status);
        const isLast = index === entries.length - 1;

        return (
          <View key={entry.id || `${entry.status}-${index}`} style={styles.row}>
            <View style={styles.left}>
              <View style={[styles.dot, { backgroundColor: config.color + '16' }]}>
                <TimelineIcon status={entry.status} color={config.color} />
              </View>
              {!isLast && <View style={styles.line} />}
            </View>
            <View style={[styles.body, isLast && styles.bodyLast]}>
              <View style={styles.titleRow}>
                <Text style={[styles.status, { color: config.color }]}>{config.label}</Text>
                {index === 0 ? (
                  <View style={styles.latestPill}>
                    <Text style={styles.latestText}>LATEST</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.date}>{formatDateTime(entry.createdAt)}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  left: {
    alignItems: 'center',
    marginRight: 12,
  },
  dot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.divider,
    marginVertical: 4,
  },
  body: {
    flex: 1,
    paddingTop: 4,
    paddingBottom: 16,
  },
  bodyLast: {
    paddingBottom: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  status: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    fontWeight: '700',
  },
  latestPill: {
    marginLeft: 8,
    backgroundColor: COLORS.primaryLight,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  latestText: {
    fontSize: 8,
    fontWeight: '800',
    color: COLORS.primary,
    letterSpacing: 0.4,
  },
  date: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  empty: {
    paddingVertical: 10,
  },
  emptyText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
});

export default ComplaintTimeline;
