import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { ThemedText } from '../components/themed-text';
import { auth } from '../lib/firebase';
import { getPostingById, PostingData, submitLead } from '../lib/storage';





export default function PostingDetailScreen() {
  const router = useRouter();
  const { postingId } = useLocalSearchParams();
  const [posting, setPosting] = useState<PostingData | undefined>(undefined);



  const [loading, setLoading] = useState(true);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leadForm, setLeadForm] = useState({
    prospectName: '',
    prospectEmail: '',
    prospectPhone: '',
    notes: '',
  });

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        if (typeof postingId === 'string') {
          const postedData = await getPostingById(postingId);
          setPosting(postedData);
        }
        // profile isn't used in the current UI



      } catch (error: any) {

        console.error('Error loading posting:', error);
        Alert.alert('Error', 'Failed to load posting.');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [postingId]);

  const handleSubmitLead = async () => {
    if (!leadForm.prospectName.trim() || !leadForm.prospectEmail.trim() || !leadForm.prospectPhone.trim()) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!auth.currentUser) {
      Alert.alert('Login required', 'Please log in to submit a referral.');
      return;
    }

    if (!posting) {
      Alert.alert('Error', 'Posting not found.');
      return;
    }

    setSubmitting(true);
    try {
      await submitLead({
        postingId: posting.id,
        referrerName: '',
        referrerEmail: auth.currentUser?.email || '',
        referrerId: auth.currentUser.uid,
        prospectName: leadForm.prospectName,
        prospectEmail: leadForm.prospectEmail,
        prospectPhone: leadForm.prospectPhone,
        notes: leadForm.notes,
      });


      Alert.alert('Success', 'Referral submitted successfully!', [
        { text: 'OK', onPress: () => router.back() },
      ]);

      setLeadForm({
        prospectName: '',
        prospectEmail: '',
        prospectPhone: '',
        notes: '',
      });
      setShowLeadForm(false);
    } catch (error: any) {
      console.error('Error submitting lead:', error);
      Alert.alert('Error', error?.message || 'Failed to submit referral.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Loading...</ThemedText>
        </View>
      </SafeAreaView>
    );
  }

  if (!posting) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ThemedText>Posting not found</ThemedText>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <ThemedText style={styles.backButtonText}>Go Back</ThemedText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const formatBonus = (amount: string, type: string) => {
    const prefix = '$' + amount;
    if (type === 'per_lead') return prefix + ' per lead';
    if (type === 'per_deal') return prefix + ' per deal';
    if (type === 'both') return prefix + ' per lead/deal';
    return prefix;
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

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <ThemedText style={styles.backButtonText}>← Back</ThemedText>
        </TouchableOpacity>

        {/* Header */}
        <ThemedText style={styles.title}>{posting.title}</ThemedText>

        <View style={styles.creatorSection}>
          <ThemedText style={styles.creatorName}>{posting.creatorName}</ThemedText>
          <ThemedText style={styles.companyName}>{posting.creatorCompany}</ThemedText>
        </View>

        {/* Key Details */}
        <View style={styles.detailsGrid}>
          <View style={styles.detailCard}>
            <ThemedText style={styles.detailLabel}>Industry</ThemedText>
            <ThemedText style={styles.detailValue}>{posting.industry}</ThemedText>
          </View>
          <View style={styles.detailCard}>
            <ThemedText style={styles.detailLabel}>Bonus</ThemedText>
            <ThemedText style={styles.bonusDetailValue}>{formatBonus(posting.bonusAmount, posting.bonusType)}</ThemedText>
          </View>
          <View style={styles.detailCard}>
            <ThemedText style={styles.detailLabel}>Location</ThemedText>
            <ThemedText style={styles.detailValue}>{locationLabel(posting.serviceLocation)}</ThemedText>
          </View>
          <View style={styles.detailCard}>
            <ThemedText style={styles.detailLabel}>Sales Cycle</ThemedText>
            <ThemedText style={styles.detailValue}>{posting.salesCycleEstimate}</ThemedText>
          </View>
        </View>

        {/* Full Description */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>About This Service</ThemedText>
          <ThemedText style={styles.description}>{posting.description}</ThemedText>
        </View>

        {/* Ideal Prospect */}
        {posting.idealProspect && (
          <View style={styles.section}>
            <ThemedText style={styles.sectionTitle}>Ideal Prospect</ThemedText>
            <ThemedText style={styles.description}>{posting.idealProspect}</ThemedText>
          </View>
        )}

        {/* Provider Ratings (Placeholder) */}
        <View style={styles.section}>
          <ThemedText style={styles.sectionTitle}>Provider Rating</ThemedText>
          <View style={styles.ratingRow}>
            <ThemedText style={styles.ratingLabel}>Payout Ratio:</ThemedText>
            <ThemedText style={styles.ratingValue}>95%</ThemedText>
          </View>
          <View style={styles.ratingRow}>
            <ThemedText style={styles.ratingLabel}>Average Response:</ThemedText>
            <ThemedText style={styles.ratingValue}>Within 24 hours</ThemedText>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtonsContainer}>
          <Pressable
            style={[styles.actionButton, styles.primaryButton]}
            onPress={() => setShowLeadForm(!showLeadForm)}
          >
            <ThemedText style={styles.actionButtonText}>
              {showLeadForm ? 'Cancel' : 'Submit Referral'}
            </ThemedText>
          </Pressable>
        </View>

        {/* Lead Submission Form */}
        {showLeadForm && (
          <View style={styles.formSection}>
            <ThemedText style={styles.formTitle}>Submit a Referral</ThemedText>

            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel}>Prospect Name *</ThemedText>
              <TextInput
                style={styles.formInput}
                value={leadForm.prospectName}
                onChangeText={(text) => setLeadForm({ ...leadForm, prospectName: text })}
                placeholder="Full name"
                editable={!submitting}
              />
            </View>

            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel}>Prospect Email *</ThemedText>
              <TextInput
                style={styles.formInput}
                value={leadForm.prospectEmail}
                onChangeText={(text) => setLeadForm({ ...leadForm, prospectEmail: text })}
                placeholder="email@example.com"
                keyboardType="email-address"
                editable={!submitting}
              />
            </View>

            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel}>Prospect Phone *</ThemedText>
              <TextInput
                style={styles.formInput}
                value={leadForm.prospectPhone}
                onChangeText={(text) => setLeadForm({ ...leadForm, prospectPhone: text })}
                placeholder="+1 (555) 123-4567"
                keyboardType="phone-pad"
                editable={!submitting}
              />
            </View>

            <View style={styles.formGroup}>
              <ThemedText style={styles.formLabel}>Notes</ThemedText>
              <TextInput
                style={[styles.formInput, styles.textArea]}
                value={leadForm.notes}
                onChangeText={(text) => setLeadForm({ ...leadForm, notes: text })}
                placeholder="Additional information..."
                multiline
                numberOfLines={4}
                editable={!submitting}
              />
            </View>

            <Pressable
              style={[styles.submitButton, submitting && styles.submitButtonDisabled]}
              onPress={handleSubmitLead}
              disabled={submitting}
            >
              <ThemedText style={styles.submitButtonText}>
                {submitting ? 'Submitting...' : 'Submit Referral'}
              </ThemedText>
            </Pressable>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  backButton: {
    marginBottom: 20,
  },
  backButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2563eb',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 12,
  },
  creatorSection: {
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  creatorName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
  },
  companyName: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 4,
  },
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 24,
  },
  detailCard: {
    flex: 1,
    minWidth: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
  },
  bonusDetailValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#059669',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  ratingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  ratingLabel: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  ratingValue: {
    fontSize: 14,
    color: '#0f172a',
    fontWeight: '600',
  },
  actionButtonsContainer: {
    gap: 12,
    marginVertical: 20,
  },
  actionButton: {
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  actionButtonText: {
    fontWeight: '700',
    fontSize: 16,
    color: '#ffffff',
  },
  formSection: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 6,
  },
  formInput: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
