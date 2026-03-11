import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch } from '../store/hooks';
import { addToCart } from '../store/slices/cartSlice';
import { fontFamily } from '../constants/fonts';
import API_BASE_URL, { API_BASE_URLForMedia } from '../config/api';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SeatPlan from '../components/SeatPlan/SeatPlan';
import SimpleSeatPlan from '../components/SeatPlan/SimpleSeatPlan';
import LinearGradient from 'react-native-linear-gradient';
import GlobalHeader from '../components/Header/GlobalHeader';
import { appIcons } from '..';
import { isConsole } from '../constants/strings';
import ScreenHeader from '../components/Header/ScreenHeader';

const CarouselDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  // Match web pattern: get data from route.params.data (array format) or fallback to individual params
  const { id, eventData, image, carouselItem, data } = route.params || {};
  isConsole(route.params, 'route.params=========>');
  // return
  // Use data array if available (web pattern), otherwise use eventData
  const receivedData = data || (eventData ? [eventData] : []);

  const [eventDetails, setEventDetails] = useState(null);
  const [ticketGroups, setTicketGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [eventImage, setEventImage] = useState(image || null);
  const [showSeatPlan, setShowSeatPlan] = useState(false);
  const [seaticsTickets, setSeaticsTickets] = useState([]);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');

      // Check if this is a user-created event (match web pattern)
      // const isUserCreatedEvent = receivedData?.[0]?._isUserCreated;
      const isUserCreatedEvent = false;

      // If eventData is provided from navigation, use it (match web pattern)
      if (receivedData && receivedData.length > 0) {
        const eventDataFromState = receivedData[0];

        // Handle both flat TEVO events and nested format (for compatibility)
        // If eventDataFromState has event array, extract the first item, otherwise use it directly
        const actualEventData =
          eventDataFromState.event?.[0] || eventDataFromState;
        setEventDetails(actualEventData);

        // Set image if available
        if (image) {
          setEventImage(image);
        } else if (isUserCreatedEvent && actualEventData.image) {
          setEventImage(
            `${API_BASE_URLForMedia}/uploads/${actualEventData.image}`,
          );
        } else if (actualEventData.image) {
          setEventImage(`${API_BASE_URLForMedia}/${actualEventData.image}`);
        }
      } else {
        // Fetch event details from API: GET /transcation/event/${id}
        const eventResponse = await axios.get(
          `${API_BASE_URL}/transcation/event/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          },
        );

        if (eventResponse.data) {
          setEventDetails(eventResponse.data);
          // Set image if available
          if (eventResponse.data.image) {
            setEventImage(
              `${API_BASE_URLForMedia}/${eventResponse.data.image}`,
            );
          }
        }
      }

      // Fetch ticket groups/details - match web pattern from GroupDetails.jsx
      if (isUserCreatedEvent) {
        // For user-created events, use the stored ticket data
        const eventDataFromState = receivedData[0];
        if (eventDataFromState.userTickets) {
          // Transform user tickets to match TEVO ticket group format (match web pattern)
          const transformedTickets = eventDataFromState.userTickets.map(
            (ticket, index) => ({
              // TicketEvolution-compatible fields
              id: ticket.id || Date.now() + index,
              tgID: ticket.id || Date.now() + index, // For TicketBox click handler
              name: ticket.ticketName,
              price: parseFloat(ticket.price),
              retail_price: parseFloat(ticket.price),
              tgPrice: parseFloat(ticket.price), // For TicketBox display
              section: ticket.ticketName,
              tgUserSec: ticket.ticketName, // For TicketBox display
              available_count: parseInt(ticket.quantity),
              products_count: parseInt(ticket.quantity),
              tgQty: parseInt(ticket.quantity), // For TicketBox display
              available_quantity: parseInt(ticket.quantity), // Alternative field
              splits: Array.from(
                { length: parseInt(ticket.quantity) },
                (_, i) => i + 1,
              ), // Available quantity options: [1, 2, 3, ..., quantity]
              eticket: ticket.serviceFee === 'pass-to-buyer',
              face_value: parseFloat(ticket.price),
              // Add other TEVO-compatible fields
              row: 'GA',
              tgUserRow: 'GA', // For TicketBox display
              seat_numbers: null,
              instant_delivery: true,
              ticket_type: 'eticket',
              tgCType: ticket.ticketName, // Use actual ticket name for display
              service_fee: 0, // No service fee for user-created events
              format: ticket.ticketName,
              // Seatics-specific fields (mock for compatibility)
              sectionStyle: { level: { color: '#CD292E' } },
            }),
          );

          setTicketGroups(transformedTickets);
        }
      } else {
        // For TEVO events, fetch from API
        try {
          const ticketResponse = await axios.get(
            `${API_BASE_URL}/transcation/details/${id}`,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
              },
            },
          );

          if (ticketResponse.data && ticketResponse.data.ticket_groups) {
            setTicketGroups(ticketResponse.data.ticket_groups);
          }
        } catch (ticketError) {
          console.error('Error fetching ticket groups:', ticketError);
          // Try alternative endpoint: POST /transcation/event/group/details/${id}
          try {
            const altResponse = await axios.post(
              `${API_BASE_URL}/transcation/event/group/details/${id}`,
              {},
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                  'Content-Type': 'application/json',
                },
              },
            );

            if (altResponse.data) {
              setTicketGroups(
                altResponse.data.ticketGroups || altResponse.data.groups || [],
              );
            }
          } catch (altError) {
            console.error(
              'Error fetching ticket groups from alternative endpoint:',
              altError,
            );
          }
        }
      }
    } catch (error) {
      console.error('Error fetching event details:', error);
      Alert.alert('Error', 'Failed to load event details');
    } finally {
      setLoading(false);
    }
  };

  const handleSelectTicket = ticket => {
    setSelectedTicket(ticket);
    setQuantity(1);
  };

  const handleAddToCart = () => {
    if (!selectedTicket) {
      Alert.alert('Error', 'Please select a ticket');
      return;
    }

    const cartItem = {
      id: selectedTicket.id || selectedTicket.tgID,
      name: selectedTicket.name || selectedTicket.tgCType,
      price:
        selectedTicket.price ||
        selectedTicket.tgPrice ||
        selectedTicket.retail_price,
      qty: quantity,
      ticketData: selectedTicket,
      eventDetails: eventDetails,
    };

    dispatch(addToCart(cartItem));
    Alert.alert('Success', 'Ticket added to cart!', [
      {
        text: 'View Cart',
        onPress: () =>
          navigation.navigate('Checkout', { ticketData: cartItem }),
      },
      { text: 'Continue Shopping', style: 'cancel' },
    ]);
  };

  const handleBuyNow = () => {
    if (!selectedTicket) {
      Alert.alert('Error', 'Please select a ticket');
      return;
    }

    const cartItem = {
      id: selectedTicket.id || selectedTicket.tgID,
      name: selectedTicket.name || selectedTicket.tgCType,
      price:
        selectedTicket.price ||
        selectedTicket.tgPrice ||
        selectedTicket.retail_price,
      qty: quantity,
      ticketData: selectedTicket,
      eventDetails: eventDetails,
    };

    navigation.navigate('Checkout', { ticketData: cartItem });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#df3331" />
      </View>
    );
  }

  if (!eventDetails) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Event not found</Text>
      </View>
    );
  }

  const displayImage =
    eventImage ||
    (eventDetails.image
      ? `${API_BASE_URLForMedia}/${eventDetails.image}`
      : null);

  return (
    <View style={styles.container}>
      {/* <GlobalHeader/> */}
      <ScreenHeader title={eventDetails?.name || eventDetails?.title} />
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.scrollContent,
          selectedTicket && styles.scrollContentWithBottomBar,
        ]}
      >
        {displayImage && (
          <Image
            source={{ uri: displayImage }}
            style={styles.eventImage}
            resizeMode="cover"
          />
        )}

        <View style={styles.content}>
          <Text style={styles.eventTitle}>
            {eventDetails.name || eventDetails.title}
          </Text>

          {carouselItem?.paragraph && (
            <Text style={styles.paragraph}>{carouselItem.paragraph}</Text>
          )}

          {eventDetails.description && (
            <Text style={styles.eventDescription}>
              {eventDetails.description}
            </Text>
          )}

          {/* Event Info Chips */}
          <View style={styles.infoChips}>
            {eventDetails.occurs_at_local && (
              <LinearGradient
                colors={['rgba(205, 41, 46, 0.8)', 'rgba(205, 41, 46, 0.4)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.1 }}
                style={styles.chipGradient}
              >
                <View style={styles.chip}>
                  <Text style={styles.chipText}>
                    📅{' '}
                    {new Date(eventDetails.occurs_at_local)
                      .toLocaleDateString('en-CA')
                      .replace(/-/g, '/')}
                  </Text>
                </View>
              </LinearGradient>
            )}
            {eventDetails.occurs_at_local && (
              <LinearGradient
                colors={['rgba(205, 41, 46, 0.8)', 'rgba(205, 41, 46, 0.4)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.1 }}
                style={styles.chipGradient}
              >
                <View style={styles.chip}>
                  <Text style={styles.chipText}>
                    🕐{' '}
                    {new Date(eventDetails.occurs_at_local).toLocaleTimeString(
                      'en-US',
                      {
                        hour: 'numeric',
                        minute: 'numeric',
                        hour12: true,
                      },
                    )}
                  </Text>
                </View>
              </LinearGradient>
            )}
            {eventDetails.venue?.location && (
              <LinearGradient
                colors={['rgba(205, 41, 46, 0.8)', 'rgba(205, 41, 46, 0.4)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0.1 }}
                style={styles.chipGradient}
              >
                <View style={styles.chip}>
                  <Text style={styles.chipText} numberOfLines={1}>
                    📍{' '}
                    {eventDetails.venue.location.length > 20
                      ? `${eventDetails.venue.location.slice(0, 20)}...`
                      : eventDetails.venue.location}
                  </Text>
                </View>
              </LinearGradient>
            )}
          </View>

          {/* Seating plan toggle - only for TEVO events with ticket groups and venue */}
          {/* {ticketGroups.length > 0 && !receivedData?.[0]?._isUserCreated && eventDetails?.venue && (
            <View style={styles.toggleContainer}>
              <View style={styles.toggleButtons}>
                <TouchableOpacity
                  style={[styles.toggleButton, showSeatPlan && styles.toggleButtonActive]}
                  onPress={() => setShowSeatPlan(true)}
                >
                  <Text style={[styles.toggleButtonText, showSeatPlan && styles.toggleButtonTextActive]}>
                    Seat Map
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.toggleButton, !showSeatPlan && styles.toggleButtonActive]}
                  onPress={() => setShowSeatPlan(false)}
                >
                  <Text style={[styles.toggleButtonText, !showSeatPlan && styles.toggleButtonTextActive]}>
                    List
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )} */}

          {ticketGroups.length > 0 ? (
            <>
              {/* Seatics seating plan (WebView) - TEVO events only */}
              {showSeatPlan &&
              !receivedData?.[0]?._isUserCreated &&
              eventDetails?.venue ? (
                <View style={styles.seatPlanContainer}>
                  {console.log('CarouselDetailScreen: Rendering SeatPlan', {
                    hasEvent: !!eventDetails,
                    eventName: eventDetails?.name,
                    venueName: eventDetails?.venue?.name,
                    occursAt:
                      eventDetails?.occurs_at || eventDetails?.occurs_at_local,
                    ticketGroupsCount: ticketGroups?.length,
                  })}
                  <SeatPlan
                    event={eventDetails}
                    ticketGroups={ticketGroups}
                    onTicketSelect={tickets => {
                      console.log(
                        '🎫 SeatPlan ticket selected in CarouselDetailScreen:',
                        tickets,
                      );

                      if (tickets && tickets.length > 0) {
                        // Seatics sends tickets with tgID, tgPrice, etc.
                        // Map to format expected by CarouselDetailScreen
                        const selected = tickets[0];

                        // Create ticket object matching expected format
                        const mappedTicket = {
                          id: selected.tgID || selected.id,
                          tgID: selected.tgID || selected.id,
                          name:
                            selected.tgCType ||
                            selected.name ||
                            selected.tgUserSec ||
                            'Ticket',
                          price:
                            selected.tgPrice ||
                            selected.price ||
                            selected.retail_price ||
                            0,
                          retail_price:
                            selected.tgPrice || selected.retail_price || 0,
                          tgPrice: selected.tgPrice || 0,
                          section: selected.tgUserSec || selected.section || '',
                          row: selected.tgUserRow || selected.row || '',
                          seat_numbers:
                            selected.tgUserSeats || selected.seat_numbers || '',
                          available_quantity:
                            selected.tgQty || selected.available_quantity || 0,
                          tgQty: selected.tgQty || 0,
                          format: selected.tgCType || selected.format,
                          ...selected, // Include all original properties
                        };

                        console.log('🎫 Mapped ticket:', mappedTicket);
                        setSelectedTicket(mappedTicket);
                        setQuantity(1);
                      } else {
                        console.warn('⚠️ No tickets in selection');
                      }
                    }}
                  />
                </View>
              ) : !showSeatPlan && !receivedData?.[0]?._isUserCreated ? (
                // TEVO List View: SimpleSeatPlan
                <View style={styles.listViewContainer}>
                  <SimpleSeatPlan
                    ticketGroups={ticketGroups}
                    onTicketSelect={handleSelectTicket}
                    selectedTicketId={selectedTicket?.id}
                  />
                </View>
              ) : (
                // User-created events: SimpleSeatPlan (no Seatics map available)
                <View style={styles.seatPlanContainer}>
                  <SimpleSeatPlan
                    ticketGroups={ticketGroups}
                    onTicketSelect={handleSelectTicket}
                    selectedTicketId={selectedTicket?.id}
                  />
                </View>
              )}
            </>
          ) : (
            <Text style={styles.noTicketsText}>No tickets available</Text>
          )}
        </View>
      </ScrollView>

      {selectedTicket && (
        <View style={styles.selectedTicketSection}>
          <View style={styles.selectedTicketCard}>
            <View style={styles.selectedTicketTopRow}>
              <View style={styles.selectedTicketInfoCompact}>
                <Text
                  style={styles.selectedTicketNameCompact}
                  numberOfLines={1}
                >
                  {selectedTicket.name ||
                    selectedTicket.tgCType ||
                    selectedTicket.format}
                </Text>
                <Text style={styles.selectedTicketPriceCompact}>
                  $
                  {(
                    selectedTicket.price ||
                    selectedTicket.tgPrice ||
                    selectedTicket.retail_price ||
                    0
                  ).toFixed(2)}
                </Text>
              </View>
              <View style={styles.quantityControlsCompact}>
                <TouchableOpacity
                  style={[
                    styles.quantityButtonCompact,
                    quantity === 1 && styles.quantityButtonDisabled,
                  ]}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity === 1}
                >
                  <Text
                    style={[
                      styles.quantityButtonTextCompact,
                      quantity === 1 && styles.quantityButtonTextDisabled,
                    ]}
                  >
                    -
                  </Text>
                </TouchableOpacity>
                <Text style={styles.quantityValueCompact}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButtonCompact}
                  onPress={() => {
                    const maxQty =
                      selectedTicket.available_quantity ||
                      selectedTicket.tgQty ||
                      selectedTicket.available_count ||
                      999;
                    setQuantity(Math.min(maxQty, quantity + 1));
                  }}
                >
                  <Text style={styles.quantityButtonTextCompact}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.selectedTicketBottomRow}>
              <View style={styles.totalContainerCompact}>
                <Text style={styles.totalLabelCompact}>Total:</Text>
                <Text style={styles.totalValueCompact}>
                  $
                  {(
                    (selectedTicket.price ||
                      selectedTicket.tgPrice ||
                      selectedTicket.retail_price ||
                      0) *
                      quantity +
                    (selectedTicket.service_fee || 0) * quantity
                  ).toFixed(2)}
                </Text>
              </View>
              <View style={styles.buttonContainerCompact}>
                <TouchableOpacity
                  style={styles.addToCartButtonCompact}
                  onPress={handleAddToCart}
                  activeOpacity={0.8}
                >
                  <Text style={styles.addToCartButtonTextCompact}>Cart</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.buyNowButtonCompact}
                  onPress={handleBuyNow}
                  activeOpacity={0.8}
                >
                  <Text style={styles.buyNowButtonTextCompact}>Buy</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      )}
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
  scrollContent: {
    paddingBottom: 20,
  },
  scrollContentWithBottomBar: {
    paddingBottom: 140, // Space for fixed bottom bar
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#232323',
  },
  eventImage: {
    width: '100%',
    height: 300,
  },
  content: {
    padding: 20,
  },
  eventTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
    fontFamily: fontFamily.unboundedRegular,
  },
  paragraph: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 15,
    lineHeight: 24,
    fontFamily: fontFamily.unboundedRegular,
  },
  eventDescription: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 20,
    lineHeight: 24,
    fontFamily: fontFamily.unboundedRegular,
  },
  infoChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 30,
    gap: 10,
  },
  chipGradient: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
    fontWeight: 'bold',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
    fontFamily: fontFamily.unboundedRegular,
  },
  ticketCard: {
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 15,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedTicketCard: {
    borderColor: '#df3331',
  },
  ticketInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  ticketName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  ticketPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#df3331',
    fontFamily: fontFamily.unboundedRegular,
  },
  ticketAvailability: {
    fontSize: 14,
    color: '#8E8E93',
    fontFamily: fontFamily.unboundedRegular,
  },
  noTicketsText: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 20,
    fontFamily: fontFamily.unboundedRegular,
  },
  selectedTicketSection: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#232323',
    borderTopWidth: 1,
    borderTopColor: '#2a2a2a',
    paddingTop: 8,
    paddingBottom: 8,
    paddingHorizontal: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  selectedTicketCard: {
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 10,
  },
  selectedTicketTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  selectedTicketInfoCompact: {
    flex: 1,
    marginRight: 10,
  },
  selectedTicketNameCompact: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 2,
    fontFamily: fontFamily.unboundedRegular,
  },
  selectedTicketPriceCompact: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#df3331',
    fontFamily: fontFamily.unboundedRegular,
  },
  quantityControlsCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quantityButtonCompact: {
    backgroundColor: '#df3331',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonTextCompact: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  quantityValueCompact: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    minWidth: 20,
    textAlign: 'center',
    fontFamily: fontFamily.unboundedRegular,
  },
  selectedTicketBottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#2a2a2a',
  },
  totalContainerCompact: {
    flex: 1,
    marginRight: 10,
  },
  totalLabelCompact: {
    fontSize: 11,
    color: '#8E8E93',
    marginBottom: 2,
    fontFamily: fontFamily.unboundedRegular,
  },
  totalValueCompact: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#df3331',
    fontFamily: fontFamily.unboundedRegular,
  },
  buttonContainerCompact: {
    flexDirection: 'row',
    gap: 8,
  },
  addToCartButtonCompact: {
    backgroundColor: '#2a2a2a',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#df3331',
  },
  addToCartButtonTextCompact: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  buyNowButtonCompact: {
    backgroundColor: '#df3331',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  buyNowButtonTextCompact: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 50,
    fontFamily: fontFamily.unboundedRegular,
  },
  toggleContainer: {
    // marginBottom: 20,
  },
  toggleButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    backgroundColor: '#353535',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  toggleButtonActive: {
    backgroundColor: '#df3331',
    borderColor: '#df3331',
  },
  toggleButtonText: {
    color: '#8E8E93',
    fontSize: 14,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  toggleButtonTextActive: {
    color: '#FFFFFF',
  },
  seatPlanContainer: {
    height: 500,
    marginBottom: 20,
    backgroundColor: '#232323',
    borderRadius: 8,
    overflow: 'hidden',
  },
  listViewContainer: {
    marginBottom: 20,
  },
});

export default CarouselDetailScreen;
