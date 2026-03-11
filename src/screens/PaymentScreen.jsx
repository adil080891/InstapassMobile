import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { fontFamily } from '../constants/fonts';

const PaymentScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');

  const handlePayment = () => {
    // Payment processing logic would go here
    Alert.alert('Payment', 'Payment processing would be implemented here', [
      {
        text: 'OK',
        onPress: () => navigation.goBack(),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <Text style={styles.title}>Payment Method</Text>

        <View style={styles.paymentMethods}>
          <TouchableOpacity
            style={[styles.paymentMethod, paymentMethod === 'credit_card' && styles.selected]}
            onPress={() => setPaymentMethod('credit_card')}
          >
            <Text style={styles.paymentMethodText}>Credit Card</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.paymentMethod, paymentMethod === 'paypal' && styles.selected]}
            onPress={() => setPaymentMethod('paypal')}
          >
            <Text style={styles.paymentMethodText}>PayPal</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.paymentMethod, paymentMethod === 'apple_pay' && styles.selected]}
            onPress={() => setPaymentMethod('apple_pay')}
          >
            <Text style={styles.paymentMethodText}>Apple Pay</Text>
          </TouchableOpacity>
        </View>

        {paymentMethod === 'credit_card' && (
          <View style={styles.cardForm}>
            <TextInput
              style={styles.input}
              placeholder="Card Number"
              placeholderTextColor="#8E8E93"
              value={cardNumber}
              onChangeText={setCardNumber}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.input}
              placeholder="Cardholder Name"
              placeholderTextColor="#8E8E93"
              value={cardholderName}
              onChangeText={setCardholderName}
            />
            <View style={styles.row}>
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="MM/YY"
                placeholderTextColor="#8E8E93"
                value={expiryDate}
                onChangeText={setExpiryDate}
              />
              <TextInput
                style={[styles.input, styles.halfInput]}
                placeholder="CVV"
                placeholderTextColor="#8E8E93"
                value={cvv}
                onChangeText={setCvv}
                keyboardType="numeric"
                secureTextEntry
              />
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.payButton} onPress={handlePayment}>
          <Text style={styles.payButtonText}>Complete Payment</Text>
        </TouchableOpacity>
      </ScrollView>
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
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 20,
    fontFamily: fontFamily.unboundedRegular,
  },
  paymentMethods: {
    marginBottom: 20,
  },
  paymentMethod: {
    backgroundColor: '#353535',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selected: {
    borderColor: '#df3331',
  },
  paymentMethodText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  cardForm: {
    marginBottom: 20,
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
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfInput: {
    flex: 1,
  },
  payButton: {
    backgroundColor: '#df3331',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default PaymentScreen;
