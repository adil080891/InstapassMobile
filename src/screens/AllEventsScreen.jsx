import React, { useEffect, useState, useMemo, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  ScrollView,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  fetchAllEvents,
  fetchEvents,
  fetchUserCreatedEvents,
  filterEvents,
  clearAllEvents,
} from '../store/slices/eventsSlice';
import GridEventCard from '../components/EventCard/GridEventCard';
import TicketHeader from '../components/TicketHeader/TicketHeader';
import GlobalHeader from '../components/Header/GlobalHeader';
import { fontFamily } from '../constants/fonts';
import { useNavigation } from '@react-navigation/native';
import API_BASE_URL, { API_BASE_URLForMedia } from '../config/api';
import { heightPixel } from '../utils/dimensions';
import ScreenHeader from '../components/Header/ScreenHeader';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_MARGIN = 15;
const CARD_WIDTH = (SCREEN_WIDTH - CARD_MARGIN * 4) / 2; // 2 columns with margins

// Main categories matching web DataCategory (EventsSection)
const MAIN_CATEGORIES = [
  { id: null, name: 'All' },
  { id: 1, name: 'Sports' },
  { id: 54, name: 'Concert' },
  { id: 73, name: 'Festivals' },
  { id: 2, name: 'Theme Park' },
  { id: 55, name: 'Comedy' },
  { id: 138, name: 'Movies' },
  { id: 68, name: 'Theater' },
];

const AllEventsScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const {
    allEvents,
    events: categoryEvents,
    userCreatedEvents,
    Filterserachevents,
    CopyofAllEvents,
    allEventsLoading,
    loading: categoryLoading,
    isLoading,
    currentPage: reduxCurrentPage,
    hasMore,
    total_entries,
    allEventsError,
  } = useAppSelector(state => state.events);
  const { userLocation } = useAppSelector(state => state.user);

  // Category: null = All, number = category id (match web EventsSection)
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [value, setValue] = useState('Any Dates');
  const [isFilter, setIsFilter] = useState(false);
  const [startdate, setstartdate] = useState('');
  const [enddate, setenddate] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const flatListRef = useRef(null);

  // Sync local page state with Redux currentPage
  useEffect(() => {
    if (reduxCurrentPage && reduxCurrentPage !== page) {
      setPage(reduxCurrentPage);
    }
  }, [reduxCurrentPage]);

  // Fetch user-created events on component mount
  useEffect(() => {
    dispatch(fetchUserCreatedEvents());
  }, [dispatch]);

  // Reset and fetch when component mounts
  useEffect(() => {
    dispatch(clearAllEvents());
    setPage(1);
    setSelectedCategory(null);
    if (!isFilter) {
      dispatch(fetchAllEvents({ page: 1, location: userLocation }));
    }
  }, []);

  // When category is selected: fetch category events (match web SearchEventsByCategory)
  useEffect(() => {
    if (selectedCategory !== null) {
      dispatch(fetchEvents(selectedCategory));
    }
  }, [selectedCategory, dispatch]);

  // Handle pagination - fetch when page changes (only when "All" and not category mode)
  useEffect(() => {
    if (selectedCategory !== null) return;
    if (page === 1 && allEvents.length === 0) return;
    if (!isFilter) {
      dispatch(fetchAllEvents({ page, location: userLocation }));
    } else if (startdate && enddate && page >= 1) {
      dispatch(
        filterEvents({
          startDate: startdate,
          endDate: enddate,
          page,
          location: userLocation,
        }),
      );
    }
  }, [page, selectedCategory]);

  // When a category is selected: combine category events with user-created events in that category (match web)
  const combinedCategoryResults = useMemo(() => {
    if (selectedCategory === null) return [];
    const tevoCategory = categoryEvents || [];
    const matchingUserEvents = (userCreatedEvents || []).filter(userEvent => {
      const eventData = userEvent?.event?.[0] || userEvent;
      const eventCategoryId =
        eventData?.categories?.[0]?.id ?? eventData?.category?.id;
      return eventCategoryId == selectedCategory;
    });
    const combined = [...tevoCategory, ...matchingUserEvents];
    return combined.filter(
      (event, index, self) =>
        index ===
        self.findIndex(e => (e?.id || e?._id) === (event?.id || event?._id)),
    );
  }, [selectedCategory, categoryEvents, userCreatedEvents]);

  // Combine TEVO events and user-created events, removing duplicates (for "All" mode)
  const combinedEvents = useMemo(() => {
    const allEventsList = [...(allEvents || []), ...(userCreatedEvents || [])];
    const uniqueEvents = allEventsList.filter((event, index, self) => {
      const eventId = event?.id || event?._id;
      const eventName = event?.name;
      return (
        index ===
        self.findIndex(e => {
          const otherId = e?.id || e?._id;
          const otherName = e?.name;
          return eventId && otherId
            ? eventId === otherId
            : eventName === otherName;
        })
      );
    });
    return uniqueEvents;
  }, [allEvents, userCreatedEvents]);

  // Sort events by creation date (newest first)
  const sortedCombinedEvents = useMemo(() => {
    return [...combinedEvents].sort((a, b) => {
      let dateA, dateB;

      if (a._isUserCreated && a._id) {
        dateA = new Date(a.occurs_at || a.updated_at || 0);
        if (
          isNaN(dateA.getTime()) &&
          typeof a._id === 'string' &&
          a._id.length === 24
        ) {
          try {
            const timestampA = parseInt(a._id.substring(0, 8), 16) * 1000;
            dateA = new Date(timestampA);
          } catch (e) {
            dateA = new Date(0);
          }
        }
      } else {
        dateA = new Date(a.occurs_at || a.updated_at || 0);
      }

      if (b._isUserCreated && b._id) {
        dateB = new Date(b.occurs_at || b.updated_at || 0);
        if (
          isNaN(dateB.getTime()) &&
          typeof b._id === 'string' &&
          b._id.length === 24
        ) {
          try {
            const timestampB = parseInt(b._id.substring(0, 8), 16) * 1000;
            dateB = new Date(timestampB);
          } catch (e) {
            dateB = new Date(0);
          }
        }
      } else {
        dateB = new Date(b.occurs_at || b.updated_at || 0);
      }

      return dateB - dateA; // Newest first
    });
  }, [combinedEvents]);

  // When a category is selected: filter combinedCategoryResults by search and date (same logic as filteredEvents)
  const filteredCategoryEvents = useMemo(() => {
    if (selectedCategory === null) return [];
    const source = combinedCategoryResults || [];
    return source.filter(event => {
      const rawEvent = event?.event?.[0] || event;
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        const eventName = (rawEvent.name || event.name || '').toLowerCase();
        const venueName = (
          rawEvent.venue?.name ||
          rawEvent.venue?.location ||
          event.venue?.name ||
          event.venue?.location ||
          ''
        ).toLowerCase();
        const performerNames =
          (rawEvent.performances || event.performances || [])
            .map(p => (p.performer?.name || '').toLowerCase())
            .join(' ') || '';
        const matchesSearch =
          eventName.includes(term) ||
          venueName.includes(term) ||
          performerNames.includes(term);
        if (!matchesSearch) return false;
      }
      let eventDate;
      if (rawEvent._isUserCreated && (rawEvent.endDate || event.endDate)) {
        eventDate = new Date(
          rawEvent.endDate ||
            event.endDate ||
            rawEvent.occurs_at ||
            event.occurs_at_local,
        );
      } else {
        eventDate = new Date(
          rawEvent.occurs_at_local ||
            rawEvent.occurs_at ||
            event.occurs_at_local ||
            event.occurs_at,
        );
      }
      const today = new Date();
      if (isNaN(eventDate.getTime())) return value === 'Any Dates';
      if (rawEvent._isUserCreated || event._isUserCreated) {
        if (value === 'Any Dates') return true;
        if (isNaN(eventDate.getTime())) return false;
      }
      switch (value) {
        case 'This Weekend': {
          const nextSaturday = new Date(today);
          nextSaturday.setDate(
            today.getDate() + ((6 - today.getDay() + 7) % 7) + 1,
          );
          return eventDate >= today && eventDate <= nextSaturday;
        }
        case 'This Week': {
          const endOfWeek = new Date(today);
          endOfWeek.setDate(today.getDate() + 6 - today.getDay());
          return eventDate >= today && eventDate <= endOfWeek;
        }
        case 'This Month': {
          const endOfMonth = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            0,
          );
          return eventDate >= today && eventDate <= endOfMonth;
        }
        case 'Next 60 Days':
          return (
            eventDate >= today &&
            eventDate <= new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000)
          );
        default:
          return true;
      }
    });
  }, [selectedCategory, combinedCategoryResults, searchTerm, value]);

  // Filter events by search term and date (for "All" mode)
  const filteredEvents = useMemo(() => {
    return sortedCombinedEvents?.filter(event => {
      // Filter by search term first
      if (searchTerm.trim()) {
        const term = searchTerm.toLowerCase();
        // TEVO events are flat objects, user-created events also have direct properties
        const eventName = (event.name || '').toLowerCase();
        const venueName = (
          event.venue?.name ||
          event.venue?.location ||
          ''
        ).toLowerCase();
        const performerNames =
          (event.performances || [])
            .map(p => (p.performer?.name || '').toLowerCase())
            .join(' ') || '';

        const matchesSearch =
          eventName.includes(term) ||
          venueName.includes(term) ||
          performerNames.includes(term);

        if (!matchesSearch) {
          return false;
        }
      }

      // Filter by date ranges
      let eventDate;
      if (event._isUserCreated && event.endDate) {
        eventDate = new Date(
          event.endDate || event.occurs_at || event.occurs_at_local,
        );
      } else {
        // TEVO events have occurs_at_local or occurs_at directly
        eventDate = new Date(event.occurs_at_local || event.occurs_at);
      }

      const today = new Date();

      // If date is invalid, include the event (don't filter it out)
      if (isNaN(eventDate.getTime())) {
        return value === 'Any Dates';
      }

      // For user-created events, always include them in "Any Dates" and check dates for other filters
      if (event._isUserCreated) {
        if (value === 'Any Dates') {
          return true;
        }
        if (isNaN(eventDate.getTime())) {
          return false;
        }
      }

      switch (value) {
        case 'This Weekend':
          const nextSaturday = new Date(today);
          nextSaturday.setDate(
            today.getDate() + ((6 - today.getDay() + 7) % 7) + 1,
          );
          const thisWeekend = eventDate >= today && eventDate <= nextSaturday;
          return thisWeekend;
        case 'This Week':
          const endOfWeek = new Date(today);
          endOfWeek.setDate(today.getDate() + 6 - today.getDay());
          const thisWeek = eventDate >= today && eventDate <= endOfWeek;
          return thisWeek;
        case 'This Month':
          const endOfMonth = new Date(
            today.getFullYear(),
            today.getMonth() + 1,
            0,
          );
          const thisMonth = eventDate >= today && eventDate <= endOfMonth;
          return thisMonth;
        case 'Next 60 Days':
          const next60Days =
            eventDate >= today &&
            eventDate <= new Date(today.getTime() + 60 * 24 * 60 * 60 * 1000);
          return next60Days;
        default:
          return true;
      }
    });
  }, [sortedCombinedEvents, searchTerm, value]);

  // Determine which events to display (category vs "All", filter vs no filter)
  const displayEvents = useMemo(() => {
    let eventsToDisplay;

    if (selectedCategory !== null) {
      // Category selected: use filtered category results (TEVO + user-created in that category)
      if (isFilter && startdate && enddate) {
        const start = new Date(startdate);
        const end = new Date(enddate);
        eventsToDisplay = (filteredCategoryEvents || []).filter(event => {
          const rawEvent = event?.event?.[0] || event;
          const eventDate = new Date(
            rawEvent.occurs_at_local ||
              rawEvent.occurs_at ||
              rawEvent.endDate ||
              event.endDate,
          );
          return (
            !isNaN(eventDate.getTime()) &&
            eventDate >= start &&
            eventDate <= end
          );
        });
      } else {
        eventsToDisplay = filteredCategoryEvents || [];
      }
    } else if (isFilter) {
      // "All" + sidebar filters: combine filtered TEVO events with client-side filtered user-created events
      const tevoFilteredEvents = Filterserachevents || [];

      const userCreatedFiltered =
        userCreatedEvents?.filter(event => {
          let eventDate;
          if (event.endDate) {
            eventDate = new Date(event.endDate);
          } else {
            eventDate = new Date(event.occurs_at);
          }

          if (startdate && enddate) {
            const start = new Date(startdate);
            const end = new Date(enddate);
            return eventDate >= start && eventDate <= end;
          }

          return true;
        }) || [];

      eventsToDisplay = [...tevoFilteredEvents, ...userCreatedFiltered];
    } else {
      eventsToDisplay = filteredEvents || [];
    }

    // Apply search filtering to the final events
    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      eventsToDisplay = eventsToDisplay.filter(event => {
        // TEVO events are flat objects with direct properties
        const eventName = (event.name || '').toLowerCase();
        const venueName = (
          event.venue?.name ||
          event.venue?.location ||
          ''
        ).toLowerCase();
        const performerNames =
          (event.performances || [])
            .map(p => (p.performer?.name || '').toLowerCase())
            .join(' ') || '';

        return (
          eventName.includes(term) ||
          venueName.includes(term) ||
          performerNames.includes(term)
        );
      });
    }

    // Sort by creation date (newest first)
    return eventsToDisplay.sort((a, b) => {
      let dateA, dateB;

      if (a._isUserCreated && a._id) {
        dateA = new Date(a.occurs_at || a.updated_at || 0);
        if (
          isNaN(dateA.getTime()) &&
          typeof a._id === 'string' &&
          a._id.length === 24
        ) {
          try {
            const timestampA = parseInt(a._id.substring(0, 8), 16) * 1000;
            dateA = new Date(timestampA);
          } catch (e) {
            dateA = new Date(0);
          }
        }
      } else {
        dateA = new Date(a.occurs_at || a.updated_at || 0);
      }

      if (b._isUserCreated && b._id) {
        dateB = new Date(b.occurs_at || b.updated_at || 0);
        if (
          isNaN(dateB.getTime()) &&
          typeof b._id === 'string' &&
          b._id.length === 24
        ) {
          try {
            const timestampB = parseInt(b._id.substring(0, 8), 16) * 1000;
            dateB = new Date(timestampB);
          } catch (e) {
            dateB = new Date(0);
          }
        }
      } else {
        dateB = new Date(b.occurs_at || b.updated_at || 0);
      }

      return dateB - dateA;
    });
  }, [
    selectedCategory,
    isFilter,
    Filterserachevents,
    filteredEvents,
    filteredCategoryEvents,
    userCreatedEvents,
    startdate,
    enddate,
    searchTerm,
  ]);

  const handleEventPress = eventItem => {
    // Match web navigation pattern; support both flat user-created and MongoDB shape { _id, event: [...] }
    const isUserCreated =
      eventItem._isUserCreated ||
      (eventItem._id && eventItem.event?.length > 0);
    const innerEvent = eventItem.event?.[0] || eventItem;
    const navId = isUserCreated
      ? eventItem._id || innerEvent?.id || eventItem.id
      : eventItem.id;

    let dataToSend = eventItem;
    let imageUrl = null;

    if (isUserCreated) {
      dataToSend = eventItem;
      const img = innerEvent?.image ?? eventItem.image;
      imageUrl = img ? `${API_BASE_URLForMedia}/uploads/${img}` : null;
    } else {
      // For TEVO events, they're already flat objects - no need to nest in event array
      // But we need to wrap in event array format to match web's expected structure
      // Web expects: item.event or [item], so we'll create { event: [eventItem] } format
      dataToSend = {
        ...eventItem,
        event: [eventItem], // Wrap in event array for compatibility with web components
      };
      // TEVO events might have image in different locations, check common patterns
      if (eventItem.image) {
        imageUrl = `${API_BASE_URLForMedia}/${eventItem.image}`;
      }
    }

    // Navigate to CarouselDetail (equivalent to /tickets/group.details/${navId})
    // Pass data in array format to match web: state: { data: [dataToSend] }
    navigation.navigate('CarouselDetail', {
      id: navId,
      eventData: dataToSend,
      image: imageUrl,
      carouselItem: dataToSend,
      // Pass data in array format to match web navigation state
      data: [dataToSend],
    });
  };

  const handleLoadMore = () => {
    if (selectedCategory !== null) return; // Category view is not paginated
    if (!isLoading && hasMore && !allEventsLoading) {
      if (!isFilter) {
        // Check if we have events and can load more
        if (allEvents && allEvents.length > 0 && hasMore) {
          const nextPage = (reduxCurrentPage || page) + 1;
          setPage(nextPage);
        }
      } else {
        // For filtered events
        if (
          Filterserachevents &&
          Filterserachevents.length > 0 &&
          Filterserachevents.length < (total_entries || 0)
        ) {
          const nextPage = (reduxCurrentPage || page) + 1;
          setPage(nextPage);
        }
      }
    }
  };

  const renderFooter = () => {
    if (!isLoading) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#df3331" />
      </View>
    );
  };

  const renderEvent = ({ item, index }) => {
    const isUserCreated =
      item._isUserCreated || (item._id && item.event?.length > 0);

    return (
      <GridEventCard
        item={item}
        onPress={handleEventPress}
        userCreated={isUserCreated}
      />
    );
  };

  if (allEventsError && allEvents.length === 0) {
    return (
      <View style={styles.container}>
        {/* <GlobalHeader logo={require('../../assets/InstaPass.png')} />
         */}
        <ScreenHeader title="Top picks for you" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>
            {typeof allEventsError === 'string'
              ? allEventsError
              : 'Failed to load events'}
          </Text>
          <Text style={styles.errorSubText}>Please try again later</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* <GlobalHeader logo={require('../../assets/InstaPass.png')} /> */}
      <ScreenHeader title="Top picks for you" />
      <TicketHeader
        setValue={setValue}
        value={value}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
      />

      {!isLoading && (
        <View style={styles.categorySection} pointerEvents="box-none">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
            style={styles.categoryScrollView}
          >
            {MAIN_CATEGORIES.map(cat => {
              const isSelected = selectedCategory === cat.id;
              return (
                <TouchableOpacity
                  key={cat.id ?? 'all'}
                  onPress={() => {
                    setSelectedCategory(cat.id);
                    if (cat.id === null) {
                      setPage(1);
                      dispatch(clearAllEvents());
                      dispatch(
                        fetchAllEvents({ page: 1, location: userLocation }),
                      );
                    }
                  }}
                  activeOpacity={0.7}
                >
                  {isSelected ? (
                    <LinearGradient
                      colors={[
                        'rgba(205, 41, 46, 0.8)',
                        'rgba(205, 41, 46, 0.4)',
                      ]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0.1 }}
                      style={styles.categoryChipSelected}
                    >
                      <Text style={styles.categoryChipTextSelected}>
                        {cat.name}
                      </Text>
                    </LinearGradient>
                  ) : (
                    <View style={styles.categoryChip}>
                      <Text style={styles.categoryChipText}>{cat.name}</Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <View style={styles.headerSection}>
        <View style={styles.headerRow}>
          <Text style={styles.headerTitle}>
            Events{' '}
            <Text style={styles.eventCount}>
              ({displayEvents?.length || 0})
            </Text>
          </Text>
          {/* <TouchableOpacity
            style={styles.filterButton}
            onPress={() => {
              // TODO: Open filter modal/sidebar
              // For now, this is a placeholder
              console.log('Filter button pressed');
            }}
            activeOpacity={0.7}
          >
            <Text style={styles.filterButtonText}>Filter</Text>
          </TouchableOpacity> */}
        </View>
      </View>

      {(selectedCategory === null &&
        (allEventsLoading || isLoading) &&
        allEvents.length === 0) ||
      (selectedCategory !== null &&
        categoryLoading &&
        combinedCategoryResults.length === 0) ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#df3331" />
          <Text style={styles.loadingText}>Loading events...</Text>
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={displayEvents}
          keyExtractor={item => item._id || item.id || Math.random().toString()}
          renderItem={renderEvent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          numColumns={2}
          columnWrapperStyle={styles.row}
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={
            !isLoading &&
            (value !== 'Any Dates' ||
              (displayEvents?.length === 0 && combinedEvents?.length === 0)) ? (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No events found</Text>
              </View>
            ) : null
          }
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
  categorySection: {
    minHeight: 56,
    flexShrink: 0,
  },
  categoryScrollView: {
    flexGrow: 0,
    flexShrink: 0,
  },
  categoryScroll: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    paddingRight: 24,
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
  },
  categoryChip: {
    paddingHorizontal: 20,
    height: Math.max(heightPixel(40), 40),
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
    shadowColor: '#CD292E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 3,
    marginRight: 12,
  },
  categoryChipSelected: {
    paddingHorizontal: 20,
    height: Math.max(heightPixel(40), 40),
    minHeight: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
    borderWidth: 1,
    borderColor: '#df3331',
    marginRight: 12,
  },
  categoryChipText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  categoryChipTextSelected: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  headerSection: {
    paddingHorizontal: 20,
    // paddingVertical: 15,
    marginTop: heightPixel(10),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  filterButton: {
    backgroundColor: '#353535',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterButtonText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  eventCount: {
    color: '#df3331',
    fontFamily: fontFamily.unboundedRegular,
  },
  listContent: {
    padding: CARD_MARGIN,
    paddingBottom: 30,
  },
  row: {
    justifyContent: 'center',
    gap: CARD_MARGIN,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },
  loadingText: {
    color: '#FFFFFF',
    marginTop: 10,
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  errorText: {
    color: '#df3331',
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  errorSubText: {
    color: '#8E8E93',
    fontSize: 14,
    textAlign: 'center',
    fontFamily: fontFamily.unboundedRegular,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#8E8E93',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default AllEventsScreen;
