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
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { userSignUp } from '../store/slices/userSlice';
import { fontFamily } from '../constants/fonts';
import LogoSvg from '../components/Header/LogoSvg';

const SignupScreen = () => {
  const [firstName, setFirstName] = useState('test4');
  const [lastName, setLastName] = useState('t4');
  const [phoneNumber, setPhoneNumber] = useState('123445657');
  const [email, setEmail] = useState('test4@gmail.com');
  const [password, setPassword] = useState('12345678');
  const [imageUri, setImageUri] = useState(null);
  const [image, setImage] = useState(null);

  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { isLoading } = useAppSelector(state => state.user);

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

  const selectImage = () => {
    launchImageLibrary({ mediaType: 'photo' }, response => {
      if (response.didCancel) return;
      if (response.errorMessage) {
        Alert.alert('Error', response.errorMessage);
        return;
      }
      if (response.assets?.[0]) {
        const asset = response.assets[0];
        setImageUri(asset.uri);
        setImage({
          uri: asset.uri,
          type: asset.type || 'image/jpeg',
          name: asset.fileName || `photo_${Date.now()}.jpg`,
        });
      }
    });
  };

  const handleSignup = async () => {
    if (!firstName?.trim()) {
      Alert.alert('Error', 'Please enter your first name bro');
      return;
    }
    if (!lastName?.trim()) {
      Alert.alert('Error', 'Please enter your last name');
      return;
    }
    if (!phoneNumber?.trim()) {
      Alert.alert('Error', 'Please enter your mobile number');
      return;
    }
    if (!email?.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }
    if (!password?.trim()) {
      Alert.alert('Error', 'Please enter your password');
      return;
    }

    const formData = new FormData();
    formData.append('firstName', firstName.trim());
    formData.append('lastName', lastName.trim());
    formData.append('phoneNumber', phoneNumber.trim());
    formData.append('email', email.trim().toLowerCase());
    formData.append('password', password);
    if (image?.uri) {
      formData.append('file', {
        uri: image.uri,
        type: image.type || 'image/jpeg',
        name: image.name || 'photo.jpg',
      });
    }

    try {
      await dispatch(userSignUp(formData)).unwrap();
      Alert.alert('Success', 'Account created successfully');
      navigation.replace('Login');
    } catch (err) {
      const message =
        typeof err === 'string' ? err : err?.message || 'Signup failed';
      console.log(message, 'message=========>');
      Alert.alert('Error', message);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Animated.View
          style={[
            styles.loginBox,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] },
          ]}
        >
          <LogoSvg width={150} height={150} style={styles.logo} />
          <Text style={styles.title}>Create an account</Text>

          <TextInput
            style={styles.input}
            placeholder="Enter your first name"
            placeholderTextColor="#8E8E93"
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            autoCorrect={false}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter your last name"
            placeholderTextColor="#8E8E93"
            value={lastName}
            onChangeText={setLastName}
            autoCapitalize="words"
            autoCorrect={false}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter your email address"
            placeholderTextColor="#8E8E93"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            placeholderTextColor="#8E8E93"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder="Enter your mobile number"
            placeholderTextColor="#8E8E93"
            value={phoneNumber}
            onChangeText={setPhoneNumber}
            keyboardType="phone-pad"
          />

          <TouchableOpacity style={styles.button} onPress={selectImage}>
            <Text style={styles.buttonText}>
              {imageUri ? 'Change Image' : 'Select Profile Image'}
            </Text>
          </TouchableOpacity>
          {imageUri && (
            <Image
              source={{ uri: imageUri }}
              style={styles.imagePreview}
              resizeMode="cover"
            />
          )}

          <TouchableOpacity
            style={styles.button}
            onPress={handleSignup}
            disabled={isLoading}
          >
            <Text style={styles.buttonText}>
              {isLoading ? 'Please wait...' : 'Sign Up'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.link}>Have an account? Login</Text>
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
    color: 'white',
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
  imagePreview: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignSelf: 'center',
    marginVertical: 5,
  },
  link: {
    color: '#df3331', // Updated red color
    marginTop: 15,
    fontFamily: 'Unbounded-Regular',
  },
});

export default SignupScreen;
