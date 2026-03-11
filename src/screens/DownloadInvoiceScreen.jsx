import React, { useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { printOrder } from '../store/slices/userOrdersSlice';
import { fontFamily } from '../constants/fonts';

const DownloadInvoiceScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector((state) => state.order);
  const { orderId, itemId } = route.params || {};

  useEffect(() => {
    if (orderId && itemId) {
      handleDownload();
    }
  }, []);

  const handleDownload = async () => {
    if (!orderId || !itemId) {
      Alert.alert('Error', 'Missing order or item information');
      return;
    }

    try {
      await dispatch(printOrder({ orderId, itemId })).unwrap();
      Alert.alert('Success', 'Invoice downloaded successfully');
    } catch (error) {
      Alert.alert('Error', error?.message || 'Failed to download invoice');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Download Invoice</Text>
        <Text style={styles.subtitle}>
          {isLoading ? 'Downloading invoice...' : 'Invoice ready for download'}
        </Text>

        {isLoading ? (
          <ActivityIndicator size="large" color="#df3331" style={styles.loader} />
        ) : (
          <TouchableOpacity style={styles.downloadButton} onPress={handleDownload}>
            <Text style={styles.downloadButtonText}>Download Again</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#232323',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 30,
    textAlign: 'center',
    fontFamily: fontFamily.unboundedRegular,
  },
  loader: {
    marginVertical: 30,
  },
  downloadButton: {
    backgroundColor: '#df3331',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginBottom: 20,
  },
  downloadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  backButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  backButtonText: {
    color: '#df3331',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default DownloadInvoiceScreen;
