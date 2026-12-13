import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';

// Reusable header row for complaint detail cards.
export const SectionHeader = ({ Icon, color = COLORS.primary, title, right }) => (
  <View style={styles.header}>
    <View style={styles.headerLeft}>
      <View style={[styles.headerIcon, { backgroundColor: color + '14' }]}>
        <Icon size={15} color={color} />
      </View>
      <Text style={styles.title}>{title}</Text>
    </View>
    {right}
  </View>
);

// Small statistics tile used in the complaint info grid.
export const InfoTile = ({ Icon, label, value, tint = COLORS.primary }) => (
  <View style={styles.tile}>
    <View style={[styles.tileIcon, { backgroundColor: tint + '14' }]}>
      <Icon size={15} color={tint} />
    </View>
    <Text style={styles.tileLabel}>{label}</Text>
    <Text style={styles.tileValue} numberOfLines={2}>
      {value || '—'}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  headerIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 9,
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 15.5,
    color: COLORS.text,
  },
  tile: {
    width: '48.5%',
    backgroundColor: COLORS.background,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  tileIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  tileLabel: {
    ...TYPOGRAPHY.caption,
    fontSize: 8.5,
    color: COLORS.textMuted,
    letterSpacing: 0.6,
    marginBottom: 3,
  },
  tileValue: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 16,
  },
});
