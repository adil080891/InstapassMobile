import React from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { fontFamily } from '../constants/fonts';

const PrivacyPolicyScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.lastUpdated}>Last Updated: {new Date().toLocaleDateString()}</Text>
        <Text style={styles.sectionTitle}>1. Information We Collect</Text>
        <Text style={styles.description}>
          We collect information you provide directly to us, such as when you create an account,
          make a purchase, or contact us for support.
        </Text>
        <Text style={styles.sectionTitle}>2. How We Use Your Information</Text>
        <Text style={styles.description}>
          We use the information we collect to provide, maintain, and improve our services, process
          transactions, and communicate with you.
        </Text>
        <Text style={styles.sectionTitle}>3. Information Sharing</Text>
        <Text style={styles.description}>
          We do not sell your personal information. We may share your information with service
          providers who assist us in operating our platform.
        </Text>
        <Text style={styles.sectionTitle}>4. Data Security</Text>
        <Text style={styles.description}>
          We implement appropriate security measures to protect your personal information against
          unauthorized access, alteration, disclosure, or destruction.
        </Text>
        <Text style={styles.sectionTitle}>5. Your Rights</Text>
        <Text style={styles.description}>
          You have the right to access, update, or delete your personal information at any time.
        </Text>
        <Text style={styles.sectionTitle}>6. Contact Us</Text>
        <Text style={styles.description}>
          If you have questions about this Privacy Policy, please contact us through our support
          channels.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#232323',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  lastUpdated: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 20,
    fontFamily: fontFamily.unboundedRegular,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 20,
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  description: {
    fontSize: 16,
    color: '#8E8E93',
    lineHeight: 24,
    marginBottom: 15,
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default PrivacyPolicyScreen;
