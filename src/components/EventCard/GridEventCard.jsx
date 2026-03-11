import React, { memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  ImageBackground,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { fontFamily } from '../../constants/fonts';
import { appIcons } from '../../index';
import API_BASE_URL, { API_BASE_URLForMedia } from '../../config/api';
import { heightPixel } from '../../utils/dimensions';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_MARGIN = 15;
const CARD_WIDTH = (SCREEN_WIDTH - CARD_MARGIN * 4) / 2;

const GridEventCard = ({ item, onPress, userCreated }) => {
  const isUserCreated = userCreated || item._isUserCreated;

  // Both TEVO and user-created events now have direct properties
  const eventName = item?.name || 'Event';
  const venueName = item?.venue?.name || '';
  const venueLocation = item?.venue?.location || item?.location || '';

  // Format date
  const formatDate = dateString => {
    if (!dateString) return { day: '', month: '', year: '' };
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    const year = date.getFullYear();
    return { day: day.toString(), month, year: year.toString() };
  };

  const formatTime = dateString => {
    if (!dateString) return '10:00 PM';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Get date string
  const dateString = isUserCreated
    ? item?.occurs_at_local || item?.occurs_at || item?.endDate
    : item?.occurs_at_local || item?.occurs_at;

  const { day, month, year } = formatDate(dateString);
  const eventTime = formatTime(dateString);

  // Get image URL
  const getImageUrl = () => {
    if (isUserCreated && item?.image) {
      return `${API_BASE_URLForMedia}/uploads/${item.image}`;
    }
    // For TEVO events, you might need to adjust this based on your API
    return null;
  };

  const imageUrl = getImageUrl();

  const handlePress = () => {
    if (onPress) {
      onPress(item);
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.8}
    >
      {imageUrl ? (
        /* Card with Image */
        <>
          {/* Image Section */}
          <View style={styles.imageContainer}>
            <Image source={{ uri: imageUrl }} style={styles.eventImage} />

            {/* Date Badge */}
            <View style={styles.dateBadge}>
              <Text style={styles.dateDay}>{day}</Text>
              <Text style={styles.dateMonth}>{month}</Text>
            </View>
          </View>

          {/* Content Section */}
          <View style={styles.contentContainer}>
            {/* Event Name */}
            <Text style={styles.eventName} numberOfLines={2}>
              {eventName}
            </Text>

            {/* Time */}
            <View style={styles.timeRow}>
              <Text style={styles.timeIcon}>🕒</Text>
              <Text style={styles.eventTime} numberOfLines={1}>
                {eventTime}
              </Text>
            </View>

            {/* Location */}
            <View style={styles.locationRow}>
              <Text style={styles.locationIcon}>📍</Text>
              <Text style={styles.eventLocation} numberOfLines={1}>
                {venueLocation || venueName || 'Location TBA'}
              </Text>
            </View>

            {/* User Created Badge */}
            {isUserCreated && (
              <View style={styles.userBadge}>
                <Text style={styles.userBadgeText}>User Event</Text>
              </View>
            )}
          </View>
        </>
      ) : (
        /* Card without Image - EventCard Style */
        <ImageBackground
          source={appIcons.cardBack}
          style={styles.cardBackStyle}
        >
          <Image source={appIcons.logo2} style={styles.logo2Style} />

          <View style={styles.eventCardContent}>
            {/* Event Name */}
            <Text style={styles.eventCardName} numberOfLines={2}>
              {eventName}
            </Text>

            {/* Time */}
            <Text style={styles.eventCardTime}>{eventTime}</Text>

            {/* Location */}
            <Text style={styles.eventCardLocation} numberOfLines={1}>
              LIVE IN - {venueLocation || venueName || 'LOCATION'}
            </Text>
          </View>

          <View style={styles.eventCardBottom}>
            {/* Get Tickets Button */}
            <View style={styles.eventCardButtonRow}>
              <View style={styles.getTicketsBtn}>
                <Text style={styles.getTicketsText}>Get</Text>
                <Text style={styles.getTicketsText}>Tickets</Text>
              </View>

              <View style={styles.timeBoxContainer}>
                <Text style={styles.timeLabel}>Time</Text>
                <View style={styles.timeBox}>
                  <Text style={styles.timeBoxText}>{eventTime}</Text>
                </View>
              </View>
            </View>

            {/* Date */}
            <View style={styles.dateContainerEventCard}>
              <Text style={styles.dateDayEventCard}>{day}</Text>
              <Text style={styles.dateMonthEventCard}>{month}</Text>
            </View>
          </View>

          {/* User Created Badge */}
          {isUserCreated && (
            <View style={styles.userBadgeEventCard}>
              <Text style={styles.userBadgeText}>User Event</Text>
            </View>
          )}
        </ImageBackground>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 15,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  // Styles for card WITH image
  imageContainer: {
    width: '100%',
    height: CARD_WIDTH * 0.75,
    position: 'relative',
  },
  eventImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  dateBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: '#df3331',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
    minWidth: 50,
  },
  dateDay: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedBold,
    lineHeight: 20,
  },
  dateMonth: {
    fontSize: 10,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
    textTransform: 'uppercase',
  },
  contentContainer: {
    padding: 12,
    backgroundColor: '#2A2A2A',
  },
  eventName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedBold,
    marginBottom: 8,
    minHeight: 36,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  timeIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  eventTime: {
    fontSize: 11,
    color: '#CCCCCC',
    fontFamily: fontFamily.unboundedRegular,
    flex: 1,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  eventLocation: {
    fontSize: 11,
    color: '#CCCCCC',
    fontFamily: fontFamily.unboundedRegular,
    flex: 1,
  },
  userBadge: {
    backgroundColor: '#353535',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  userBadgeText: {
    fontSize: 9,
    color: '#df3331',
    fontFamily: fontFamily.unboundedBold,
    textTransform: 'uppercase',
  },
  // Styles for card WITHOUT image - EventCard Style
  cardBackStyle: {
    width: '100%',
    height: CARD_WIDTH * 1.35,
    resizeMode: 'cover',
    paddingTop: 15,
  },
  logo2Style: {
    position: 'absolute',
    top: 20,
    right: 15,
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  eventCardContent: {
    marginTop: 50,
    paddingLeft: 25,
    paddingRight: 15,
  },
  eventCardName: {
    fontSize: 13,
    color: '#FFFFFF',
    fontFamily: fontFamily.piepieRegular,
    marginBottom: 4,
  },
  eventCardTime: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedMedium,
    marginBottom: 6,
  },
  eventCardLocation: {
    fontSize: 9,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedMedium,
    textTransform: 'uppercase',
  },
  eventCardBottom: {
    position: 'absolute',
    bottom: 15,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
  },
  eventCardButtonRow: {
    // marginTop: -10,
    // backgroundColor: 'red',f
    flexDirection: 'row',
    alignItems: 'flex-start',
    // marginBottom: 15,
    // flex: 1,
  },
  getTicketsBtn: {
    width: 50,
    height: 30,
    backgroundColor: '#cd2319',
    borderRadius: 2,
    paddingLeft: 8,
    justifyContent: 'center',
  },
  getTicketsText: {
    textAlign: 'left',
    fontSize: 7,
    color: '#FFFFFF',
    fontFamily: fontFamily.piepieRegular,
  },
  timeBoxContainer: {
    // backgroundColor: 'red',
    marginLeft: 5,
  },
  timeLabel: {
    fontSize: 7,
    color: '#000000',
    fontFamily: fontFamily.piepieRegular,
  },
  timeBox: {
    backgroundColor: '#000000',
    borderRadius: 3,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  timeBoxText: {
    fontSize: 7,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedBold,
  },
  dateContainerEventCard: {
    // marginTop: heightPixel(50),
    top: 10,
    // marginLeft: 10,
    alignItems: 'flex-end',
    flexDirection: 'row',
    // backgroundColor: 'red',
  },
  dateDayEventCard: {
    fontSize: 11,
    color: '#000000',
    fontFamily: fontFamily.unboundedBold,
    lineHeight: 14,
  },
  dateMonthEventCard: {
    marginTop: 2,
    // backgroundColor: 'red',
    fontSize: 11,
    color: '#000000',
    fontFamily: fontFamily.unboundedBold,
    marginLeft: 2,
  },
  userBadgeEventCard: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: 'rgba(53, 53, 53, 0.9)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
});

export default memo(GridEventCard);
