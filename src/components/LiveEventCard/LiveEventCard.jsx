import React, { memo, useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ImageBackground } from 'react-native';
import { appIcons } from '../../index';
import { fontFamily } from '../../constants/fonts';
import { heightPixel, widthPixel } from '../../utils/dimensions';

const LiveEventCard = ({ item, onPress }) => {
  const [isEventLive, setIsEventLive] = useState(false);
  
  // Handle both flat TEVO events and nested format
  const eventData = item?.event?.[0] || item;
  const eventName = eventData?.name || 'Event';
  const venueName = eventData?.venue?.name || '';
  const venueLocation = eventData?.venue?.location || '';
  
  // Check if event is currently live and update in real-time
  useEffect(() => {
    const checkIfLive = () => {
      if (!eventData?.occurs_at_local) {
        setIsEventLive(false);
        return;
      }

      const now = new Date();
      const eventStart = new Date(eventData.occurs_at_local);
      
      // Check if event is today
      const isToday = 
        eventStart.getDate() === now.getDate() &&
        eventStart.getMonth() === now.getMonth() &&
        eventStart.getFullYear() === now.getFullYear();

      if (!isToday) {
        setIsEventLive(false);
        return;
      }

      // Check if current time is after event start time
      const hasStarted = now >= eventStart;

      // Calculate end time (default 3 hours duration if not provided)
      const eventEnd = new Date(eventStart);
      const durationHours = eventData.duration || 3; // Default 3 hours if duration not available
      eventEnd.setHours(eventEnd.getHours() + durationHours);

      // Check if current time is before event end time
      const hasNotEnded = now <= eventEnd;

      setIsEventLive(hasStarted && hasNotEnded);
    };

    // Check immediately
    checkIfLive();

    // Update every minute to check if event becomes live or ends
    const interval = setInterval(checkIfLive, 60000);

    return () => clearInterval(interval);
  }, [eventData]);
  
  // Get image from seating chart
  const imageUrl = eventData?.configuration?.seating_chart?.large || 
                   eventData?.configuration?.seating_chart?.medium || 
                   null;
  
  // Format date and time
  const formatDate = (dateString) => {
    if (!dateString) return { day: '', month: '' };
    
    // Parse date string directly to avoid timezone conversion issues
    // Extract date parts from ISO string (YYYY-MM-DDTHH:mm:ss±HH:mm)
    const dateMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (dateMatch) {
      const [, year, month, day] = dateMatch;
      // Create date object using local time (not UTC conversion)
      const date = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
      const dayNum = date.getDate();
      const monthName = date.toLocaleString('default', { month: 'short' });
      return { day: dayNum.toString(), month: monthName };
    }
    
    // Fallback to original method if regex doesn't match
    const date = new Date(dateString);
    const day = date.getDate();
    const month = date.toLocaleString('default', { month: 'short' });
    return { day: day.toString(), month };
  };

  const formatTime = (dateString) => {
    if (!dateString) return '10:00 PM';
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  // Handle both flat TEVO events and nested format
  const dateString = eventData?.occurs_at_local || eventData?.occurs_at;
  const { day, month } = formatDate(dateString);
  const eventTime = formatTime(dateString);

  const handlePress = () => {
    if (onPress) {
      onPress(item);
    }
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <View style={styles.cardContainer}>
        {imageUrl ? (
          <ImageBackground 
            // source={{ uri: imageUrl }} 
            source={appIcons.cardBack} 
            style={styles.cardBack}
            imageStyle={styles.cardBackImage}
          >
            <Image source={appIcons.logo2} style={styles.logo2}/>
            
            {/* LIVE Badge - Only show if event is currently live */}
            {isEventLive && (
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            )}

            <View style={styles.redSection}>
              {/* Event Name */}
              <Text style={styles.eventName} numberOfLines={2}>
                {eventName}
              </Text>
              
              {/* Time */}
              <Text style={styles.eventTime}>{eventTime}</Text>
              
              {/* Location */}
              <Text style={styles.eventLocation}>
                LIVE IN - {venueLocation || venueName || 'LOCATION'}
              </Text>
            </View>

            <View style={styles.bottomSection}>
              {/* Get Tickets Button */}
              <View style={styles.bottomRow}>
                <TouchableOpacity onPress={handlePress} style={styles.getTicketsButton}>
                  <Text style={styles.getTicketsText}>Get</Text>
                  <Text style={styles.getTicketsText}>Tickets</Text>
                </TouchableOpacity>
                <View style={styles.timeBoxContainer}>
                  <Text style={styles.timeLabel}>Time</Text>
                  <View style={styles.timeBox}>
                    {(() => {
                      let mainTime = eventTime;
                      let ampm = '';

                      // Try to split eventTime to get AM/PM
                      if (eventTime) {
                        const match = eventTime.match(/\s*(\d{1,2}:\d{2})\s*([APMapm]{2,})?/);
                        if (match) {
                          mainTime = match[1];
                          ampm = match[2] ? match[2].toUpperCase() : '';
                        }
                      }

                      return (
                        <>
                          <Text style={styles.timeBoxText}>{mainTime}</Text>
                          {!!ampm && (
                            <Text style={[styles.timeBoxText, { alignSelf:"center", fontSize: 8, lineHeight: 13 }]}>{ampm}</Text>
                          )}
                        </>
                      );
                    })()}
                  </View>
                </View>
              </View>

              {/* Date Display */}
              <View style={styles.dateContainer}>
                <Text style={styles.dateDay}>{day}</Text>
                <Text style={styles.dateMonth}>{month}</Text>
              </View>
            </View>
          </ImageBackground>
        ) : (
          <ImageBackground source={appIcons.cardBack} style={styles.cardBack}>
            <Image source={appIcons.logo2} style={styles.logo2}/>
            
            {/* LIVE Badge - Only show if event is currently live */}
            {isEventLive && (
              <View style={styles.liveBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.liveText}>LIVE</Text>
              </View>
            )}

            <View style={styles.redSection}>
              <Text style={styles.eventName} numberOfLines={2}>
                {eventName}
              </Text>
              <Text style={styles.eventTime}>{eventTime}</Text>
              <Text style={styles.eventLocation}>
                LIVE IN - {venueLocation || venueName || 'LOCATION'}
              </Text>
            </View>

            <View style={styles.bottomSection}>
              <View style={styles.bottomRow}>
                <TouchableOpacity style={styles.getTicketsButton}>
                  <Text style={styles.getTicketsText}>Get</Text>
                  <Text style={styles.getTicketsText}>Tickets</Text>
                </TouchableOpacity>
                <View style={styles.timeBoxContainer}>
                  <Text style={styles.timeLabel}>Time</Text>
                  <View style={styles.timeBox}>
                    {(() => {
                      let mainTime = eventTime;
                      let ampm = '';

                      if (eventTime) {
                        const match = eventTime.match(/\s*(\d{1,2}:\d{2})\s*([APMapm]{2,})?/);
                        if (match) {
                          mainTime = match[1];
                          ampm = match[2] ? match[2].toUpperCase() : '';
                        }
                      }

                      return (
                        <>
                          <Text style={styles.timeBoxText}>{mainTime}</Text>
                          {!!ampm && (
                            <Text style={[styles.timeBoxText, { alignSelf:"center", fontSize: 8, lineHeight: 13 }]}>{ampm}</Text>
                          )}
                        </>
                      );
                    })()}
                  </View>
                </View>
              </View>

              <View style={styles.dateContainer}>
                <Text style={styles.dateDay}>{day}</Text>
                <Text style={styles.dateMonth}>{month}</Text>
              </View>
            </View>
          </ImageBackground>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 200,
    height: 270,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  cardContainer: {
    height: '100%',
    width: '100%',
  },
  cardBack: {
    right: 18,
    bottom: 10,
    width: '109%',
    height: 280,
    resizeMode: 'contain',
  },
  cardBackImage: {
    borderRadius: 18,
    resizeMode: 'cover',
  },
  logo2: {
    right: 30,
    top: 30,
    alignSelf: 'flex-end',
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  redSection: {
    marginTop: 70,
    paddingLeft: 40,
  },
  eventName: {
    fontSize: 15,
    color: '#FFFFFF',
    fontFamily: fontFamily.piepieRegular,
  },
  eventTime: {
    fontSize: 15,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedMedium,
    marginBottom: 8,
  },
  eventLocation: {
    fontSize: 10,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedMedium,
    textTransform: 'uppercase',
  },
  bottomSection: {
    position: 'absolute',
    top: heightPixel(220),
    flexDirection: 'row',
    alignItems: 'center',
  },
  getTicketsButton: {
    width: widthPixel(60),
    height: heightPixel(40),
    backgroundColor: '#cd2319',
    borderRadius: 5,
    paddingLeft: 10,
    justifyContent: 'center',
  },
  getTicketsText: {
    textAlign: "left",
    fontSize: 8,
    color: '#FFFFFF',
    fontFamily: fontFamily.piepieRegular,
  },
  timeBoxContainer: {
    marginLeft: 5,
  },
  timeLabel: {
    fontSize: 8,
    color: '#000000',
    fontFamily: fontFamily.piepieRegular,
  },
  timeBox: {
    backgroundColor: '#000000',
    borderRadius: 3,
    paddingHorizontal: 10,
    paddingVertical: 2,
  },
  timeBoxText: {
    fontSize: 8,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedBold,
  },
  bottomRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    paddingLeft: 35,
    marginTop: 15,
  },
  dateContainer: {
    marginLeft: 10,
    alignItems: 'flex-end',
    flexDirection: "row",
  },
  dateDay: {
    fontSize: 13,
    color: '#000000',
    fontFamily: 'Unbounded-Bold',
    lineHeight: 52,
  },
  dateMonth: {
    fontSize: 13,
    color: '#000000',
    fontFamily: 'Unbounded-Bold',
    textAlign: 'right',
  },
  liveBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#df3331',
    marginRight: 6,
  },
  liveText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#df3331',
    fontFamily: fontFamily.unboundedBold,
  },
});

export default memo(LiveEventCard);
