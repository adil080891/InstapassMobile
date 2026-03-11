import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../../App';
import LogoSvg from '../components/Header/LogoSvg';

const SplashScreen = () => {
  const navigation = useNavigation();
  const { signIn } = React.useContext(AuthContext);

  useEffect(() => {
    const checkTokenAndNavigate = async () => {
      try {
        const token = await AsyncStorage.getItem('token');
        
        // Wait a bit for splash screen display
        setTimeout(() => {
          if (token) {
            // Token exists, trigger App.js to switch to AppStack by calling signIn
            // This will update the userToken state in App.js and show AppStack with Dashboard
            signIn(token);
          } else {
            // No token, navigate to Login
            navigation.replace('Login');
          }
        }, 2000); // 2 seconds
      } catch (e) {
        console.error('Error checking token:', e);
        setTimeout(() => {
          navigation.replace('Login');
        }, 2000);
      }
    };

    checkTokenAndNavigate();
  }, [navigation, signIn]);

  return (
    <View style={styles.container}>
      <LogoSvg width={200} height={200} style={styles.logo} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000', // color3
  },
  logo: {
    width: 200,
    height: 200,
  },
});

export default SplashScreen;