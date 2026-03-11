import React, { useEffect, useState, createContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { StripeProvider } from '@stripe/stripe-react-native';
import { store } from './src/store/store';
import { STRIPE_PUBLISHABLE_KEY } from './src/config/api';
import AuthStack from './src/navigation/AuthStack';
import AppStack from './src/navigation/AppStack';
import { tokenVerify } from './src/store/slices/userSlice';

// Create Auth Context to manage authentication state
export const AuthContext = createContext();

function AppContent() {
  const dispatch = useDispatch();
  const [isLoading, setIsLoading] = useState(true);
  const [userToken, setUserToken] = useState(null);
  const { isAuthenticated } = useSelector((state) => state.user);

  useEffect(() => {
    const bootstrapAsync = async () => {
      try {
        const token = await AsyncStorage.getItem('instapass_user_token');
        if (token) {
          setUserToken(token);
          // Verify token with backend
          await dispatch(tokenVerify());
        }
      } catch (e) {
        console.error('Error checking token:', e);
      } finally {
        setIsLoading(false);
      }
    };

    bootstrapAsync();
  }, []);

  useEffect(() => {
    // Update token state based on Redux authentication state
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem('instapass_user_token');
      setUserToken(isAuthenticated && token ? token : null);
    };
    checkAuth();
  }, [isAuthenticated]);

  const authContext = {
    signIn: async (token) => {
      try {
        await AsyncStorage.setItem('token', token);
        await AsyncStorage.setItem('instapass_user_token', token);
        setUserToken(token);
      } catch (e) {
        console.error('Error saving token:', e);
      }
    },
    signOut: async () => {
      try {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('instapass_user_token');
        setUserToken(null);
      } catch (e) {
        console.error('Error removing token:', e);
      }
    },
  };

  if (isLoading) {
    return null; // Or a loading screen
  }

  return (
    <StripeProvider publishableKey={STRIPE_PUBLISHABLE_KEY}>
      <AuthContext.Provider value={authContext}>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <NavigationContainer>
            {userToken ? <AppStack /> : <AuthStack />}
          </NavigationContainer>
        </GestureHandlerRootView>
      </AuthContext.Provider>
    </StripeProvider>
  );
}

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;