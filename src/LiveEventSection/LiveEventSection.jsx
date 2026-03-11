import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LiveEventCard from '../components/LiveEventCard/LiveEventCard';
import API_BASE_URL, { API_BASE_URLForMedia } from '../config/api';
import { isConsole } from '../constants/strings';

const LiveEventSection = ({ title = 'Trending Live Events', data = [] }) => {
  const navigation = useNavigation();

  const handleEventPress = (eventItem) => {
    const eventId = eventData?.id ?? eventItem?.event?.[0]?.id ?? eventItem?._id ?? eventItem?.id;
    const eventData = eventItem?.event?.[0] || eventItem;
    const dataToSend = eventItem?.event || [eventItem];

    // Image URL: same as web (ApiMediaURL/item.image or uploads for user-created)
    let imageUrl = null;
    if (eventItem._isUserCreated && eventItem?.image) {
      imageUrl = `${API_BASE_URLForMedia}/uploads/${eventItem.image}`;
    } else if (eventItem?.image) {
      imageUrl = `${API_BASE_URLForMedia}/${eventItem.image}`;
    }

    // Navigate with web-equivalent state: { data, image } (CarouselDetailScreen uses route.params.data + image)
    navigation.navigate('CarouselDetail', {
      id: eventId,
      data: dataToSend,
      image: imageUrl,
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>{title}</Text>
        <FlatList 
          horizontal
          data={data}
          ListHeaderComponent={<View style={styles.listHeader} />}
          keyExtractor={(item) => item._id || item.id || Math.random().toString()}
          renderItem={({ item }) => (
            <LiveEventCard
              item={item}
              onPress={handleEventPress}
            />
          )}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.flatListContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No events found</Text>
            </View>
          }
        />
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
    paddingRight: 15,
  },
  listHeader: {
    width: 15,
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

export default LiveEventSection;