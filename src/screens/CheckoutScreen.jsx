import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  createOrder,
  createUserCreatedOrder,
} from '../store/slices/userOrdersSlice';
import { applyCoupon, removeCouponCode } from '../store/slices/couponCodeSlice';
import { fontFamily } from '../constants/fonts';
import API_BASE_URL from '../config/api';
import { isConsole } from '../constants/strings';
import BraintreeDropIn from '@xbenjii/react-native-braintree-dropin-ui';
import { usePaymentSheet } from '@stripe/stripe-react-native';

const CheckoutScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useAppDispatch();
  const { cartData } = useAppSelector(state => state.cart);
  const { user } = useAppSelector(state => state.user);
  const { singleCouponCode, couponLoading } = useAppSelector(
    state => state.couponcode,
  );
  const { isLoading: isOrderLoading, isOrderCompleted } = useAppSelector(
    state => state.order,
  );

  const [couponCode, setCouponCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [error, setError] = useState('');
  const [taxLoading, setTaxLoading] = useState(true);
  const [paymentDetails, setPaymentDetails] = useState(null); // Tax data from API (like web PaymentDetails)
  const [paymentInfo, setPaymentInfo] = useState({
    email: user?.email || '',
    fname: user?.firstName || '',
    lname: user?.lastName || '',
    address: 'P.O. Box 12345',
    country: 'United States',
    city: 'New York',
    zip: '10001',
    state: 'NY',
    phoneNumber: user?.phoneNumber || '',
    address_id: '',
  });

  const routeData = route.params || {};
  const ticketData = routeData.ticketData || cartData[0] || {};
  const eventData = routeData.eventData || {};
  const { initPaymentSheet, presentPaymentSheet } = usePaymentSheet();

  // Check if this is a user-created event (match web)
  const isUserCreatedEvent =
    eventData?._isUserCreated || ticketData?.id?.toString().length > 10;

  // Sync payment info with user (like web useEffect [user])
  useEffect(() => {
    setPaymentInfo(prev => ({
      ...prev,
      email: user?.email || prev.email,
      fname: user?.firstName || prev.fname,
      lname: user?.lastName || prev.lname,
      phoneNumber: user?.phoneNumber || prev.phoneNumber,
    }));
  }, [user?.email, user?.firstName, user?.lastName, user?.phoneNumber]);

  // Fetch tax on mount (like web handleTax) and remove coupon
  useEffect(() => {
    let cancelled = false;
    const fetchTax = async () => {
      setError('');
      if (isUserCreatedEvent) {
        // Mock tax for user-created events (no TEVO ticket group)
        const price = ticketData?.price ?? ticketData?.retail_price ?? 0;
        const qty = ticketData?.qty ?? 1;
        setPaymentDetails({
          retail: {
            price: price * qty,
            tax: 0,
            total: price * qty,
          },
          wholesale: { service_fee: 0, tax: 0 },
        });
        setTaxLoading(false);
      } else {
        try {
          const res = await axios.post(`${API_BASE_URL}/transcation/tax`, {
            ticket_group_id: ticketData?.id,
            quantity: ticketData?.qty ?? 1,
            price: ticketData?.retail_price ?? ticketData?.price ?? 0,
          });
          if (!cancelled) {
            setPaymentDetails(res.data);
          }
        } catch (err) {
          if (!cancelled) {
            setError(
              err.response?.data?.error ||
                err.response?.data?.message ||
                'Failed to load tax',
            );
          }
        } finally {
          if (!cancelled) setTaxLoading(false);
        }
      }
      dispatch(removeCouponCode());
    };
    fetchTax();
    return () => {
      cancelled = true;
    };
  }, [
    ticketData?.id,
    ticketData?.qty,
    ticketData?.price,
    ticketData?.ticketData?.retail_price,
    isUserCreatedEvent,
  ]);

  useEffect(() => {
    if (isOrderCompleted) {
      Alert.alert('Success', 'Order placed successfully!', [
        {
          text: 'OK',
          onPress: () => {
            navigation.navigate('Profile');
          },
        },
      ]);
    }
  }, [isOrderCompleted]);

  const calculateTotal = () => {
    const qty = ticketData?.qty ?? 1;
    const price = ticketData?.retail_price ?? ticketData?.price ?? 0;
    const subtotal = price * qty;
    const serviceFee =
      paymentDetails?.wholesale?.service_fee ??
      ticketData?.ticketData?.service_fee ??
      0;
    const tax =
      paymentDetails?.wholesale?.tax ??
      paymentDetails?.retail?.tax ??
      subtotal * 0.1;
    const discount = singleCouponCode?.discount ?? singleCouponCode?.value ?? 0;
    const isPercent = singleCouponCode?.percentage ?? true;
    const discountAmount = isPercent
      ? (subtotal + serviceFee) * (Number(discount) / 100)
      : Math.min(Number(discount) || 0, subtotal + serviceFee);
    const total = subtotal + serviceFee + tax - discountAmount;
    return { subtotal, serviceFee, tax, discountAmount, total };
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      Alert.alert('Error', 'Please enter a coupon code');
      return;
    }
    const spend = paymentDetails?.retail?.total ?? calculateTotal().total;
    await dispatch(applyCoupon({ couponCode, spend }));
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCouponCode());
    setCouponCode('');
  };

  const createTevoClient = async () => {
    if (!user?.email || !user?.clientId) {
      try {
        const response = await fetch(`${API_BASE_URL}/user/tevo/client`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: paymentInfo.email,
            firstName: paymentInfo.fname,
            lastName: paymentInfo.lname,
          }),
        });

        const tevoClientData = await response.json();

        if (response.status === 400 || response.status === 500) {
          setError('Error occurred while creating TEVO Client');
          Alert.alert('Error', 'Error occurred while creating TEVO Client');
          return null;
        }

        // Save in AsyncStorage
        await AsyncStorage.setItem(
          'client_id',
          tevoClientData?.client_id || '',
        );
        await AsyncStorage.setItem(
          'emailAddressId',
          tevoClientData?.emailAddressId || '',
        );

        return tevoClientData?.client_id;
      } catch (error) {
        console.error('TEVO Client Error:', error);
        Alert.alert('Error', 'Failed to create TEVO client');
        return null;
      }
    }
    return user?.clientId;
  };

  // placeOrder: match web Checkout.jsx placeOrder(payemtResult) flow
  const placeOrder = async payemtResult => {
    setError('');

    if (!paymentDetails && !isUserCreatedEvent) {
      setError('Tax data is still loading. Please wait.');
      return;
    }

    // 1. Save user/guest address (like web)
    if (user?.email) {
      const key = `userAddress_${user._id}`;
      const payload = {
        address: paymentInfo.address,
        country: paymentInfo.country,
        city: paymentInfo.city,
        state: paymentInfo.state,
        zip: paymentInfo.zip,
        firstName: paymentInfo.fname,
        lastName: paymentInfo.lname,
        email: paymentInfo.email,
        phoneNumber: paymentInfo.phoneNumber,
        userId: user._id,
      };
      await AsyncStorage.setItem(key, JSON.stringify(payload));
    } else {
      const key = 'guestAddress';
      const payload = {
        address: paymentInfo.address,
        country: paymentInfo.country,
        city: paymentInfo.city,
        state: paymentInfo.state,
        zip: paymentInfo.zip,
        firstName: paymentInfo.fname,
        lastName: paymentInfo.lname,
        email: paymentInfo.email,
        phoneNumber: paymentInfo.phoneNumber,
        userId: null,
      };
      await AsyncStorage.setItem(key, JSON.stringify(payload));
    }

    const offline = !user?.email;
    const discountStr = singleCouponCode?.value
      ? singleCouponCode?.percentage
        ? `${singleCouponCode?.value}%`
        : `${singleCouponCode?.value}$`
      : '0';

    const paymentData = {
      payemtResult: payemtResult || {
        paymentMethod: paymentMethod,
        payment_method_nonce: null,
        paymentType: ticketData?.ticketData?.format ?? 'Flash_seats',
      },
      wholesale_price: ticketData?.ticketData?.wholesale_price,
      service_fee: paymentDetails?.wholesale?.service_fee ?? 0,
      tax: paymentDetails?.wholesale?.tax ?? paymentDetails?.retail?.tax ?? 0,
      promo_code: (singleCouponCode?.code || singleCouponCode?.promoCode) ?? '',
      phoneNumber: user?.email ? user?.phoneNumber : paymentInfo?.phoneNumber,
      address: {
        address: paymentInfo?.address,
        country: paymentInfo?.country,
        city: paymentInfo?.city,
        zip: paymentInfo?.zip,
        state: paymentInfo?.state,
        address_id: paymentInfo?.address_id,
      },
    };

    if (isUserCreatedEvent) {
      const eventInfo = Array.isArray(eventData) ? eventData[0] : eventData;
      const orderPayload = {
        ticketData: {
          ...ticketData,
          name: ticketData?.ticketData?.name || 'Ticket',
          retail_price:
            ticketData?.ticketData?.retail_price ?? ticketData?.price,
          qty: ticketData?.qty ?? 1,
        },
        paymentInfo,
        taxDetails: paymentDetails,
        paymentData,
        couponValue: discountStr,
        eventData: {
          id: ticketData?.id,
          name: eventInfo?.name || 'User Created Event',
          type: 'user-created',
          eventName: eventInfo?.name,
          eventDate: eventInfo?.occurs_at || eventInfo?.occurs_at_local,
          venue: eventInfo?.venue?.location || eventInfo?.venue?.name || null,
        },
      };
      const result = await dispatch(createUserCreatedOrder(orderPayload));
      if (createUserCreatedOrder.fulfilled.match(result)) {
        const { orderId, itemId } = result.payload || {};
        if (orderId != null && itemId != null) {
          navigation.navigate('DownloadInvoice', { orderId, itemId });
        } else {
          navigation.navigate('Profile');
        }
      } else if (createUserCreatedOrder.rejected.match(result)) {
        setError(result.payload?.message || result.payload || 'Order failed');
        Alert.alert('Error', result.payload?.message || 'Order failed');
      }
      return;
    }

    // TEVO flow: CreateOrder (mirrors web Events.js CreateOrder - TEVO create then save to our DB)
    const clientId = await createTevoClient();
    const emailAddressId =
      user?.emailAddressId ||
      (await AsyncStorage.getItem('emailAddressId')) ||
      '';
    if (!clientId && !user?.clientId) {
      return;
    }

    const eventId =
      route.params?.eventId ??
      ticketData?.ticketData?.eventId ??
      ticketData?.ticketData?.id;
    const result = await dispatch(
      createOrder({
        id: ticketData?.id,
        qty: ticketData?.qty ?? 1,
        price: ticketData?.ticketData?.retail_price ?? ticketData?.price,
        type: ticketData?.ticketData?.format ?? 'Flash_seats',
        item_id: ticketData?.ticketData?.id,
        client_id: clientId || user?.clientId,
        email_address_id: emailAddressId,
        offline,
        userName: paymentInfo.fname + ' ' + paymentInfo.lname,
        email: paymentInfo.email,
        lname: paymentInfo.lname,
        tax_signature: paymentDetails?.tax_signature ?? '',
        paymentData,
        discount: discountStr,
      }),
    );

    if (createOrder.rejected.match(result)) {
      const errMsg =
        result.payload?.message || result.payload || 'Order failed';
      setError(errMsg);
      Alert.alert('Error', errMsg);
      return;
    }

    await AsyncStorage.removeItem('client_id');
    await AsyncStorage.removeItem('emailAddressId');
    navigation.navigate('Profile');
  };

  const handlePlaceOrder = async () => {
    setError('');

    if (!paymentInfo.fname || !paymentInfo.lname || !paymentInfo.email) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    if (
      !paymentInfo.address ||
      !paymentInfo.country ||
      !paymentInfo.city ||
      !paymentInfo.zip ||
      !paymentInfo.state
    ) {
      Alert.alert('Error', 'Please fill in all address fields');
      return;
    }
    if (!paymentInfo.phoneNumber) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(paymentInfo.email)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }
    if (!isUserCreatedEvent && !paymentDetails) {
      Alert.alert('Error', 'Tax is still loading. Please wait.');
      return;
    }

    // Stripe flow (user-created events only): create PaymentIntent, show Payment Sheet, then place order
    if (paymentMethod === 'stripe' && isUserCreatedEvent) {
      try {
        const { total: totalAmount } = calculateTotal();
        let finalAmount = totalAmount;
        if (singleCouponCode?.value) {
          if (singleCouponCode?.percentage) {
            finalAmount =
              totalAmount - (singleCouponCode.value * totalAmount) / 100;
          } else {
            finalAmount = Math.max(totalAmount - singleCouponCode.value, 0);
          }
        }
        if (finalAmount <= 0) {
          Alert.alert('Error', 'Invalid payment amount');
          return;
        }
        const token = await AsyncStorage.getItem('instapass_user_token');
        const res = await fetch(
          `${API_BASE_URL}/payment/create-payment-intent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              token: token || '',
            },
            body: JSON.stringify({
              amount: finalAmount,
              currency: 'usd',
              metadata: {
                userId: user?._id || 'guest',
                email: user?.email || paymentInfo?.email || '',
              },
            }),
          },
        );
        const data = await res.json();
        if (res.status === 400 || res.status === 500 || !data?.clientSecret) {
          setError(data?.message || 'Failed to create payment');
          Alert.alert('Error', data?.message || 'Failed to create payment');
          return;
        }
        await initPaymentSheet({
          paymentIntentClientSecret: data.clientSecret,
          merchantDisplayName: 'InstaPass',
        });
        const { error: sheetError } = await presentPaymentSheet();
        if (sheetError) {
          setError(sheetError.message || 'Payment failed');
          Alert.alert('Error', sheetError.message || 'Payment failed');
          return;
        }
        await placeOrder({
          payment_intent_id: data.paymentIntentId,
          paymentType: 'credit_card',
          paymentMethod: 'StripeCard',
          status: 'succeeded',
        });
      } catch (err) {
        const msg = err?.message || err?.toString?.() || 'Payment failed';
        setError(msg);
        Alert.alert('Error', msg);
      }
      return;
    }

    // Braintree Credit Card flow (TEVO events only): get client token, show Drop-in, then place order with nonce
    if (paymentMethod === 'credit_card' && !isUserCreatedEvent) {
      try {
        const clientId = await createTevoClient();
        if (!clientId && !user?.clientId) {
          return;
        }
        const token = await AsyncStorage.getItem('instapass_user_token');
        const res = await fetch(
          `${API_BASE_URL}/payment/generateClient/${
            clientId || user?.clientId
          }`,
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              token: token || 'offline',
            },
          },
        );
        const data = await res.json();
        if (res.status === 400 || res.status === 500 || !data?.clientToken) {
          setError(data?.message || 'Failed to load payment');
          Alert.alert('Error', data?.message || 'Failed to load payment');
          return;
        }
        const orderTotal = calculateTotal().total.toFixed(2);
        const result = await BraintreeDropIn.show({
          clientToken: data.clientToken,
          orderTotal: String(orderTotal),
          currencyCode: 'USD',
          countryCode: 'US',
          merchantName: 'InstaPass',
          cardDisabled: false,
          vaultManager: false,
          googlePay: false,
          applePay: false,
          payPal: false,
          darkTheme: true,
        });
        await placeOrder({
          payment_method_nonce: result.nonce,
          paymentType: result.type || 'credit_card',
          paymentMethod: 'BraintreeCard',
        });
      } catch (err) {
        if (err?.code === 'USER_CANCELLATION') {
          return;
        }
        const msg = err?.message || err?.toString?.() || 'Payment failed';
        setError(msg);
        Alert.alert('Error', msg);
      }
      return;
    }

    await placeOrder(null);
  };

  const { subtotal, serviceFee, tax, discountAmount, total } = calculateTotal();

  return (
    isConsole(isUserCreatedEvent, 'isUserCreatedEvent=========>'),
    (
      <View style={styles.container}>
        <ScrollView style={styles.scrollView}>
          {/* Error Display */}
          {error && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>❌ Error: {error}</Text>
            </View>
          )}

          {/* Event Name */}
          <View style={styles.section}>
            <Text style={styles.eventTitle}>
              {ticketData?.ticketData?.name ||
                eventData?.name ||
                'Event Ticket'}
            </Text>
          </View>

          {/* Payment Info Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Information</Text>
            <TextInput
              style={styles.input}
              placeholder="First Name *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.fname}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, fname: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Last Name *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.lname}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, lname: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Email *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.email}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, email: text })
              }
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInput
              style={styles.input}
              placeholder="Phone Number *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.phoneNumber}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, phoneNumber: text })
              }
              keyboardType="phone-pad"
            />
            <TextInput
              style={styles.input}
              placeholder="Address *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.address}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, address: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="City *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.city}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, city: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="State *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.state}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, state: text })
              }
            />
            <TextInput
              style={styles.input}
              placeholder="Zip Code *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.zip}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, zip: text })
              }
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Country *"
              placeholderTextColor="#8E8E93"
              value={paymentInfo.country}
              onChangeText={text =>
                setPaymentInfo({ ...paymentInfo, country: text })
              }
            />
          </View>

          {/* Payment Method Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Payment Method</Text>
            <View style={styles.paymentMethodsContainer}>
              {!isUserCreatedEvent && (
                <TouchableOpacity
                  style={[
                    styles.paymentMethodButton,
                    paymentMethod === 'credit_card' &&
                      styles.paymentMethodActive,
                  ]}
                  onPress={() => setPaymentMethod('credit_card')}
                >
                  <Text
                    style={[
                      styles.paymentMethodText,
                      paymentMethod === 'credit_card' &&
                        styles.paymentMethodTextActive,
                    ]}
                  >
                    💳 Credit Card
                  </Text>
                </TouchableOpacity>
              )}
              {isUserCreatedEvent && (
                <TouchableOpacity
                  style={[
                    styles.paymentMethodButton,
                    paymentMethod === 'stripe' && styles.paymentMethodActive,
                  ]}
                  onPress={() => setPaymentMethod('stripe')}
                >
                  <Text
                    style={[
                      styles.paymentMethodText,
                      paymentMethod === 'stripe' &&
                        styles.paymentMethodTextActive,
                    ]}
                  >
                    💳 Stripe
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[
                  styles.paymentMethodButton,
                  paymentMethod === 'paypal' && styles.paymentMethodActive,
                ]}
                onPress={() => setPaymentMethod('paypal')}
              >
                <Text
                  style={[
                    styles.paymentMethodText,
                    paymentMethod === 'paypal' &&
                      styles.paymentMethodTextActive,
                  ]}
                >
                  💰 PayPal
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.paymentMethodButton,
                  paymentMethod === 'apple_pay' && styles.paymentMethodActive,
                ]}
                onPress={() => setPaymentMethod('apple_pay')}
              >
                <Text
                  style={[
                    styles.paymentMethodText,
                    paymentMethod === 'apple_pay' &&
                      styles.paymentMethodTextActive,
                  ]}
                >
                  🍎 Apple Pay
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.paymentMethodButton,
                  paymentMethod === 'google_pay' && styles.paymentMethodActive,
                ]}
                onPress={() => setPaymentMethod('google_pay')}
              >
                <Text
                  style={[
                    styles.paymentMethodText,
                    paymentMethod === 'google_pay' &&
                      styles.paymentMethodTextActive,
                  ]}
                >
                  🔵 Google Pay
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Coupon Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Coupon Code</Text>
            <View style={styles.couponContainer}>
              <TextInput
                style={styles.couponInput}
                placeholder="Enter coupon code"
                placeholderTextColor="#8E8E93"
                value={couponCode}
                onChangeText={setCouponCode}
                editable={
                  !(singleCouponCode?.code || singleCouponCode?.promoCode)
                }
              />
              {singleCouponCode?.code || singleCouponCode?.promoCode ? (
                <TouchableOpacity
                  style={styles.removeCouponButton}
                  onPress={handleRemoveCoupon}
                >
                  <Text style={styles.removeCouponText}>Remove</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={styles.applyCouponButton}
                  onPress={handleApplyCoupon}
                  disabled={couponLoading}
                >
                  {couponLoading ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.applyCouponText}>Apply</Text>
                  )}
                </TouchableOpacity>
              )}
            </View>
            {(singleCouponCode?.code || singleCouponCode?.promoCode) && (
              <Text style={styles.couponApplied}>
                Coupon Applied:{' '}
                {singleCouponCode?.code || singleCouponCode?.promoCode} (
                {singleCouponCode?.percentage
                  ? `${singleCouponCode?.value}%`
                  : `$${singleCouponCode?.value}`}{' '}
                off)
              </Text>
            )}
          </View>

          {/* Order Summary */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Order Summary</Text>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal:</Text>
              <Text style={styles.summaryValue}>${subtotal.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Service Fee:</Text>
              <Text style={styles.summaryValue}>${serviceFee.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tax:</Text>
              <Text style={styles.summaryValue}>${tax.toFixed(2)}</Text>
            </View>
            {discountAmount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Discount:</Text>
                <Text style={styles.summaryValue}>
                  -${discountAmount.toFixed(2)}
                </Text>
              </View>
            )}
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>
          </View>
        </ScrollView>

        {/* Place Order Button */}
        <View style={styles.footer}>
          {taxLoading && !isUserCreatedEvent && (
            <Text style={styles.taxLoadingText}>Loading tax...</Text>
          )}
          <TouchableOpacity
            style={[
              styles.placeOrderButton,
              (isOrderLoading || (taxLoading && !isUserCreatedEvent)) &&
                styles.placeOrderButtonDisabled,
            ]}
            onPress={handlePlaceOrder}
            disabled={isOrderLoading || (taxLoading && !isUserCreatedEvent)}
          >
            {isOrderLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.placeOrderText}>Place Order</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    )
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
  errorContainer: {
    backgroundColor: '#dc3545',
    padding: 15,
    margin: 20,
    marginBottom: 0,
    borderRadius: 8,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: fontFamily.unboundedRegular,
  },
  eventTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#353535',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 15,
    fontFamily: fontFamily.unboundedRegular,
  },
  input: {
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 15,
    color: '#FFFFFF',
    marginBottom: 10,
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  paymentMethodsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  paymentMethodButton: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: '#353535',
    padding: 15,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#353535',
    alignItems: 'center',
  },
  paymentMethodActive: {
    borderColor: '#df3331',
    backgroundColor: '#df333120',
  },
  paymentMethodText: {
    color: '#8E8E93',
    fontSize: 14,
    fontFamily: fontFamily.unboundedRegular,
  },
  paymentMethodTextActive: {
    color: '#df3331',
    fontWeight: 'bold',
  },
  couponContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  couponInput: {
    flex: 1,
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  applyCouponButton: {
    backgroundColor: '#df3331',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    justifyContent: 'center',
  },
  applyCouponText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  removeCouponButton: {
    backgroundColor: '#8E8E93',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 8,
    justifyContent: 'center',
  },
  removeCouponText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  couponApplied: {
    color: '#4CAF50',
    marginTop: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    color: '#8E8E93',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  totalRow: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#353535',
  },
  totalLabel: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  totalValue: {
    color: '#df3331',
    fontSize: 20,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#353535',
    backgroundColor: '#232323',
  },
  placeOrderButton: {
    backgroundColor: '#df3331',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  placeOrderButtonDisabled: {
    opacity: 0.6,
  },
  taxLoadingText: {
    color: '#8E8E93',
    fontSize: 14,
    marginBottom: 8,
    fontFamily: fontFamily.unboundedRegular,
  },
  placeOrderText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default CheckoutScreen;
