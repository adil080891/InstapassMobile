import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
  Image,
  Animated,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import axios from 'axios';
import { useNavigation } from '@react-navigation/native';
import API_BASE_URL from '../config/api';
import LogoSvg from '../components/Header/LogoSvg';

const ForgotPasswordScreen = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isOtpVerify, setIsOtpVerify] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(300)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1000,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const handleSubmit = async () => {
    if (!isOtpVerify) {
      // Validate email
      if (!email) {
        Alert.alert('Error', 'Please enter your email');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        Alert.alert('Error', 'Please enter a valid email address');
        return;
      }

      setLoading(true);
      try {
        const response = await axios.post(
          `${API_BASE_URL}/user/forgot/OTP/send`,
          { email },
        );
        if (response.data.success) {
          Alert.alert(
            'Success',
            response.data.message || 'OTP sent to your email',
          );
          setIsOtpVerify(true);
        } else {
          Alert.alert('Error', response.data.message || 'Failed to send OTP');
        }
      } catch (error) {
        console.error('Forgot Password Error:', error);
        Alert.alert(
          'Error',
          error.response?.data?.message ||
            'Failed to send OTP. Please try again.',
        );
      } finally {
        setLoading(false);
      }
    } else {
      // Validate OTP and password
      if (!otp) {
        Alert.alert('Error', 'Please enter your OTP');
        return;
      }
      if (!password) {
        Alert.alert('Error', 'Please enter your new password');
        return;
      }
      if (password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters long');
        return;
      }
      if (confirmPassword && password !== confirmPassword) {
        Alert.alert('Error', 'Passwords do not match');
        return;
      }

      setLoading(true);
      try {
        const response = await axios.post(
          `${API_BASE_URL}/user/resetpassword`,
          { OTP: otp, NewPassword: password },
        );
        if (response.data.success) {
          Alert.alert(
            'Success',
            response.data.message || 'Password reset successful',
            [
              {
                text: 'OK',
                onPress: () => navigation.replace('Login'),
              },
            ],
          );
        } else {
          Alert.alert(
            'Error',
            response.data.message || 'Failed to reset password',
          );
        }
      } catch (error) {
        console.error('Reset Password Error:', error);
        Alert.alert(
          'Error',
          error.response?.data?.message ||
            'Failed to reset password. Please try again.',
        );
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <Animated.View
          style={[
            styles.loginBox,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <LogoSvg width={150} height={150} style={styles.logo} />
          <Text style={styles.title}>Forgot Password</Text>

          {!isOtpVerify ? (
            <>
              <Text style={styles.subtitle}>
                Enter your email address to receive an OTP
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your email address"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
                placeholderTextColor="#999"
              />
            </>
          ) : (
            <>
              <Text style={styles.subtitle}>Enter the OTP sent to {email}</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your OTP"
                value={otp}
                onChangeText={setOtp}
                keyboardType="numeric"
                maxLength={6}
                editable={!loading}
                placeholderTextColor="#999"
              />
              <TextInput
                style={styles.input}
                placeholder="Enter your new password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                editable={!loading}
                placeholderTextColor="#999"
              />
              <TextInput
                style={styles.input}
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                editable={!loading}
                placeholderTextColor="#999"
              />
            </>
          )}

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            <Text style={styles.buttonText}>
              {loading
                ? 'Loading...'
                : isOtpVerify
                ? 'Update Password'
                : 'Get OTP'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Back to Login</Text>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
    padding: 5,
  },
  loginBox: {
    width: '90%',
    maxWidth: 550,
    backgroundColor: '#353535',
    shadowColor: '#df333185',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10,
    borderRadius: 10,
    padding: 10,
  },
  logo: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
    alignSelf: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 26,
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'Unbounded-Regular',
  },
  input: {
    width: '100%',
    paddingVertical: 10,
    fontSize: 16,
    color: '#f5f5f5',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'white',
    backgroundColor: 'transparent',
    fontFamily: 'Unbounded-Regular',
  },
  button: {
    width: '100%',
    padding: 15,
    backgroundColor: '#df3331',
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontFamily: 'Unbounded-Regular',
  },
  link: {
    color: '#df3331',
    marginTop: 15,
    fontFamily: 'Unbounded-Regular',
  },
});

export default ForgotPasswordScreen;
