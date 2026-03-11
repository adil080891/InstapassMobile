import React from 'react';
import { View, ScrollView, StyleSheet, Text, Image } from 'react-native';
import { fontFamily } from '../constants/fonts';

const AboutScreen = () => {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Image
          source={require('../../assets/InstaPass.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.title}>About InstaPass</Text>
        <Text style={styles.description}>
          InstaPass is your premier destination for discovering and purchasing tickets to the best
          events, concerts, sports games, and entertainment experiences. We connect you with
          unforgettable moments and make event ticketing simple and secure.
        </Text>
        <Text style={styles.sectionTitle}>Our Mission</Text>
        <Text style={styles.description}>
          To provide seamless access to the world's best events, ensuring every customer has an
          exceptional experience from discovery to attendance.
        </Text>
        <Text style={styles.sectionTitle}>Contact Us</Text>
        <Text style={styles.description}>
          For support, inquiries, or feedback, please reach out to us through our contact channels.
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
  logo: {
    width: '100%',
    height: 150,
    marginBottom: 30,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
    fontFamily: fontFamily.unboundedRegular,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 30,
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

export default AboutScreen;
