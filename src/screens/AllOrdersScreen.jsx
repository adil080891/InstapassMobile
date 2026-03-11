import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
  Linking,
  PermissionsAndroid,
} from 'react-native';
import RNBlobUtil from 'react-native-blob-util';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { getUserOrders, printOrder } from '../store/slices/userOrdersSlice';
import { fontFamily } from '../constants/fonts';
import moment from 'moment';
import ScreenHeader from '../components/Header/ScreenHeader';
import { isConsole } from '../constants/strings';

const AllOrdersScreen = ({ navigation }) => {
  const dispatch = useAppDispatch();
  const { userOrders, isLoading } = useAppSelector(state => state.order);
  const [isIndex, setIsIndex] = useState(-1);

  useEffect(() => {
    dispatch(getUserOrders());
  }, []);

  const handleDownloadInvoice = async (orderId, itemId) => {
    try {
      const response = await dispatch(printOrder({ orderId, itemId })).unwrap();
      isConsole(response, 'response=========>');

      const base64Pdf = response?.file;
      if (!base64Pdf) {
        Alert.alert('Error', response?.message || 'No invoice file received');
        return;
      }

      const fs = RNBlobUtil.fs;
      // Android: save to External Storage > Documents (/storage/emulated/0/Documents). iOS: app Documents (Files app).
      let baseDir;
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage permission',
            message: 'InstaPass needs access to save invoices to Documents.',
            buttonNeutral: 'Ask Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );
        // if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
        //   Alert.alert(
        //     'Permission needed',
        //     'Storage permission is required to save the invoice to Documents.',
        //   );
        //   return;
        // }
        baseDir = '/storage/emulated/0/Documents';
        try {
          await fs.mkdir(baseDir);
        } catch (e) {
          // folder may already exist
        }
      } else {
        baseDir = fs.dirs.DocumentDir;
      }
      const filename = `InstaPass_Invoice_${orderId}.pdf`;
      let filePath = `${baseDir}/${filename}`;
      isConsole(filePath, 'filePath=========>');
      try {
        await fs.writeFile(filePath, base64Pdf, 'base64');
      } catch (writeErr) {
        if (Platform.OS === 'android') {
          const fallbackDir = `${fs.dirs.LegacyDownloadDir}/Documents`;
          try {
            await fs.mkdir(fallbackDir);
            filePath = `${fallbackDir}/${filename}`;
            await fs.writeFile(filePath, base64Pdf, 'base64');
          } catch (fallbackErr) {
            Alert.alert(
              'Error',
              'Could not save to Documents. Try opening with app.',
            );
            return;
          }
        } else {
          throw writeErr;
        }
      }

      const openWithSystem = () => {
        if (Platform.OS === 'android') {
          RNBlobUtil.android.actionViewIntent(filePath, 'application/pdf');
        } else {
          RNBlobUtil.ios.openDocument(filePath);
        }
      };

      const openInBrowser = () => {
        if (Platform.OS === 'android') {
          // Open PDF directly in browser using data URL
          const dataUrl = `data:application/pdf;base64,${base64Pdf}`;
          Linking.openURL(dataUrl).catch(err => {
            isConsole(err, 'Browser open error');
            Alert.alert(
              'Error',
              'Could not open in browser. Try "Open with App" instead.',
            );
          });
        } else {
          RNBlobUtil.ios
            .openDocument(filePath)
            .catch(() => Alert.alert('Error', 'Could not open file'));
        }
      };

      const viewInApp = () => {
        navigation.navigate('PdfViewer', {
          base64Pdf: base64Pdf,
          filename: filename,
        });
      };

      Alert.alert('Success', `Invoice saved to Documents.\n${filename}`, [
        { text: 'OK' },
        { text: 'Open', onPress: viewInApp },
        // { text: 'Open with App', onPress: openWithSystem },
      ]);
    } catch (error) {
      Alert.alert('Error', error?.message || 'Failed to download invoice');
    }
  };

  if (isLoading && userOrders.length === 0) {
    return (
      <View style={styles.wrapper}>
        <ScreenHeader title="My Tickets" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#df3331" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <ScreenHeader title="My Tickets" />
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
      >
        {userOrders.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tickets found</Text>
            <Text style={styles.emptySubtext}>
              Your purchased tickets will appear here
            </Text>
          </View>
        ) : (
          <View style={styles.ordersContainer}>
            {userOrders.map((order, index) => (
              <View key={index} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <Text style={styles.orderId}>
                    Order #{order.invoice_Id || order.order_Id}
                  </Text>
                  <Text style={styles.orderDate}>
                    {moment(order.createdAt).format('D MMM YYYY h:mm A')}
                  </Text>
                </View>

                <View style={styles.orderDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Ticket Type:</Text>
                    <Text style={styles.detailValue}>
                      {order.type || 'N/A'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Total Tickets:</Text>
                    <Text style={styles.detailValue}>
                      {order.items?.[0]?.splits ||
                        order.items?.[0]?.qty ||
                        'N/A'}
                    </Text>
                  </View>

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Total Amount:</Text>
                    <Text style={styles.detailValue}>
                      ${order.totalAmount || '0.00'}
                    </Text>
                  </View>

                  {order.discount > 0 && (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Discount:</Text>
                      <Text style={styles.detailValue}>
                        ${order.discount || '0.00'}
                      </Text>
                    </View>
                  )}

                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Payment Method:</Text>
                    <Text style={styles.detailValue}>
                      {order.payments || 'N/A'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.downloadButton}
                  onPress={() => {
                    setIsIndex(index);
                    handleDownloadInvoice(
                      order.order_Id,
                      order.items?.[0]?.ticket_group_id ||
                        order.items?.[0]?.item_id,
                    );
                  }}
                  disabled={isLoading}
                >
                  {isLoading && isIndex === index ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.downloadButtonText}>Get Invoice</Text>
                  )}
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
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
  },
  scrollContent: {
    paddingBottom: 24,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#232323',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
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
  ordersContainer: {
    padding: 20,
  },
  orderCard: {
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  orderHeader: {
    // flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#232323',
  },
  orderId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#df3331',
    fontFamily: fontFamily.unboundedRegular,
  },
  orderDate: {
    fontSize: 12,
    color: '#8E8E93',
    fontFamily: fontFamily.unboundedRegular,
  },
  orderDetails: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  detailLabel: {
    fontSize: 14,
    color: '#8E8E93',
    fontFamily: fontFamily.unboundedRegular,
  },
  detailValue: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  downloadButton: {
    backgroundColor: '#df3331',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  downloadButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default AllOrdersScreen;
