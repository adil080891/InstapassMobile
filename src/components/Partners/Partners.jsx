import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Animated,
  Dimensions,
} from 'react-native';
import { fontFamily } from '../../constants/fonts';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const IMAGE_HEIGHT = 140;
const IMAGE_WIDTH = Math.min(280, SCREEN_WIDTH * 0.7);
const GAP = 60;
const SEGMENT_WIDTH = IMAGE_WIDTH + GAP;
const SCROLL_DURATION = 12000;

const Partners = () => {
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const runScroll = () => {
      translateX.setValue(0);
      Animated.timing(translateX, {
        toValue: -SEGMENT_WIDTH,
        duration: SCROLL_DURATION,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) runScroll();
      });
    };
    runScroll();
  }, []);

  return (
    <View style={styles.section}>
      <View style={styles.container}>
        {/* Text block - matches web left side */}
        <View style={styles.textBlock}>
          <Text style={styles.heading}>Our Partners</Text>
          <Text style={styles.subtitle}>
            Trusted by the big players in every industry
          </Text>
        </View>

        {/* Scrolling logos - infinite marquee */}
        <View style={styles.scrollWrapper}>
          <Animated.View
            style={[
              styles.scrollTrack,
              {
                transform: [{ translateX }],
              },
            ]}
          >
            <Image
              source={require('../../../assets/partners.png')}
              style={styles.partnerImage}
              resizeMode="contain"
            />
            <Image
              source={require('../../../assets/partners.png')}
              style={styles.partnerImage}
              resizeMode="contain"
            />
          </Animated.View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    width: '100%',
    paddingVertical: 32,
    paddingHorizontal: 16,
    backgroundColor: '#232323',
  },
  container: {
    width: '100%',
    alignItems: 'flex-start',
    gap: 24,
  },
  textBlock: {
    flexDirection: 'column',
    gap: 12,
  },
  heading: {
    fontFamily: fontFamily.unboundedBold,
    fontSize: 34,
    color: '#FFFFFF',
    lineHeight: 42,
  },
  subtitle: {
    fontFamily: fontFamily.unboundedRegular,
    fontSize: 17,
    color: 'rgba(255,255,255,0.9)',
    lineHeight: 24,
  },
  scrollWrapper: {
    width: '100%',
    height: IMAGE_HEIGHT + 20,
    overflow: 'hidden',
    justifyContent: 'center',
  },
  scrollTrack: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: GAP,
  },
  partnerImage: {
    // backgroundColor:"red"
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT,
  },
});

export default Partners;
