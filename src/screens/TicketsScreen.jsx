import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useAppSelector } from '../store/hooks';
import { fontFamily } from '../constants/fonts';
import ScreenHeader from '../components/Header/ScreenHeader';

const TicketsScreen = () => {
  const { userOrders } = useAppSelector((state) => state.order);

  return (
    <View style={styles.wrapper}>
      <ScreenHeader title="My Tickets" />
      {/* <View style={styles.container}>
      {userOrders.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No tickets found</Text>
          <Text style={styles.emptySubtext}>Your purchased tickets will appear here</Text>
        </View>
      ) : (
        <Text style={styles.comingSoon}>Ticket list coming soon</Text>
      )}
      </View> */}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#232323',
  },
  container: {
    flex: 1,
    backgroundColor: '#232323',
    padding: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    fontFamily: fontFamily.unboundedRegular,
  },
  comingSoon: {
    fontSize: 16,
    color: '#8E8E93',
    textAlign: 'center',
    marginTop: 50,
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default TicketsScreen;
