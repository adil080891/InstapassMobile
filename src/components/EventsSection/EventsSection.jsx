import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppSelector } from '../../store/hooks';
import EventCard from '../EventCard/EventCard';
import { API_BASE_URLForMedia } from '../../config/api';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const categories = [
  { name: 'All', id: 'all' },
  { name: 'Sports', id: 1 },
  { name: 'Concerts', id: 2 },
  { name: 'Movies', id: 3 },
  { name: 'Festivals', id: 4 },
  { name: 'Theaters', id: 5 },
  { name: 'Comedy', id: 6 },
  { name: 'Theme Parks', id: 7 },
];

const EventsSection = ({ onCategoryChange, title='Trending Live Events', data, userCreated }) => {
  const navigation = useNavigation();
  const { events, selectedCategory, loading, error } = useAppSelector((state) => state.events);

  const handleCategoryChange = (categoryId) => {
    if (onCategoryChange) {
      onCategoryChange(categoryId);
    }
  };

  const handleEventPress = (eventItem) => {
    const isUserCreated = userCreated === true || eventItem?._isUserCreated === true;
    // Item can be MongoDB format { _id, event: [...] } or flat { _id, id, _isUserCreated }
    const item = isUserCreated ? { ...eventItem, _isUserCreated: true } : eventItem;

    const eventId = isUserCreated
      ? (item.event?.[0]?.id ?? item.id ?? item._id)
      : (item?.event?.[0]?.id ?? item?.id ?? item?._id);
    const dataToSend = isUserCreated
      ? (item.event ? [{ ...item.event[0], _isUserCreated: true }] : [item])
      : (item?.event || [item]);

    let imageUrl = null;
    if (isUserCreated && item?.image) {
      imageUrl = `${API_BASE_URLForMedia}/uploads/${item.image}`;
    } else if (!isUserCreated && item?.image) {
      imageUrl = `${API_BASE_URLForMedia}/${item.image}`;
    }

    navigation.navigate('CarouselDetail', {
      id: eventId,
      data: dataToSend,
      image: imageUrl,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{title}</Text>
      
      {loading ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#df3331" />
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Error: {error}</Text>
        </View>
      ) : (
        <FlatList 
        horizontal
        // pagingEnabled
          // data={events?.filter(item => item.isFeatured === true)}
          data={data}

          
          ListHeaderComponent={<View style={{width:5}} />}
          keyExtractor={(item) => item._id || item.id || String(Math.random())}
          renderItem={({ item }) => (
            <EventCard
              userCreated={userCreated}
              item={item}
              onPress={handleEventPress}
            />
          )}
          // numColumns={2}
          // scrollEnabled={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No events found</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 20,
  },
  sectionTitle: {
    marginLeft: 15,
    fontSize: 24,
    color: 'white',
    marginBottom: 15,
    fontFamily: 'Unbounded-Regular',
  },
  flatListContent: {
    paddingVertical: 10,
  },
  cardWrapper: {
    width: SCREEN_WIDTH,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  categoryButton: {
    backgroundColor: '#353535',
    padding: 10,
    margin: 5,
    borderRadius: 5,
  },
  selectedCategory: {
    backgroundColor: '#df3331',
  },
  categoryText: {
    color: 'white',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  errorContainer: {
    padding: 20,
    alignItems: 'center',
  },
  errorText: {
    color: '#df3331',
    fontSize: 16,
  },
  emptyContainer: {
    padding: 20,
    alignItems: 'center',
  },
  emptyText: {
    color: '#8E8E93',
    fontSize: 16,
  },
});

export default EventsSection;