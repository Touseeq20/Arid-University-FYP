import React from 'react';
import { View, StyleSheet, FlatList, Text } from 'react-native';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import ComplaintCard from '../../components/ComplaintCard';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';

const ComplaintList = ({ navigation }) => {
  const { user } = useAuth();
  const { complaints } = useComplaints();

  const studentComplaints = user ? complaints.filter(c => c.studentId === user.id) : [];

  if (!user) return null;

  return (
    <View style={styles.container}>
      <Header title="My Complaints" showBack />
      
      <FlatList
        data={studentComplaints}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <ComplaintCard 
            complaint={item} 
            onPress={() => navigation.navigate('ComplaintDetail', { complaintId: item.id })}
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No complaints found.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: 20,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textMuted,
  },
});

export default ComplaintList;
