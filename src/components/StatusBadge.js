import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { STATUSES } from '../utils/dummyData';
import { TYPOGRAPHY } from '../theme/typography';

const StatusBadge = ({ status }) => {
  const statusConfig = STATUSES[status.toUpperCase().replace(' ', '_')] || STATUSES.PENDING;

  return (
    <View style={[styles.badge, { backgroundColor: statusConfig.color + '20' }]}>
      <View style={[styles.dot, { backgroundColor: statusConfig.color }]} />
      <Text style={[styles.text, { color: statusConfig.color }]}>
        {statusConfig.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  text: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '700',
    fontSize: 11,
    textTransform: 'uppercase',
  },
});

export default StatusBadge;
