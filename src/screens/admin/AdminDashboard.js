import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList } from 'react-native';
import { COLORS, SHADOWS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import ComplaintCard from '../../components/ComplaintCard';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { Users, FileText, AlertCircle, Filter } from 'lucide-react-native';

const AdminDashboard = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { complaints } = useComplaints();

  const [filter, setFilter] = useState('All');

  if (!user) return null;

  const totalComplaints = complaints.length;
  const criticalCount = complaints.filter(c => c.priority === 'Critical' || c.priority === 'High').length;
  const pendingCount = complaints.filter(c => c.status === 'Pending').length;

  const filteredComplaints = filter === 'All' 
    ? complaints 
    : complaints.filter(c => c.status === filter);

  const renderStatCard = (title, count, icon, color) => (
    <View style={[styles.statCard, { backgroundColor: color }]}>
      <View style={styles.statIconContainer}>
        {icon}
      </View>
      <Text style={styles.statCount}>{count}</Text>
      <Text style={styles.statTitle}>{title}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Header 
        title="Admin Panel" 
        rightElement={
          <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        }
      />
      
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.statsGrid}>
          {renderStatCard('Total', totalComplaints, <FileText size={20} color={COLORS.primary} />, COLORS.white)}
          {renderStatCard('Critical', criticalCount, <AlertCircle size={20} color={COLORS.danger} />, COLORS.white)}
          {renderStatCard('Pending', pendingCount, <Users size={20} color={COLORS.warning} />, COLORS.white)}
        </View>

        <View style={styles.filterSection}>
          <Text style={TYPOGRAPHY.h3}>All Complaints</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterTabs}>
            {['All', 'Pending', 'In Progress', 'Resolved'].map((tab) => (
              <TouchableOpacity 
                key={tab} 
                style={[styles.filterTab, filter === tab && styles.activeTab]}
                onPress={() => setFilter(tab)}
              >
                <Text style={[styles.filterTabText, filter === tab && styles.activeTabText]}>{tab}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {filteredComplaints.length > 0 ? (
          filteredComplaints.map(item => (
            <ComplaintCard 
              key={item.id} 
              complaint={item} 
              onPress={() => navigation.navigate('AdminComplaintDetail', { complaintId: item.id })}
            />
          ))
        ) : (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No complaints match the filter.</Text>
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
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    width: '31%',
    padding: 16,
    borderRadius: 20,
    alignItems: 'center',
    ...SHADOWS.soft,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  statIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statCount: {
    ...TYPOGRAPHY.h2,
    fontSize: 18,
    color: COLORS.text,
  },
  statTitle: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textSecondary,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  filterSection: {
    marginBottom: 20,
  },
  filterTabs: {
    marginTop: 12,
    flexDirection: 'row',
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    marginRight: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeTab: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterTabText: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  activeTabText: {
    color: COLORS.white,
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

export default AdminDashboard;
