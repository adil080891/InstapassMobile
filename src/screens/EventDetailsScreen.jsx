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
  useWindowDimensions,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addToCart } from '../store/slices/cartSlice';
import { fontFamily } from '../constants/fonts';
import API_BASE_URL, { API_BASE_URLForMedia } from '../config/api';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import SeatPlan from '../components/SeatPlan/SeatPlan';
import SimpleSeatPlan from '../components/SeatPlan/SimpleSeatPlan';

const EventDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { width } = useWindowDimensions();
  const { id, eventData } = route.params || {};
  const [eventDetails, setEventDetails] = useState(null);
  const [ticketGroups, setTicketGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showSeatPlan, setShowSeatPlan] = useState(true);

  useEffect(() => {
    fetchEventDetails();
  }, [id]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('token');
      
      // Check if this is a user-created event
      const isUserCreatedEvent = eventData?._isUserCreated || id?.toString().length > 10;
      
      if (isUserCreatedEvent && eventData) {
        // Use provided event data
        setEventDetails(eventData);
        if (eventData.userTickets) {
          setTicketGroups(eventData.userTickets);
        }
      } else {
        // Fetch from API for TEVO events (event + group details)
        const response = await axios.post(
          `${API_BASE_URL}/transcation/event/group/details/${id}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        );
        
        if (response.data) {
          setEventDetails(response.data.event || response.data);
          const groups = response.data.ticketGroups || response.data.groups || [];
          setTicketGroups(groups);
          // If no ticket groups from group details, try GET transcation/details for Seatics
          if (groups.length === 0) {
            try {
              const detailsRes = await axios.get(
                `${API_BASE_URL}/transcation/details/${id}`,
                { headers: { Authorization: `Bearer ${token}` } }
              );
              if (detailsRes.data?.ticket_groups?.length) {
                setTicketGroups(detailsRes.data.ticket_groups);
              }
            } catch (_) {}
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

  const handleSelectTicket = (ticket) => {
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
      price: selectedTicket.price || selectedTicket.tgPrice,
      qty: quantity,
      ticketData: selectedTicket,
      eventDetails: eventDetails,
    };

    dispatch(addToCart(cartItem));
    Alert.alert('Success', 'Ticket added to cart!', [
      {
        text: 'View Cart',
        onPress: () => navigation.navigate('Checkout', { ticketData: cartItem }),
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
      price: selectedTicket.price || selectedTicket.tgPrice,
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

  const imageUrl = eventDetails.image
    ? `${API_BASE_URLForMedia}${eventDetails.image}`
    : null;

  return (
    <ScrollView style={styles.container}>
      {imageUrl && (
        <Image source={{ uri: imageUrl }} style={styles.eventImage} resizeMode="cover" />
      )}
      
      <View style={styles.content}>
        <Text style={styles.eventTitle}>{eventDetails.name || eventDetails.title}</Text>
        
        {eventDetails.description && (
          <Text style={styles.eventDescription}>{eventDetails.description}</Text>
        )}

        {eventDetails.occurs_at && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Date:</Text>
            <Text style={styles.infoValue}>
              {new Date(eventDetails.occurs_at).toLocaleDateString()}
            </Text>
          </View>
        )}

        {eventDetails.venue && (
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Venue:</Text>
            <Text style={styles.infoValue}>{eventDetails.venue.name || eventDetails.venue}</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Select Tickets</Text>

        {/* Seating plan toggle - only for TEVO events with ticket groups */}
        {ticketGroups.length > 0 && !eventData?._isUserCreated && eventDetails?.venue && (
          <View style={styles.seatPlanToggleRow}>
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
        )}

        {/* Seatics seating plan (WebView) - TEVO events only */}
        {ticketGroups.length > 0 && showSeatPlan && !eventData?._isUserCreated && eventDetails?.venue && (
          <View style={styles.seatPlanContainer}>
            <SeatPlan
              event={eventDetails}
              ticketGroups={ticketGroups}
              onTicketSelect={(tickets) => {
                if (tickets?.length) setSelectedTicket(tickets[0]);
              }}
            />
          </View>
        )}

        {/* TEVO list view: SimpleSeatPlan when "List" is selected */}
        {ticketGroups.length > 0 && !showSeatPlan && !eventData?._isUserCreated && (
          <SimpleSeatPlan
            ticketGroups={ticketGroups}
            onTicketSelect={handleSelectTicket}
            selectedTicketId={selectedTicket?.id}
          />
        )}

        {/* User-created events: ticket list cards */}
        {ticketGroups.length > 0 && eventData?._isUserCreated &&
          ticketGroups.map((ticket, index) => (
            <TouchableOpacity
              key={ticket.id || index}
              style={[
                styles.ticketCard,
                selectedTicket?.id === ticket.id && styles.selectedTicketCard,
              ]}
              onPress={() => handleSelectTicket(ticket)}
            >
              <View style={styles.ticketInfo}>
                <Text style={styles.ticketName}>
                  {ticket.name || ticket.tgCType || ticket.ticketName}
                </Text>
                <Text style={styles.ticketPrice}>
                  ${(ticket.price || ticket.tgPrice || ticket.retail_price || 0).toFixed(2)}
                </Text>
              </View>
              {ticket.available_count !== undefined && (
                <Text style={styles.ticketAvailability}>
                  {ticket.available_count} available
                </Text>
              )}
            </TouchableOpacity>
          ))}

        {ticketGroups.length === 0 && (
          <Text style={styles.noTicketsText}>No tickets available</Text>
        )}

        {selectedTicket && (
          <View style={styles.selectedTicketSection}>
            <Text style={styles.selectedTicketTitle}>Selected Ticket</Text>
            <Text style={styles.selectedTicketName}>
              {selectedTicket.name || selectedTicket.tgCType}
            </Text>
            <Text style={styles.selectedTicketPrice}>
              ${(selectedTicket.price || selectedTicket.tgPrice || 0).toFixed(2)} each
            </Text>
            
            <View style={styles.quantityContainer}>
              <Text style={styles.quantityLabel}>Quantity:</Text>
              <View style={styles.quantityControls}>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Text style={styles.quantityButtonText}>-</Text>
                </TouchableOpacity>
                <Text style={styles.quantityValue}>{quantity}</Text>
                <TouchableOpacity
                  style={styles.quantityButton}
                  onPress={() => setQuantity(quantity + 1)}
                >
                  <Text style={styles.quantityButtonText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>
                ${((selectedTicket.price || selectedTicket.tgPrice || 0) * quantity).toFixed(2)}
              </Text>
            </View>

            <View style={styles.buttonContainer}>
              <TouchableOpacity style={styles.addToCartButton} onPress={handleAddToCart}>
                <Text style={styles.buttonText}>Add to Cart</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.buyNowButton} onPress={handleBuyNow}>
                <Text style={styles.buttonText}>Buy Now</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#232323',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#232323',
  },
  eventImage: {
    width: '100%',
    height: 250,
  },
  content: {
    padding: 20,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  eventDescription: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 20,
    lineHeight: 24,
    fontFamily: fontFamily.unboundedRegular,
  },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 16,
    color: '#8E8E93',
    marginRight: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  infoValue: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 30,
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
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 20,
    marginTop: 20,
  },
  selectedTicketTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  selectedTicketName: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 5,
    fontFamily: fontFamily.unboundedRegular,
  },
  selectedTicketPrice: {
    fontSize: 16,
    color: '#df3331',
    marginBottom: 15,
    fontFamily: fontFamily.unboundedRegular,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  quantityLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginRight: 15,
    fontFamily: fontFamily.unboundedRegular,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    backgroundColor: '#df3331',
    width: 35,
    height: 35,
    borderRadius: 17.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  quantityValue: {
    fontSize: 18,
    color: '#FFFFFF',
    marginHorizontal: 15,
    fontFamily: fontFamily.unboundedRegular,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#232323',
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#df3331',
    fontFamily: fontFamily.unboundedRegular,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  addToCartButton: {
    flex: 1,
    backgroundColor: '#353535',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#df3331',
  },
  buyNowButton: {
    flex: 1,
    backgroundColor: '#df3331',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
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
});

export default EventDetailsScreen;
