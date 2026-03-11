import React from 'react';
import { View, ScrollView, StyleSheet, TouchableOpacity, Text } from 'react-native';
import Header from '../components/Header/Header';
import Carousel from '../components/Carousel/Carousel';
import EventsSection from '../components/EventsSection/EventsSection';
import RealStories from '../components/RealStories/RealStories';
import Partners from '../components/Partners/Partners';
import Footer from '../components/Footer/Footer';

const HomeScreen = () => {
  return (
    <View style={styles.container}>
      <Header />
      <ScrollView style={styles.scrollView}>
        <Carousel />
        <EventsSection />
        <RealStories />
        <Partners />
        <Footer />
      </ScrollView>
      {/* Floating Button */}
      <TouchableOpacity style={styles.floatingButton}>
        <Text style={styles.floatingIcon}>💬</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#232323',
  },
  scrollView: {
    flex: 1,
  },
  floatingButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    backgroundColor: '#df3331',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  floatingIcon: {
    fontSize: 24,
    color: 'white',
  },
});

export default HomeScreen;