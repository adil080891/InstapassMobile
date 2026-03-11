import React from 'react';
import { View, ScrollView, StyleSheet, Text } from 'react-native';
import { fontFamily } from '../constants/fonts';

const TermsScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Terms & Conditions</Text>
        <Text style={styles.sectionTitle}>1. Acceptance of Terms</Text>
        <Text style={styles.description}>
          By accessing and using InstaPass, you accept and agree to be bound by the terms and
          provision of this agreement.
        </Text>
        <Text style={styles.sectionTitle}>2. Use License</Text>
        <Text style={styles.description}>
          Permission is granted to temporarily use InstaPass for personal, non-commercial
          transitory viewing only.
        </Text>
        <Text style={styles.sectionTitle}>3. Ticket Purchase</Text>
        <Text style={styles.description}>
          All ticket purchases are final. Refunds are subject to the event organizer's policy.
        </Text>
        <Text style={styles.sectionTitle}>4. User Account</Text>
        <Text style={styles.description}>
          You are responsible for maintaining the confidentiality of your account and password.
        </Text>
        <Text style={styles.sectionTitle}>5. Limitation of Liability</Text>
        <Text style={styles.description}>
          InstaPass shall not be liable for any indirect, incidental, special, consequential, or
          punitive damages.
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

export default TermsScreen;
