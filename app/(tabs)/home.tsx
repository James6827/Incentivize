import { useIsFocused } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, SafeAreaView, StyleSheet, View } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { auth } from '../../lib/firebase';
import { getLeadsByUserId, LeadSubmissionData } from '../../lib/storage';

const statusColors: Record<string, string> = {
  pending: '#f59e0b',
  accepted: '#10b981',
  rejected: '#ef4444',
  paid: '#3b82f6',
};

const statusLabels: Record<string, string> = {
  pending: 'Pending',
  accepted: 'Accepted',
  rejected: 'Rejected',
  paid: 'Paid',
};

export default function HomeScreen() {
  const [leads, setLeads] = useState<LeadSubmissionData[]>([]);
  const [loading, setLoading] = useState(true);
  const isFocused = useIsFocused();

  const loadLeads = useCallback(async () => {
    setLoading(true);
    try {
      if (auth.currentUser) {
        const userLeads = await getLeadsByUserId(auth.currentUser.uid);
        setLeads(userLeads);
      }
    } catch (error: any) {
      console.error('Error loading leads:', error);
      Alert.alert('Error', 'Failed to load your leads.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      loadLeads();
    }
  }, [isFocused, loadLeads]);

  const renderLead = ({ item }: { item: LeadSubmissionData }) => (
    <View style={styles.leadCard}>
      <View style={styles.leadHeader}>
        <View style={styles.leadInfo}>
          <ThemedText style={styles.prospectName}>{item.prospectName}</ThemedText>
          <ThemedText style={styles.postingId}>{item.postingId}</ThemedText>

        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusColors[item.status || 'pending'] }]}>
          <ThemedText style={styles.statusText}>{statusLabels[item.status || 'pending']}</ThemedText>
        </View>
      </View>
      <ThemedText style={styles.leadPhone}>{item.prospectPhone}</ThemedText>
      {item.notes && <ThemedText style={styles.leadNotes}>{item.notes}</ThemedText>}
      <ThemedText style={styles.submittedDate}>Submitted: {new Date(item.createdAt).toLocaleDateString()}</ThemedText>
    </View>
  );

  if (!auth.currentUser) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.container}>
          <ThemedText style={styles.heading}>Sign in to get started</ThemedText>
          <ThemedText style={styles.subheading}>
            Create an account or sign in to view your referrals and opportunities.
          </ThemedText>

        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <ThemedText style={styles.heading}>Your Referrals</ThemedText>
        <ThemedText style={styles.subheading}>Track the status of referrals you&apos;ve submitted</ThemedText>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ThemedText>Loading...</ThemedText>
        </View>
      ) : (
        <FlatList
          data={leads}
          renderItem={renderLead}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ThemedText style={styles.emptyText}>
                No referrals submitted yet. Go to Explore to find opportunities!
              </ThemedText>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  subheading: {
    fontSize: 14,
    color: '#64748b',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 20,
    paddingTop: 10,
  },
  leadCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#2563eb',
  },
  leadHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  leadInfo: {
    flex: 1,
  },
  prospectName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  postingId: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginLeft: 10,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  leadPhone: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 6,
  },
  leadNotes: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 6,
    lineHeight: 18,
  },
  submittedDate: {
    fontSize: 11,
    color: '#94a3b8',
    marginTop: 6,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
  },
});