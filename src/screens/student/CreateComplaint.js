import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { COLORS } from '../../theme/colors';
import { TYPOGRAPHY } from '../../theme/typography';
import Header from '../../components/Header';
import InputField from '../../components/InputField';
import CustomButton from '../../components/CustomButton';
import { useAuth } from '../../context/AuthContext';
import { useComplaints } from '../../context/ComplaintContext';
import { CATEGORIES, PRIORITIES } from '../../utils/dummyData';
import { Sparkles } from 'lucide-react-native';

const CreateComplaint = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const { user } = useAuth();
  const { addComplaint } = useComplaints();



  // Mock AI Analysis Logic
  const analyzeComplaint = () => {
    if (description.length < 10) return;

    setIsAnalyzing(true);
    
    // Simulate API delay
    setTimeout(() => {
      const desc = description.toLowerCase();
      
      // Basic mock classification logic
      let detectedCat = 'Administration';
      if (desc.includes('wifi') || desc.includes('internet') || desc.includes('computer') || desc.includes('software')) {
        detectedCat = 'IT Support';
      } else if (desc.includes('hostel') || desc.includes('room') || desc.includes('mess') || desc.includes('warden')) {
        detectedCat = 'Hostel';
      } else if (desc.includes('exam') || desc.includes('grade') || desc.includes('course') || desc.includes('lecture')) {
        detectedCat = 'Academic';
      } else if (desc.includes('fee') || desc.includes('scholarship') || desc.includes('payment')) {
        detectedCat = 'Finance';
      }

      let detectedPriority = 'Medium';
      if (desc.includes('urgent') || desc.includes('emergency') || desc.includes('immediately') || desc.includes('broken')) {
        detectedPriority = 'High';
      }
      if (desc.includes('critical') || desc.includes('danger') || desc.includes('hazard')) {
        detectedPriority = 'Critical';
      }

      setCategory(detectedCat);
      setPriority(detectedPriority);
      setIsAnalyzing(false);
    }, 1500);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (description.length > 20 && !category) {
        analyzeComplaint();
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [description]);

  const handleSubmit = () => {
    if (!title || !description || !category || !priority) {
      Alert.alert('Missing Fields', 'Please ensure all fields are filled, including AI classification.');
      return;
    }

    addComplaint({
      studentId: user.id,
      studentName: user.name,
      title,
      description,
      category,
      priority,
    });

    Alert.alert('Success', 'Your complaint has been submitted successfully.');
    navigation.goBack();
  };

  if (!user) return null;

  return (
    <View style={styles.container}>
      <Header title="New Complaint" showBack />
      
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <InputField
          label="Complaint Title"
          placeholder="Brief summary of the issue"
          value={title}
          onChangeText={setTitle}
        />

        <InputField
          label="Detailed Description"
          placeholder="Explain the issue in detail..."
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={6}
        />

        <View style={styles.aiSection}>
          <View style={styles.aiHeader}>
            <Sparkles size={18} color={COLORS.accent} />
            <Text style={styles.aiTitle}>AI Analysis</Text>
            {isAnalyzing && <ActivityIndicator size="small" color={COLORS.accent} style={{ marginLeft: 8 }} />}
          </View>
          
          <View style={styles.aiResults}>
            <View style={styles.aiField}>
              <Text style={styles.aiLabel}>Detected Category</Text>
              <View style={styles.aiValueContainer}>
                <Text style={category ? styles.aiValue : styles.aiPlaceholder}>
                  {category || (isAnalyzing ? 'Analyzing...' : 'Waiting for description')}
                </Text>
              </View>
            </View>

            <View style={styles.aiField}>
              <Text style={styles.aiLabel}>Suggested Priority</Text>
              <View style={styles.aiValueContainer}>
                <Text style={priority ? styles.aiValue : styles.aiPlaceholder}>
                  {priority || (isAnalyzing ? 'Analyzing...' : 'Waiting for description')}
                </Text>
              </View>
            </View>
          </View>
          <Text style={styles.aiNote}>* AI automatically detects category and priority based on your description.</Text>
        </View>

        <CustomButton
          title="Submit Complaint"
          onPress={handleSubmit}
          style={styles.submitBtn}
          disabled={isAnalyzing}
        />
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
  },
  aiSection: {
    backgroundColor: COLORS.accent + '10',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.accent + '30',
  },
  aiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  aiTitle: {
    ...TYPOGRAPHY.h3,
    fontSize: 16,
    color: COLORS.accent,
    marginLeft: 8,
  },
  aiResults: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  aiField: {
    width: '48%',
  },
  aiLabel: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textSecondary,
    marginBottom: 4,
    fontWeight: '600',
  },
  aiValueContainer: {
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
  },
  aiValue: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.text,
    fontWeight: '700',
  },
  aiPlaceholder: {
    ...TYPOGRAPHY.bodySmall,
    color: COLORS.textMuted,
    fontStyle: 'italic',
  },
  aiNote: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 10,
    color: COLORS.textSecondary,
    marginTop: 12,
    fontStyle: 'italic',
  },
  submitBtn: {
    marginTop: 12,
    marginBottom: 40,
  },
});

export default CreateComplaint;
