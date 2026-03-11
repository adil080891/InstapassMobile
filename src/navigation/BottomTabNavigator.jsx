import React from 'react';
import { Text, View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import HomeScreen from '../screens/HomeScreen';
import AllEventsScreen from '../screens/AllEventsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { fontFamily } from '../constants/fonts';

const Tab = createBottomTabNavigator();

// App theme
const THEME = {
  background: '#232323',
  surface: '#1C1C1E',
  accent: '#DF3331',
  accentMuted: 'rgba(223, 51, 49, 0.85)',
  textPrimary: '#FFFFFF',
  textInactive: '#8E8E93',
  border: '#353535',
};

const TabIcon = ({ label, focused }) => {
  const icons = { Home: '🏠', Events: '📅', Profile: '👤' };
  return (
    <View style={styles.iconWrap}>
      <Text style={[styles.iconText, focused && styles.iconTextActive]}>
        {icons[label] || '•'}
      </Text>
    </View>
  );
};

const BottomTabNavigator = () => {
  const insets = useSafeAreaInsets();
  const tabBarHeight = 72 + (Platform.OS === 'ios' ? insets.bottom : 20);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: THEME.accent,
        tabBarInactiveTintColor: THEME.textInactive,
        tabBarStyle: {
          backgroundColor: THEME.background,
          borderTopWidth: 1,
          borderTopColor: THEME.border,
          paddingTop: 12,
          paddingBottom: Platform.OS === 'ios' ? insets.bottom : 12,
          height: tabBarHeight,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: {
          fontFamily: fontFamily.unboundedRegular,
          fontSize: 11,
          textTransform: 'none',
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
        tabBarShowLabel: true,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ focused }) => <TabIcon label="Home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="AllEvents"
        component={AllEventsScreen}
        options={{
          tabBarLabel: 'Events',
          tabBarIcon: ({ focused }) => <TabIcon label="Events" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ focused }) => <TabIcon label="Profile" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 18,
    color: THEME.textInactive,
  },
  iconTextActive: {
    color: THEME.accent,
  },
});

export default BottomTabNavigator;
