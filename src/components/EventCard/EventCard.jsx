import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ImageBackground } from 'react-native';
import { appIcons } from '../../index';
import { fontFamily } from '../../constants/fonts';
import { heightPixel, widthPixel } from '../../utils/dimensions';

const EventCard = ({ item, onPress, userCreated }) => {
  // Handle both user-created events and TEVO events
  // TEVO events are now flat objects with direct properties (not nested in event[0])
  const isUserCreated = userCreated || item._isUserCreated;
  
  // Both TEVO and user-created events now have direct properties
  const eventName = item?.name || 'Event';
  const venueName = item?.venue?.name || '';
  const venueLocation = item?.venue?.location || item?.location || '';
  
  // Format date and time
  const formatDate = (dateString) => {
    if (!dateString) return { day: '', month: '' };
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

  // Both event types have occurs_at_local or occurs_at directly
  const dateString = isUserCreated 
    ? (item?.occurs_at_local || item?.occurs_at || item?.endDate)
    : (item?.occurs_at_local || item?.occurs_at);
  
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
    <ImageBackground source={appIcons.cardBack} style={styles.cardBack}>
      <Image source={appIcons.logo2} style={styles.logo2}/>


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

          {/* Small Triangle - Bottom Right of Red Section */}
        </View>
     

      <View style={styles.bottomSection}>
        {/* Get Tickets Button */}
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

        {/* Time Box */}
        <View style={styles.dateContainer}>
          <Text style={styles.dateDay}>{day}</Text>
          <Text style={styles.dateMonth}>{month}</Text>
        </View>
      
</View>
    </ImageBackground>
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
    // justifyContent: 'center',
    // alignItems: 'center',
    height: '100%',
    width: '100%',
  },
  cardBack: {
    right:18,
    // backgroundColor:"red",
    bottom:10,
    width: '109%',
    height: 280,
    resizeMode: 'contain',
  },
  logo2: {
    right:30,
    // bottom:10,
    top:30,
    alignSelf:'flex-end',
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  redSection: {
    marginTop:70,
    paddingLeft:40,
  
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
    top:heightPixel(220),
    flexDirection: 'row',
    alignItems: 'center',
  },
  getTicketsButton: {
    width:widthPixel(60),
    height:heightPixel(40),
    backgroundColor: '#cd2319',
    borderRadius: 2,
    paddingLeft: 10,
    justifyContent: 'center',
  },
  getTicketsText: {
    textAlign:"left",
    fontSize: 8,
    color: '#FFFFFF',
    fontFamily: fontFamily.piepieRegular,
  },
  timeBoxContainer: {
    marginLeft:5,
    // marginTop:5,
    // bottom:heightPixel(5),
  },
  timeLabel: {
    fontSize: 8,
    color: '#000000',
    fontFamily: fontFamily.piepieRegular,
    // top: 10,
  },
  timeBox: {
    // top: 10,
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
    flexDirection:"row",
    alignItems:"flex-start",
    paddingLeft:35,
    marginTop:15,
  },
  dateContainer: {
    marginLeft:10,
    alignItems: 'flex-end',
    flexDirection:"row",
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
});

export default memo(EventCard);
