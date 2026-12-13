import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { COLORS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import ComplaintCard from '../../components/ComplaintCard';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { Plus, Bell, Clock, CheckCircle, AlertCircle } from 'lucide-react-native';

const StudentDashboard = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { complaints } = useComplaints();

  const studentComplaints = user ? complaints.filter(c => c.studentId === user.id) : [];
  const pendingCount = studentComplaints.filter(c => c.status === 'Pending').length;
  const resolvedCount = studentComplaints.filter(c => c.status === 'Resolved').length;

  const renderStatCard = (title, count, icon, color) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={[styles.statIcon, { backgroundColor: color + '15' }]}>
        {icon}
      </View>
      <View>
        <Text style={styles.statCount}>{count}</Text>
        <Text style={styles.statTitle}>{title}</Text>
      </View>
    </View>
  );

  if (!user) return null;

  return (
    <View style={styles.container}>
      <Header 
        title={`Hi, ${user.name.split(' ')[0]}`} 
        rightElement={
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        }
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          {renderStatCard('Pending', pendingCount, <Clock size={20} color={COLORS.warning} />, COLORS.warning)}
          {renderStatCard('Resolved', resolvedCount, <CheckCircle size={20} color={COLORS.success} />, COLORS.success)}
        </View>

        <TouchableOpacity 
          style={styles.createBtn}
          onPress={() => navigation.navigate('CreateComplaint')}
        >
          <View style={styles.createBtnContent}>
            <View style={styles.plusIcon}>
              <Plus size={24} color={COLORS.white} />
            </View>
            <View>
              <Text style={styles.createBtnTitle}>New Complaint</Text>
              <Text style={styles.createBtnSub}>Submit a new issue for review</Text>
            </View>
          </View>
        </TouchableOpacity>

        <View style={styles.sectionHeader}>
          <Text style={TYPOGRAPHY.h3}>Recent Complaints</Text>
          <TouchableOpacity onPress={() => navigation.navigate('ComplaintList')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>

        {studentComplaints.length > 0 ? (
          studentComplaints.slice(0, 3).map(item => (
            <ComplaintCard 
              key={item.id} 
              complaint={item} 
              onPress={() => navigation.navigate('ComplaintDetail', { complaintId: item.id })}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <AlertCircle size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No complaints yet</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 10,
  },
  logoutBtn: {
    padding: 8,
  },
  logoutText: {
    color: COLORS.danger,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: COLORS.surface,
    width: '48%',
    padding: 16,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    ...SHADOWS.soft,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  statCount: {
    ...TYPOGRAPHY.h2,
    fontSize: 20,
    color: COLORS.text,
  },
  statTitle: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
  },
  createBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 32,
    ...SHADOWS.medium,
  },
  createBtnContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  plusIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  createBtnTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.white,
  },
  createBtnSub: {
    ...TYPOGRAPHY.bodySmall,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAll: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.primary,
    fontWeight: '700',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textMuted,
    marginTop: 12,
  },
});

export default StudentDashboard;
