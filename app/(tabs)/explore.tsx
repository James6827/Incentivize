import { useIsFocused } from '@react-navigation/native';
import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { PostingData, getAllPostings } from '../../lib/storage';

export default function ExploreScreen() {
  // const router = useRouter();
  const [postings, setPostings] = useState<PostingData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPosting, setSelectedPosting] = useState<PostingData | null>(null);
  const [popupVisible, setPopupVisible] = useState(false);
  const isFocused = useIsFocused();

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const stored = await getAllPostings();
      setPostings(stored);
    } catch (error) {
      console.error('Error loading postings:', error);
      Alert.alert('Error', 'Failed to load postings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused, loadData]);

  const filteredPostings = postings.filter((posting) =>
    posting.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    posting.industry.toLowerCase().includes(searchQuery.toLowerCase()) ||
    posting.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatBonusCard = (posting: PostingData) => {
    // Milestone 4 exact strings:
    // - $X per deal
    // - $Y per lead
    // - $X per deal + $Y per lead
    if (posting.bonusType === 'per_deal') {
      return `$${posting.bonusAmount} per deal`;
    }

    if (posting.bonusType === 'per_lead') {
      return `$${posting.bonusAmount} per lead`;
    }

    const deal = posting.dealBonusAmount ?? posting.bonusAmount;
    const lead = posting.leadBonusAmount ?? posting.bonusAmount;
    return `$${deal} per deal + $${lead} per lead`;
  };

  const locationLabel = (location: string) => {
    const labels: Record<string, string> = {
      nationwide: 'Nationwide',
      province: 'Province-wide',
      city: 'City-specific',
      multi_city: 'Multi-city',
    };
    return labels[location] || location;
  };

  const renderPosting = ({ item }: { item: PostingData }) => (
    <TouchableOpacity
      style={styles.postingCard}
      onPress={() => {
        setSelectedPosting(item);
        setPopupVisible(true);
      }}
    >
      <View style={styles.cardHeader}>
        <ThemedText style={styles.postingTitle}>{item.title}</ThemedText>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.row}>
          <ThemedText style={styles.label}>Industry:</ThemedText>
          <ThemedText style={styles.value}>{item.industry}</ThemedText>
        </View>

        <View style={styles.row}>
          <ThemedText style={styles.label}>Bonus:</ThemedText>
          <ThemedText style={styles.bonusValue}>{formatBonusCard(item)}</ThemedText>
        </View>

        <View style={styles.row}>
          <ThemedText style={styles.label}>Location:</ThemedText>
          <ThemedText style={styles.value}>
            {item.serviceLocation === 'city'
              ? item.serviceCity?.trim()
                ? `City: ${item.serviceCity.trim()}`
                : 'City: -'
              : locationLabel(item.serviceLocation)}
          </ThemedText>
        </View>


        <ThemedText style={styles.description} numberOfLines={2}>
          {item.description}
        </ThemedText>
      </View>

      <View style={styles.footer}>
        <ThemedText style={styles.creatorName}>{item.creatorName}</ThemedText>
        <ThemedText style={styles.companyName}>{item.creatorCompany}</ThemedText>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <ThemedText style={styles.title}>Service Postings</ThemedText>
        <ThemedText style={styles.subtitle}>Browse opportunities</ThemedText>
      </View>

      <View style={styles.filters}>
        <TextInput
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search by title or industry..."
        />
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ThemedText style={styles.loadingText}>Loading postings...</ThemedText>
        </View>
      ) : (
        <FlatList
          data={filteredPostings}
          renderItem={renderPosting}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <ThemedText style={styles.emptyText}>
                {searchQuery
                  ? 'No postings match your search.'
                  : 'No service postings available yet.'}
              </ThemedText>
            </View>
          }
        />
      )}

      <Modal
        visible={popupVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          setPopupVisible(false);
          setSelectedPosting(null);
        }}
      >
        <TouchableOpacity
          style={styles.modalBackdrop}
          activeOpacity={1}
          onPress={() => {
            setPopupVisible(false);
            setSelectedPosting(null);
          }}
        />

        <View style={styles.modalSheet}>
          {selectedPosting && (
            <ScrollView contentContainerStyle={styles.modalContent}>
              <ThemedText style={styles.modalTitle}>{selectedPosting.title}</ThemedText>

              <View style={styles.modalProvider}>
                <ThemedText style={styles.modalProviderName}>{selectedPosting.creatorName}</ThemedText>
                <ThemedText style={styles.modalProviderCompany}>{selectedPosting.creatorCompany}</ThemedText>
              </View>

              <View style={styles.modalDetailBlock}>
                <ThemedText style={styles.modalDetailLabel}>Industry</ThemedText>
                <ThemedText style={styles.modalDetailValue}>{selectedPosting.industry}</ThemedText>
              </View>

              <View style={styles.modalDetailBlock}>
                <ThemedText style={styles.modalDetailLabel}>Bonus</ThemedText>
                <ThemedText style={styles.modalBonusValue}>{formatBonusCard(selectedPosting)}</ThemedText>
              </View>

              <View style={styles.modalDetailBlock}>
                <ThemedText style={styles.modalDetailLabel}>Location</ThemedText>
                <ThemedText style={styles.modalDetailValue}>
                  {selectedPosting.serviceLocation === 'city'
                    ? selectedPosting.serviceCity?.trim()
                      ? `City: ${selectedPosting.serviceCity.trim()}`
                      : 'City: -'
                    : locationLabel(selectedPosting.serviceLocation)}
                </ThemedText>
              </View>


              <View style={styles.modalDetailBlock}>
                <ThemedText style={styles.modalDetailLabel}>Sales Cycle</ThemedText>
                <ThemedText style={styles.modalDetailValue}>{selectedPosting.salesCycleEstimate}</ThemedText>
              </View>

              <View style={styles.modalSection}>
                <ThemedText style={styles.modalSectionTitle}>About This Service</ThemedText>
                <ThemedText style={styles.modalDescription}>{selectedPosting.description}</ThemedText>
              </View>

              <View style={styles.modalSection}>
                <ThemedText style={styles.modalSectionTitle}>Who you should refer</ThemedText>
                <ThemedText style={styles.modalDescription}>{selectedPosting.idealProspect}</ThemedText>
              </View>

              <View style={styles.modalSection}>
                <ThemedText style={styles.modalSectionTitle}>How it works</ThemedText>
                <ThemedText style={styles.modalDescription}>1) You send a referral</ThemedText>
                <ThemedText style={styles.modalDescription}>2) The provider reviews it</ThemedText>
                <ThemedText style={styles.modalDescription}>3) You get paid when it converts</ThemedText>
              </View>

              <View style={styles.modalSection}>
                <ThemedText style={styles.modalSectionTitle}>Provider ratings</ThemedText>
                <ThemedText style={styles.modalDescription}>Payout/closing ratio: 95%</ThemedText>
                <ThemedText style={styles.modalDescription}>Response speed: within 24 hours</ThemedText>
              </View>

              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.modalButtonSecondary]}
                  onPress={() => {
                    // intentionally does nothing (Milestone 4 requirement)
                  }}
                >
                  <ThemedText style={styles.modalButtonText}>Send Message</ThemedText>
                </Pressable>

                <Pressable
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={() => {
                    // intentionally does nothing (Milestone 4 requirement)
                  }}
                >
                  <ThemedText style={styles.modalButtonText}>Submit Referral</ThemedText>
                </Pressable>
              </View>
            </ScrollView>
          )}
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  filters: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#64748b',
  },
  listContainer: {
    padding: 20,
    paddingTop: 10,
  },
  postingCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHeader: {
    marginBottom: 12,
  },
  postingTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
  },
  cardContent: {
    marginBottom: 12,
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  value: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '500',
  },
  bonusValue: {
    fontSize: 14,
    color: '#059669',
    fontWeight: '600',
  },
  description: {
    fontSize: 13,
    color: '#64748b',
    lineHeight: 18,
    marginTop: 4,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10,
  },
  creatorName: {
    fontSize: 13,
    fontWeight: '600',
    color: '#0f172a',
  },
  companyName: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 2,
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

  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  modalSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '80%',
  },
  modalContent: {
    padding: 20,
    paddingBottom: 30,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 10,
  },
  modalProvider: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  modalProviderName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  modalProviderCompany: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  modalDetailBlock: {
    marginBottom: 10,
  },
  modalDetailLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  modalDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginTop: 4,
  },
  modalBonusValue: {
    fontSize: 15,
    fontWeight: '800',
    color: '#059669',
    marginTop: 4,
  },
  modalSection: {
    marginTop: 14,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 4,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  modalButtonSecondary: {
    backgroundColor: '#ffffff',
  },
  modalButtonPrimary: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  modalButtonText: {
    fontWeight: '800',
    fontSize: 14,
    color: '#0f172a',
  },
});
