import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PRIORITIES } from '../utils/dummyData';
import { TYPOGRAPHY } from '../theme/typography';

const PriorityBadge = ({ priority }) => {
  const priorityConfig = PRIORITIES[priority.toUpperCase()] || PRIORITIES.LOW;

  return (
    <View style={[styles.badge, { backgroundColor: priorityConfig.color }]}>
      <Text style={[styles.text]}>
        {priorityConfig.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  text: {
    ...TYPOGRAPHY.bodySmall,
    fontWeight: '800',
    fontSize: 10,
    color: '#FFFFFF',
    textTransform: 'uppercase',
  },
});

export default PriorityBadge;
