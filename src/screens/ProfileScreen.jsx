import React, { useEffect } from 'react';
import { View, ScrollView, StyleSheet, Text, TouchableOpacity, Image, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../../App';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { logoutUser, tokenVerify } from '../store/slices/userSlice';
import { getUserOrders } from '../store/slices/userOrdersSlice';
import { fontFamily } from '../constants/fonts';
import { isConsole } from '../constants/strings';
import { API_BASE_URLForMediaLocal } from '../config/api';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const { signOut } = React.useContext(AuthContext);
  const { user, isLoading } = useAppSelector((state) => state.user);
  const { userOrders } = useAppSelector((state) => state.order);

  useEffect(() => {
    // dispatch(tokenVerify());
    dispatch(getUserOrders());
  }, [dispatch]);

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await dispatch(logoutUser());
          await signOut();
        },
      },
    ]);
  };

  // Match web AccountDetails: ApiMediaURL + "/" + user?.Avatar; fallback to no_image_user
  const userImage = user?.Avatar
    ? { uri: `${API_BASE_URLForMediaLocal}/uploads/${user.Avatar}` }
    : require('../../assets/no_image_user.png');

  return (
    console.log(userImage, 'userImage=========>'),
    <View style={styles.container}>
      <ScrollView style={styles.scrollView} contentContainerStyle={styles.contentContainer}>
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarContainer}>
            <Image source={userImage} style={styles.avatar} resizeMode="cover" />
          </View>
          <Text style={styles.userName}>
            {user?.firstName && user?.lastName
              ? `${user.firstName} ${user.lastName}`
              : user?.name || 'User Name'}
          </Text>
          <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
        </View>

        {/* Profile Options */}
        <View style={styles.optionsContainer}>
          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate('AccountDetails')}
          >
            <Text style={styles.optionText}>Account Details</Text>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate('AllOrders')}
          >
            <Text style={styles.optionText}>My Tickets ({userOrders.length})</Text>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate('UserAddress')}
          >
            <Text style={styles.optionText}>My Addresses</Text>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate('About')}
          >
            <Text style={styles.optionText}>About Us</Text>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate('Terms')}
          >
            <Text style={styles.optionText}>Terms & Conditions</Text>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={styles.optionItem}
            onPress={() => navigation.navigate('PrivacyPolicy')}
          >
            <Text style={styles.optionText}>Privacy Policy</Text>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Logout</Text>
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
  },
  contentContainer: {
    paddingBottom: 20,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#353535',
  },
  avatarContainer: {
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 3,
    borderColor: '#df3331',
  },
  userName: {
    fontSize: 24,
    color: '#FFFFFF',
    fontWeight: 'bold',
    marginBottom: 5,
    fontFamily: 'Unbounded-Regular',
  },
  userEmail: {
    fontSize: 16,
    color: '#8E8E93',
    fontFamily: 'Unbounded-Regular',
  },
  optionsContainer: {
    marginTop: 20,
  },
  optionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#353535',
  },
  optionText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  optionArrow: {
    fontSize: 24,
    color: '#8E8E93',
  },
  logoutButton: {
    marginTop: 30,
    marginHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#df3331',
    borderRadius: 10,
    alignItems: 'center',
  },
  logoutText: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: 'Unbounded-Regular',
  },
});

export default ProfileScreen;
