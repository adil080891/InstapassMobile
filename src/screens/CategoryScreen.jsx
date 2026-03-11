import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { fetchAllEvents, clearAllEvents } from '../store/slices/eventsSlice';
import EventCard from '../components/EventCard/EventCard';
import { fontFamily } from '../constants/fonts';

const CategoryScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { allEvents, allEventsLoading, hasMore, currentPage } = useAppSelector(
    (state) => state.events
  );
  const categoryName = route.params?.name || 'All Events';

  useEffect(() => {
    // dispatch(clearAllEvents());
    dispatch(fetchAllEvents(1));
  }, []);

  const handleLoadMore = () => {
    if (hasMore && !allEventsLoading) {
      dispatch(fetchAllEvents(currentPage + 1));
    }
  };

  const renderEvent = ({ item }) => (
    <EventCard
      event={item}
      onPress={() =>
        navigation.navigate('EventDetails', {
          id: item.id,
          eventData: item,
        })
      }
    />
  );

  const renderFooter = () => {
    if (!allEventsLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#df3331" />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{categoryName}</Text>
        <View style={styles.placeholder} />
      </View>

      {allEventsLoading && allEvents.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#df3331" />
        </View>
      ) : (
        <FlatList
          data={allEvents}
          renderItem={renderEvent}
          keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
          contentContainerStyle={styles.listContent}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          numColumns={2}
          columnWrapperStyle={styles.row}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#232323',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#353535',
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    color: '#df3331',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  placeholder: {
    width: 60,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    padding: 10,
  },
  row: {
    justifyContent: 'space-between',
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default CategoryScreen;
