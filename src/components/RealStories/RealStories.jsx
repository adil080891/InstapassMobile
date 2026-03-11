import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { fontFamily } from '../../constants/fonts';

const RealStories = () => {
  const testimonials = [
    {
      quote:
        'They consistently delivered on time and ensured our feedback was incorporated at every step. Highly recommended for anyone looking to take their brand to the next level!',
      name: 'Johnfitzgerald',
      title: 'Designer Manger',
      company: 'HBO',
      avatar: require('../../../assets/review1.png'),
      bgColor: '#353535',
      heading: 'Smooth, fast, and incredibly easy to use',
    },
    {
      quote:
        'Their attention to detail and creative approach transformed our project. A true partner in design and strategy!',
      name: 'Davidbrown',
      title: 'UI Designer',
      company: 'Amazon',
      avatar: require('../../../assets/review2.png'),
      bgColor: '#DF3331',
    },
    {
      quote:
        'They navigated challenges with ease and delivered a product that exceeded our expectations. A pleasure to work with!',
      name: 'Michaelwang',
      title: 'Creative Director',
      company: 'Microsoft',
      avatar: require('../../../assets/review2.png'),
      bgColor: '#353535',
      heading: 'Innovative design solutions that elevate',
    },
    {
      quote:
        'They navigated challenges with ease and delivered a product that exceeded our expectations. A pleasure to work with!',
      name: 'Jameskim',
      title: 'Brand Strategist',
      company: 'Spotify',
      avatar: require('../../../assets/review2.png'),
      bgColor: '#353535',
    },
  ];

  // Web grid order when stacked: left card (0), then top-right (2), then bottom (3, 1)
  const displayOrder = [testimonials[0], testimonials[2], testimonials[3], testimonials[1]];

  return (
    <View style={styles.section}>
      {/* Header row: heading + button | rating block */}
      <View style={styles.headerRow}>
        <View style={styles.headerLeft}>
          <Text style={styles.heading}>Real Stories, Real experiences</Text>
          <TouchableOpacity
            style={styles.button}
            activeOpacity={0.8}
            onPress={() => {}}
          >
            <Text style={styles.buttonText}>View all reviews</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.peopleText}>Over 1500 people love this platform</Text>
          <View style={styles.ratingRow}>
            <View style={styles.stars}>
              {[...Array(5)].map((_, i) => (
                <Text key={i} style={styles.star}>
                  ★
                </Text>
              ))}
            </View>
            <Text style={styles.ratingNumber}>4.9</Text>
          </View>
          <Text style={styles.reviewsText}>Based on 1.5k reviews</Text>
        </View>
      </View>

      {/* Testimonials - same order as web (stacked) */}
      <View style={styles.testimonialsSection}>
        {displayOrder.map((item, index) => (
          <View
            key={index}
            style={[styles.card, { backgroundColor: item.bgColor }]}
          >
            {item.heading ? (
              <Text style={styles.cardHeading}>{item.heading}</Text>
            ) : null}
            <Text style={styles.quoteMark}>"</Text>
            <Text style={styles.quote}>{item.quote}</Text>
            <View style={styles.author}>
              <Image source={item.avatar} style={styles.avatar} />
              <View style={styles.authorInfo}>
                <Text style={styles.authorName}>{item.name}</Text>
                <Text style={styles.authorTitle}>
                  {item.title}, {item.company}
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    width: '100%',
    paddingVertical: 20,
    paddingHorizontal: 16,
    backgroundColor: '#232323',
  },
  headerRow: {
    flexDirection: 'column',
    gap: 20,
  },
  headerLeft: {
    flexDirection: 'column',
    gap: 20,
  },
  heading: {
    fontFamily: fontFamily.unboundedBold,
    fontSize: 28,
    color: '#FFFFFF',
    lineHeight: 34,
  },
  button: {
    backgroundColor: '#DF3331',
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignSelf: 'flex-start',
  },
  buttonText: {
    fontFamily: fontFamily.unboundedRegular,
    fontSize: 16,
    color: '#FFFFFF',
  },
  headerRight: {
    flexDirection: 'column',
    gap: 5,
  },
  peopleText: {
    fontFamily: fontFamily.unboundedRegular,
    fontSize: 14,
    color: '#FFFFFF',
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stars: {
    flexDirection: 'row',
    gap: 4,
  },
  star: {
    color: '#FFFFFF',
    fontSize: 14,
  },
  ratingNumber: {
    fontFamily: fontFamily.unboundedRegular,
    fontSize: 14,
    color: '#FFFFFF',
  },
  reviewsText: {
    fontFamily: fontFamily.unboundedRegular,
    fontSize: 14,
    color: '#FFFFFF',
  },
  testimonialsSection: {
    marginTop: 24,
    paddingTop: 24,
    gap: 16,
  },
  card: {
    borderRadius: 16,
    padding: 24,
    minHeight: 200,
  },
  cardHeading: {
    fontFamily: fontFamily.unboundedBold,
    fontSize: 22,
    color: '#FFFFFF',
    lineHeight: 28,
    marginBottom: 8,
  },
  quoteMark: {
    fontFamily: fontFamily.unboundedBold,
    fontSize: 48,
    color: '#FFFFFF',
    lineHeight: 48,
    marginBottom: -4,
  },
  quote: {
    fontFamily: fontFamily.unboundedRegular,
    fontSize: 12,
    color: '#FFFFFF',
    lineHeight: 20,
    marginTop: 8,
    flex: 1,
  },
  author: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginTop: 16,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  authorInfo: {
    flexDirection: 'column',
    gap: 4,
  },
  authorName: {
    fontFamily: fontFamily.unboundedRegular,
    fontSize: 11,
    color: '#FFFFFF',
  },
  authorTitle: {
    fontFamily: fontFamily.unboundedRegular,
    fontSize: 11,
    color: 'rgba(255,255,255,0.9)',
  },
});

export default RealStories;
