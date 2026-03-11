import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import BottomTabNavigator from './BottomTabNavigator';
import AIChatScreen from '../screens/AIChatScreen';
import EventDetailsScreen from '../screens/EventDetailsScreen';
import CheckoutScreen from '../screens/CheckoutScreen';
import CategoryScreen from '../screens/CategoryScreen';
import TicketsScreen from '../screens/TicketsScreen';
import AboutScreen from '../screens/AboutScreen';
import TermsScreen from '../screens/TermsScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import NewsFeedsScreen from '../screens/NewsFeedsScreen';
import PaymentScreen from '../screens/PaymentScreen';
import AllOrdersScreen from '../screens/AllOrdersScreen';
import AccountDetailsScreen from '../screens/AccountDetailsScreen';
import UserAddressScreen from '../screens/UserAddressScreen';
import DownloadInvoiceScreen from '../screens/DownloadInvoiceScreen';
import CarouselDetailScreen from '../screens/CarouselDetailScreen';
import PdfViewerScreen from '../screens/PdfViewerScreen';

const Stack = createStackNavigator();

const AppStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="MainTabs" component={BottomTabNavigator} />
      <Stack.Screen 
        name="AIChat" 
        component={AIChatScreen}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen 
        name="EventDetails" 
        component={EventDetailsScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="Checkout" 
        component={CheckoutScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="Category" 
        component={CategoryScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="Tickets" 
        component={TicketsScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="About" 
        component={AboutScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="Terms" 
        component={TermsScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="PrivacyPolicy" 
        component={PrivacyPolicyScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="NewsFeeds" 
        component={NewsFeedsScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="Payment" 
        component={PaymentScreen}
        options={{ presentation: 'modal' }}
      />
      <Stack.Screen 
        name="AllOrders" 
        component={AllOrdersScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="AccountDetails" 
        component={AccountDetailsScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="UserAddress" 
        component={UserAddressScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="DownloadInvoice" 
        component={DownloadInvoiceScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="CarouselDetail" 
        component={CarouselDetailScreen}
        options={{ presentation: 'card' }}
      />
      <Stack.Screen 
        name="PdfViewer" 
        component={PdfViewerScreen}
        options={{ presentation: 'card' }}
      />
    </Stack.Navigator>
  );
};

export default AppStack;
