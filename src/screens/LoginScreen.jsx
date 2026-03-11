import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Image, Animated, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch } from '../store/hooks';
import { userLogin } from '../store/slices/userSlice';
import { AuthContext } from '../../App';
import LogoSvg from '../components/Header/LogoSvg';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { signIn } = React.useContext(AuthContext);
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

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }
    setLoading(true);
    try {
      const result = await dispatch(userLogin({ email, password })).unwrap();
      if (result && result.Token) {
        await signIn(result.Token);
        Alert.alert('Success', result.message || 'Login successful');
      } else {
        Alert.alert('Error', result?.message || 'Login failed');
      }
    } catch (error) {
      console.log('Login error:', error);
      Alert.alert('Error', error?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={styles.container}>
        <Animated.View style={[styles.loginBox, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <LogoSvg width={150} height={150} style={styles.logo} />
          {/* <Text style={styles.catchyLine}>Your Gateway to Unforgettable Events</Text> */}
          <Text style={styles.title}>Login to your account</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            placeholderTextColor="white"
          />
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholderTextColor="white"
          />
          <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Login'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.link}>Dont have an account? Signup</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles.link}>Forgot Password?</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000', // Updated background
    padding: 5,
  },
  loginBox: {
    width: '90%',
    maxWidth: 550,
    backgroundColor: '#353535',
    shadowColor: '#df333185', // Updated shadow color
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 15,
    elevation: 10, // for Android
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
  catchyLine: {
    fontSize: 18,
    color: '#df3331',
    textAlign: 'center',
    marginBottom: 20,
    fontFamily: 'Unbounded-Regular',
    fontStyle: 'italic',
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
    backgroundColor: '#df3331', // Updated red color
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
    color: '#df3331', // Updated red color
    marginTop: 15,
    fontFamily: 'Unbounded-Regular',
  },
});

export default LoginScreen;