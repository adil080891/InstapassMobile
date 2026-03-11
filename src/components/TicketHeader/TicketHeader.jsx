import React from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { useAppSelector } from '../../store/hooks';
import { fontFamily } from '../../constants/fonts';
import LinearGradient from 'react-native-linear-gradient';

const TicketHeader = ({ setValue, value, searchTerm, setSearchTerm }) => {
  const { user } = useAppSelector(state => state.user);

  const dateFilters = [
    'Any Dates',
    'This Weekend',
    'This Week',
    'This Month',
    'Next 60 Days',
  ];

  return (
    <View style={styles.container}>
      {/* <Text style={styles.title}>
        Top picks for you
        {user?.firstName && (
          <Text style={styles.userName}> - {user.firstName}</Text>
        )}
      </Text> */}

      {/* Date Filters */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.dateFiltersContainer}
        style={styles.dateFiltersScroll}
      >
        {dateFilters.map((item, index) => {
          const isSelected = value === item;
          return (
            <TouchableOpacity
              key={index}
              onPress={() => setValue(item)}
              activeOpacity={0.7}
            >
              {isSelected ? (
                <LinearGradient
                  colors={['rgba(205, 41, 46, 0.8)', 'rgba(205, 41, 46, 0.4)']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0.1 }}
                  style={styles.dateFilterButtonSelected}
                >
                  <Text style={styles.dateFilterTextSelected}>{item}</Text>
                </LinearGradient>
              ) : (
                <View style={styles.dateFilterButton}>
                  <Text style={styles.dateFilterText}>{item}</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search events, venues, or performers..."
          placeholderTextColor="#8E8E93"
          value={searchTerm}
          onChangeText={setSearchTerm}
        />
        {searchTerm ? (
          <TouchableOpacity
            onPress={() => setSearchTerm('')}
            style={styles.clearButton}
          >
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 15,
    paddingHorizontal: 20,
    backgroundColor: '#232323',
  },
  title: {
    fontSize: 25,
    fontWeight: '500',
    color: '#FFFFFF',
    marginBottom: 15,
    fontFamily: fontFamily.unboundedRegular,
  },
  userName: {
    color: '#df3331',
    fontWeight: 'bold',
    fontSize: 20,
    fontFamily: fontFamily.unboundedRegular,
  },
  dateFiltersContainer: {
    paddingVertical: 10,
    gap: 12,
  },
  dateFiltersScroll: {
    marginBottom: 15,
  },
  dateFilterButton: {
    paddingHorizontal: 28,
    paddingVertical: 8,
    borderRadius: 50,
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: 'transparent',
    shadowColor: '#CD292E',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 3,
  },
  dateFilterButtonSelected: {
    paddingHorizontal: 28,
    paddingVertical: 8,
    borderRadius: 50,
    borderWidth: 1,
    borderColor: '#df3331',
  },
  dateFilterText: {
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  dateFilterTextSelected: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#353535',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginTop: 5,
  },
  searchIcon: {
    fontSize: 18,
    marginRight: 10,
    color: '#8E8E93',
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  clearButton: {
    padding: 4,
    marginLeft: 8,
  },
  clearButtonText: {
    fontSize: 16,
    color: '#8E8E93',
  },
});

export default TicketHeader;
