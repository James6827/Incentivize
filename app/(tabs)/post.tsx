import { Picker } from '@react-native-picker/picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { auth } from '../../lib/firebase';
import { BonusType, createPosting, loadProfile, ProfileData, ServiceLocation } from '../../lib/storage';

export default function PostScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<ProfileData | undefined>(undefined);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    idealProspect: '',
    industry: '',

    // Bonus
    bonusAmount: '',
    bonusType: 'per_deal' as BonusType,
    leadBonusAmount: '',
    dealBonusAmount: '',

    // Location
    serviceLocation: 'nationwide' as ServiceLocation,
    serviceCity: '',

    salesCycleEstimate: '',
  });

  useEffect(() => {
    const load = async () => {
      try {
        const storedProfile = await loadProfile();
        if (storedProfile) {
          setProfile(storedProfile);
        }
      } catch (error: any) {
        console.error('Error loading profile in Post screen:', error);
      }
    };

    load();
  }, []);

  const handleSubmit = async () => {
    const hasBaseBonus = formData.bonusType === 'both' ? false : formData.bonusAmount.trim().length > 0;
    const hasBothBonuses = formData.bonusType === 'both'
      ? formData.leadBonusAmount.trim().length > 0 && formData.dealBonusAmount.trim().length > 0
      : true;

    const hasCity = formData.serviceLocation === 'city' ? formData.serviceCity.trim().length > 0 : true;

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.industry.trim() ||
      !formData.salesCycleEstimate.trim() ||
      !hasCity ||
      (formData.bonusType !== 'both' && !hasBaseBonus) ||
      !hasBothBonuses
    ) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    if (!auth.currentUser) {
      Alert.alert('Login required', 'Please log in to create a posting.');
      return;
    }

    if (!profile?.fullName || !profile?.company) {
      Alert.alert('Profile incomplete', 'Please complete your profile before creating a posting.');
      return;
    }

    setLoading(true);
    try {
      await createPosting({
        title: formData.title,
        description: formData.description,
        idealProspect: formData.idealProspect,
        industry: formData.industry,

        // Bonus
        bonusAmount: formData.bonusAmount,
        bonusType: formData.bonusType,
        leadBonusAmount: formData.leadBonusAmount,
        dealBonusAmount: formData.dealBonusAmount,

        // Location
        serviceLocation: formData.serviceLocation,
        serviceCity: formData.serviceCity,

        salesCycleEstimate: formData.salesCycleEstimate,
        creatorId: auth.currentUser!.uid,
        creatorName: profile.fullName,
        creatorCompany: profile.company,
        status: 'active',
      });

      Alert.alert('Success', 'Posting created successfully!', [
        { text: 'OK', onPress: () => router.push('/(tabs)/explore') },
      ]);

      setFormData({
        title: '',
        description: '',
        idealProspect: '',
        industry: '',

        bonusAmount: '',
        bonusType: 'per_deal',
        leadBonusAmount: '',
        dealBonusAmount: '',

        serviceLocation: 'nationwide',
        serviceCity: '',

        salesCycleEstimate: '',
      });
    } catch (error: any) {
      console.error('Error creating posting:', error);
      Alert.alert('Error', error?.message || 'Failed to create posting. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const updateFormData = (field: string, value: string | BonusType | ServiceLocation) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <ThemedText style={styles.title}>Create Service Posting</ThemedText>
        <ThemedText style={styles.subtitle}>Fill in the details of your service offering</ThemedText>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Posting Title *</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.title}
            onChangeText={(value) => updateFormData('title', value)}
            placeholder="e.g., B2B SaaS Lead Generation"
            maxLength={100}
            editable={!loading}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Description *</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.description}
            onChangeText={(value) => updateFormData('description', value)}
            placeholder="Describe your service and what you're looking for"
            multiline
            numberOfLines={4}
            editable={!loading}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Ideal Prospect Section</ThemedText>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={formData.idealProspect}
            onChangeText={(value) => updateFormData('idealProspect', value)}
            placeholder="Describe your ideal prospect/customer"
            multiline
            numberOfLines={3}
            editable={!loading}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Industry *</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.industry}
            onChangeText={(value) => updateFormData('industry', value)}
            placeholder="e.g., Technology, Healthcare, Finance"
            editable={!loading}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Bonus Amount *</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.bonusAmount}
            onChangeText={(value) => updateFormData('bonusAmount', value)}
            placeholder={formData.bonusType === 'per_lead' ? 'e.g., 20' : 'e.g., 100'}
            keyboardType="number-pad"
            editable={!loading}
          />
        </View>

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Bonus Type *</ThemedText>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.bonusType}
              onValueChange={(value) => updateFormData('bonusType', value as BonusType)}
              enabled={!loading}
            >
              <Picker.Item label="Per Lead" value="per_lead" />
              <Picker.Item label="Per Deal" value="per_deal" />
              <Picker.Item label="Both" value="both" />
            </Picker>
          </View>
        </View>

        {formData.bonusType === 'both' && (
          <>
            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Lead Bonus Amount *</ThemedText>
              <TextInput
                style={styles.input}
                value={formData.leadBonusAmount}
                onChangeText={(value) => updateFormData('leadBonusAmount', value)}
                placeholder="e.g., 20"
                keyboardType="number-pad"
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText style={styles.label}>Deal Bonus Amount *</ThemedText>
              <TextInput
                style={styles.input}
                value={formData.dealBonusAmount}
                onChangeText={(value) => updateFormData('dealBonusAmount', value)}
                placeholder="e.g., 100"
                keyboardType="number-pad"
                editable={!loading}
              />
            </View>
          </>
        )}

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Service Location *</ThemedText>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={formData.serviceLocation}
              onValueChange={(value) => updateFormData('serviceLocation', value as ServiceLocation)}
              enabled={!loading}
            >
              <Picker.Item label="Nationwide" value="nationwide" />
              <Picker.Item label="Province-wide" value="province" />
              <Picker.Item label="City-specific" value="city" />
              <Picker.Item label="Multi-city" value="multi_city" />
            </Picker>
          </View>
        </View>

        {formData.serviceLocation === 'city' && (
          <View style={styles.inputGroup}>
            <ThemedText style={styles.label}>City *</ThemedText>
            <TextInput
              style={styles.input}
              value={formData.serviceCity}
              onChangeText={(value) => updateFormData('serviceCity', value)}
              placeholder="Type city name"
              editable={!loading}
            />
          </View>
        )}

        <View style={styles.inputGroup}>
          <ThemedText style={styles.label}>Typical Sales Cycle Estimate *</ThemedText>
          <TextInput
            style={styles.input}
            value={formData.salesCycleEstimate}
            onChangeText={(value) => updateFormData('salesCycleEstimate', value)}
            placeholder="e.g., 30 days, 60 days"
            editable={!loading}
          />
        </View>

        <Pressable
          style={[styles.submitButton, loading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <ThemedText style={styles.submitButtonText}>
            {loading ? 'Creating...' : 'Create Posting'}
          </ThemedText>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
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
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 24,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0f172a',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#ffffff',
    color: '#0f172a',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  },
  submitButton: {
    backgroundColor: '#2563eb',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 24,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 16,
  },
});