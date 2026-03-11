import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  ScrollView,
  Image,
  Text,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import API_BASE_URL, { API_BASE_URLForMedia } from '../../config/api';
import { isConsole } from '../../constants/strings';
import { fontFamily } from '../../constants/fonts';

const { width } = Dimensions.get('window');
const AUTO_SCROLL_INTERVAL = 2000; // 4 seconds between scrolls
const INITIAL_DELAY = 2000; // 2 seconds delay before starting auto-scroll
const RESUME_DELAY = 2000; // 3 seconds delay after user interaction before resuming

const Carousel = () => {
  const navigation = useNavigation();
  const [activeIndex, setActiveIndex] = useState(0);
  const [carouselData, setCarouselData] = useState([]);
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollViewRef = useRef(null);
  const autoScrollTimerRef = useRef(null);
  const initialDelayTimerRef = useRef(null);
  const isScrollingRef = useRef(false);
  const fetchCarousel = async () => {
    try {
      const token = await AsyncStorage.getItem('token');
      console.log('Token:====>', token);
      const response = await axios.get(
        `${API_BASE_URL}/carousal/get/carousal`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      isConsole(response.data, 'Response:====>');
      if (response.data.events) {
        // Store full carousel data for navigation
        setCarouselData(response.data.events);

        setImages(
          response.data.events.map(item => {
            const eventData = item?.event?.[0];
            const eventName = eventData?.name || '';
            const venueLocation = eventData?.venue?.location || '';

            // Format time from occurs_at_local
            const formatTime = dateString => {
              if (!dateString) return '';
              const date = new Date(dateString);
              return date.toLocaleString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true,
                month: 'short',
                day: 'numeric',
              });
            };

            const eventTime = formatTime(eventData?.occurs_at_local);

            return {
              uri: `${API_BASE_URLForMedia}/uploads/${item.image}`,
              name: eventName,
              time: eventTime,
              address: venueLocation,
            };
          }),
        );
      }
    } catch (error) {
      console.log('Error fetching carousel:', error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchCarousel();
  }, []);

  const handleScroll = event => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    const roundIndex = Math.round(index);
    setActiveIndex(roundIndex);
  };

  const startAutoScroll = (delay = 0) => {
    if (images.length <= 1) return; // Don't auto-scroll if only one image

    // Clear any existing timers first
    stopAutoScroll();

    const startScrolling = () => {
      autoScrollTimerRef.current = setInterval(() => {
        if (!isScrollingRef.current && scrollViewRef.current) {
          setActiveIndex(prevIndex => {
            const nextIndex = (prevIndex + 1) % images.length;
            scrollViewRef.current?.scrollTo({
              x: nextIndex * width,
              animated: true,
            });
            return nextIndex;
          });
        }
      }, AUTO_SCROLL_INTERVAL);
    };

    if (delay > 0) {
      // Set initial delay if provided
      initialDelayTimerRef.current = setTimeout(() => {
        startScrolling();
      }, delay);
    } else {
      // Start immediately
      startScrolling();
    }
  };

  const stopAutoScroll = () => {
    if (autoScrollTimerRef.current) {
      clearInterval(autoScrollTimerRef.current);
      autoScrollTimerRef.current = null;
    }
    if (initialDelayTimerRef.current) {
      clearTimeout(initialDelayTimerRef.current);
      initialDelayTimerRef.current = null;
    }
  };

  const handleScrollBeginDrag = () => {
    isScrollingRef.current = true;
    stopAutoScroll();
  };

  const handleScrollEndDrag = () => {
    isScrollingRef.current = false;
    // Resume auto-scroll after a delay
    startAutoScroll(RESUME_DELAY);
  };

  useEffect(() => {
    if (images.length > 0 && !loading) {
      // Start auto-scroll with initial delay
      startAutoScroll(INITIAL_DELAY);
    }

    return () => {
      stopAutoScroll();
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#df3331" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        onScrollBeginDrag={handleScrollBeginDrag}
        onScrollEndDrag={handleScrollEndDrag}
        onMomentumScrollEnd={handleScrollEndDrag}
      >
        {images.map((item, index) => (
          <View key={index} style={styles.slide}>
            <Image source={{ uri: item.uri }} style={styles.image} />
            {/* Black transparent overlay at bottom */}
            <View style={styles.bottomOverlay}>
              <View style={styles.overlayContent}>
                <Text style={styles.eventName} numberOfLines={2}>
                  {item.name}
                </Text>
                {/* {item.time ? (
                ) : null} */}
                <View style={styles.addressRow}>
                  {item.address ? (
                    <View>
                      <Text style={styles.eventTime}>{item.time}</Text>
                      <Text style={styles.eventAddress}>{item.address}</Text>
                    </View>
                  ) : null}
                  {/* Get Ticket Button - Right corner above address */}
                  <TouchableOpacity
                    style={styles.getTicketButton}
                    onPress={() => {
                      const carouselItem = carouselData[index];
                      if (
                        carouselItem &&
                        carouselItem.event &&
                        carouselItem.event[0]
                      ) {
                        const eventId = carouselItem.event[0].id;
                        const eventData = carouselItem.event[0];
                        const imageUrl = `${API_BASE_URLForMedia}/uploads/${carouselItem.image}`;
                        navigation.navigate('CarouselDetail', {
                          id: eventId,
                          eventData: eventData,
                          image: imageUrl,
                          carouselItem: carouselItem,
                        });
                      }
                    }}
                  >
                    <Text style={styles.getTicketText}>Get Ticket</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
      <View style={styles.pagination}>
        {images.map((_, index) => (
          <View
            key={index}
            style={[
              styles.dot,
              activeIndex === index ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // paddingTop:70,
    height: 300,
    zIndex: 11111,
  },
  slide: {
    width,
    // height: 200,
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  bottomOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    paddingTop: 15,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  overlayContent: {
    flexDirection: 'column',
  },
  eventName: {
    fontSize: 18,
    color: 'white',
    // fontWeight: 'bold',
    fontFamily: fontFamily.piepieRegular,
    marginBottom: 6,
    lineHeight: 24,
  },
  eventTime: {
    fontFamily: fontFamily.unboundedMedium,
    fontSize: 14,
    color: 'white',
    marginBottom: 4,
    opacity: 0.9,
  },
  eventAddress: {
    fontFamily: fontFamily.unboundedMedium,
    fontSize: 12,
    color: 'white',
    opacity: 0.8,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: '#df3331',
  },
  inactiveDot: {
    backgroundColor: '#ccc',
  },
  addressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  getTicketButton: {
    backgroundColor: '#df3331',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  getTicketText: {
    color: '#FFFFFF',
    fontSize: 14,
    // fontWeight: 'bold',
    fontFamily: fontFamily.piepieRegular,
  },
});

export default Carousel;
