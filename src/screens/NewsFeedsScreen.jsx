import React from 'react';
import { View, ScrollView, StyleSheet, Text, Image } from 'react-native';
import { fontFamily } from '../constants/fonts';
import API_BASE_URLForMedia from '../config/api';

const NewsFeedsScreen = () => {
  // This would typically fetch from an API
  const newsFeeds = [
    {
      id: 1,
      title: 'Latest Event News',
      description: 'Stay updated with the latest happenings in the event world.',
      image: require('../../assets/BlogsImages/blog1image.png'),
    },
    {
      id: 2,
      title: 'Concert Highlights',
      description: 'Check out the most exciting concerts happening this month.',
      image: require('../../assets/BlogsImages/blogimage2.png'),
    },
    {
      id: 3,
      title: 'Sports Events',
      description: 'Don\'t miss out on the biggest sports events of the season.',
      image: require('../../assets/BlogsImages/blogimage3.png'),
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>News & Updates</Text>
        {newsFeeds.map((feed) => (
          <View key={feed.id} style={styles.feedCard}>
            <Image source={feed.image} style={styles.feedImage} resizeMode="cover" />
            <View style={styles.feedContent}>
              <Text style={styles.feedTitle}>{feed.title}</Text>
              <Text style={styles.feedDescription}>{feed.description}</Text>
            </View>
          </View>
        ))}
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
  feedCard: {
    backgroundColor: '#353535',
    borderRadius: 8,
    marginBottom: 20,
    overflow: 'hidden',
  },
  feedImage: {
    width: '100%',
    height: 200,
  },
  feedContent: {
    padding: 15,
  },
  feedTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  feedDescription: {
    fontSize: 14,
    color: '#8E8E93',
    lineHeight: 20,
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default NewsFeedsScreen;
