import React, { useEffect, useMemo } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Text,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchEvents,
  fetchUserCreatedEvents,
  setSelectedCategory,
} from '../store/slices/eventsSlice';
import Header from '../components/Header/Header';
import Carousel from '../components/Carousel/Carousel';
import EventsSection from '../components/EventsSection/EventsSection';
import LiveEventSection from '../LiveEventSection/LiveEventSection';
import RealStories from '../components/RealStories/RealStories';
import Partners from '../components/Partners/Partners';
import Footer from '../components/Footer/Footer';

const HomeScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const {
    events,
    userCreatedEvents,
    selectedCategory,
    loading,
    userCreatedLoading,
    error,
    userCreatedError,
  } = useAppSelector(state => state.events);

  // Filter events to only those that are also in userCreatedEvents (show events which are in userC)
  const eventsAlsoInUserCreated = useMemo(() => {
    if (!events?.length) return [];
    if (!userCreatedEvents?.length) return [];
    return events.filter(ev =>
      userCreatedEvents.some(uc => {
        const evMongoId = ev._id;
        const evEventId = ev.event?.[0]?.id;
        const evId = ev.id;
        return evMongoId === uc._id || evEventId === uc.id || evId === uc.id;
      }),
    );
  }, [events, userCreatedEvents]);

  useEffect(() => {
    // Fetch events when HomeScreen mounts
    dispatch(fetchEvents(selectedCategory));
    // Fetch user-created events
    dispatch(fetchUserCreatedEvents());
  }, []);

  const handleChatPress = () => {
    navigation.navigate('AIChat');
  };

  const handleCategoryChange = categoryId => {
    dispatch(fetchEvents(categoryId));
  };

  return (
    <View style={styles.container}>
      <Header />
      <ScrollView style={styles.scrollView}>
        <Carousel />
        <LiveEventSection
          data={events?.filter(item => item.isFeatured === false)}
        />
        <LiveEventSection
          data={events?.filter(item => item.isFeatured === true)}
          title="Upcoming Events"
        />
        <LiveEventSection
          data={eventsAlsoInUserCreated}
          title="User Created Events"
        />
        {/* <EventsSection userCreated={true} onCategoryChange={handleCategoryChange} data={eventsAlsoInUserCreated} title='User Created Events'/> */}
        <RealStories />
        {/* <Partners /> */}
      </ScrollView>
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
