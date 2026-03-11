import React, { useEffect, useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { listAddress, createAddress } from '../store/slices/userSlice';
import { fontFamily } from '../constants/fonts';
import ScreenHeader from '../components/Header/ScreenHeader';

const UserAddressScreen = () => {
  const dispatch = useAppDispatch();
  const { userAddress, isLoading } = useAppSelector((state) => state.user);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    FullName: '',
    Country: '',
    City: '',
    State: '',
    ZipCode: '',
    email: '',
    phoneNumber: '',
  });

  useEffect(() => {
    dispatch(listAddress());
  }, []);

  const handleCreateAddress = async () => {
    if (
      !formData.name ||
      !formData.FullName ||
      !formData.Country ||
      !formData.City ||
      !formData.State ||
      !formData.ZipCode ||
      !formData.email
    ) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      await dispatch(createAddress(formData)).unwrap();
      Alert.alert('Success', 'Address created successfully');
      setShowModal(false);
      setFormData({
        name: '',
        FullName: '',
        Country: '',
        City: '',
        State: '',
        ZipCode: '',
        email: '',
        phoneNumber: '',
      });
      dispatch(listAddress());
    } catch (error) {
      Alert.alert('Error', error?.message || 'Failed to create address');
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Your Addresses"
        rightComponent={
          <TouchableOpacity
            style={styles.headerAddButton}
            onPress={() => setShowModal(true)}
            activeOpacity={0.7}
          >
            <Text style={styles.headerAddButtonText}>+ Add New</Text>
          </TouchableOpacity>
        }
      />
      <ScrollView style={styles.scrollView}>
        {userAddress.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No addresses found</Text>
            <Text style={styles.emptySubtext}>Add your first address to get started</Text>
          </View>
        ) : (
          <View style={styles.addressesContainer}>
            {userAddress.map((address, index) => (
              <View key={index} style={styles.addressCard}>
                <Text style={styles.addressName}>{address.name || 'Address'}</Text>
                <Text style={styles.addressFullName}>{address.FullName}</Text>
                <Text style={styles.addressDetails}>
                  {address.City}, {address.State} {address.ZipCode}
                </Text>
                <Text style={styles.addressDetails}>{address.Country}</Text>
                {address.email && <Text style={styles.addressEmail}>{address.email}</Text>}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Create Address Modal */}
      <Modal visible={showModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Address</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollView}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Address Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                  placeholder="e.g., Home, Office"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Full Name *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.FullName}
                  onChangeText={(text) => setFormData({ ...formData, FullName: text })}
                  placeholder="Full Name"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Email *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  placeholder="Email"
                  placeholderTextColor="#8E8E93"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Phone Number</Text>
                <TextInput
                  style={styles.input}
                  value={formData.phoneNumber}
                  onChangeText={(text) => setFormData({ ...formData, phoneNumber: text })}
                  placeholder="Phone Number"
                  placeholderTextColor="#8E8E93"
                  keyboardType="phone-pad"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Country *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.Country}
                  onChangeText={(text) => setFormData({ ...formData, Country: text })}
                  placeholder="Country"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>City *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.City}
                  onChangeText={(text) => setFormData({ ...formData, City: text })}
                  placeholder="City"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>State *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.State}
                  onChangeText={(text) => setFormData({ ...formData, State: text })}
                  placeholder="State"
                  placeholderTextColor="#8E8E93"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Zip Code *</Text>
                <TextInput
                  style={styles.input}
                  value={formData.ZipCode}
                  onChangeText={(text) => setFormData({ ...formData, ZipCode: text })}
                  placeholder="Zip Code"
                  placeholderTextColor="#8E8E93"
                  keyboardType="numeric"
                />
              </View>

              <TouchableOpacity
                style={[styles.saveButton, isLoading && styles.disabledButton]}
                onPress={handleCreateAddress}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveButtonText}>Save Address</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#232323',
  },
  headerAddButton: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
  },
  headerAddButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    fontFamily: fontFamily.unboundedRegular,
  },
  scrollView: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#FFFFFF',
    marginBottom: 10,
    fontFamily: fontFamily.unboundedRegular,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    fontFamily: fontFamily.unboundedRegular,
  },
  addressesContainer: {
    padding: 20,
  },
  addressCard: {
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
  },
  addressName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#df3331',
    marginBottom: 5,
    fontFamily: fontFamily.unboundedRegular,
  },
  addressFullName: {
    fontSize: 16,
    color: '#FFFFFF',
    marginBottom: 5,
    fontFamily: fontFamily.unboundedRegular,
  },
  addressDetails: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 3,
    fontFamily: fontFamily.unboundedRegular,
  },
  addressEmail: {
    fontSize: 14,
    color: '#8E8E93',
    marginTop: 5,
    fontFamily: fontFamily.unboundedRegular,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#232323',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#353535',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  closeButton: {
    fontSize: 24,
    color: '#FFFFFF',
  },
  modalScrollView: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 8,
    fontFamily: fontFamily.unboundedRegular,
  },
  input: {
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 15,
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
  },
  saveButton: {
    backgroundColor: '#df3331',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default UserAddressScreen;
