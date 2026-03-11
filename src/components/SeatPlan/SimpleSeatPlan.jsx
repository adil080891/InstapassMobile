import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { fontFamily } from '../../constants/fonts';

const { width } = Dimensions.get('window');

// Seatics-style color palette
const SEATICS_COLORS = [
  '#d86f6f', '#e2a6a6', '#f4ad58', '#ffd797',
  '#bc91c1', '#e5cae2', '#66b6dd', '#a3ddf8',
  '#abcb59', '#d2e08b', '#bfa082', '#d9d7ba',
  '#589caf', '#bcd3e7', '#fff871', '#fff7a9',
  '#9bc9a2', '#c7ddc8',
];

const SimpleSeatPlan = ({ ticketGroups, onTicketSelect, selectedTicketId }) => {
  const [hoveredTicketId, setHoveredTicketId] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null); // null means show all

  // Group tickets by section
  const groupedTickets = ticketGroups?.reduce((acc, ticket) => {
    const section = ticket.section || ticket.tgUserSec || 'General Admission';
    if (!acc[section]) {
      acc[section] = [];
    }
    acc[section].push(ticket);
    return acc;
  }, {}) || {};

  // Filter sections based on selection
  const sectionsToDisplay = selectedSection 
    ? { [selectedSection]: groupedTickets[selectedSection] }
    : groupedTickets;

  const getTicketColor = (index) => {
    return SEATICS_COLORS[index % SEATICS_COLORS.length];
  };

  const handleTicketPress = (ticket) => {
    if (onTicketSelect) {
      onTicketSelect(ticket);
    }
  };

  const handleSectionFilter = (section) => {
    // Toggle: if same section is clicked, show all; otherwise filter to that section
    if (selectedSection === section) {
      setSelectedSection(null);
    } else {
      setSelectedSection(section);
    }
  };

  if (!ticketGroups || ticketGroups.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No tickets available</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {/* Legend */}
      <View style={styles.legendContainer}>
        <View style={styles.legendHeader}>
          <Text style={styles.legendTitle}>Ticket Sections</Text>
          {selectedSection && (
            <TouchableOpacity 
              onPress={() => setSelectedSection(null)}
              style={styles.clearFilterButton}
            >
              <Text style={styles.clearFilterText}>Show All</Text>
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.legendItems}>
          {Object.keys(groupedTickets).map((section, index) => {
            const isSelected = selectedSection === section;
            const sectionColor = getTicketColor(index);
            
            return (
              <TouchableOpacity
                key={section}
                style={[
                  styles.legendItem,
                  isSelected && styles.legendItemSelected,
                  isSelected && { borderColor: sectionColor }
                ]}
                onPress={() => handleSectionFilter(section)}
                activeOpacity={0.7}
              >
                <View style={[styles.legendColor, { backgroundColor: sectionColor }]} />
                <Text 
                  style={[
                    styles.legendText,
                    isSelected && styles.legendTextSelected
                  ]} 
                  numberOfLines={1}
                >
                  {section.length > 15 ? `${section.slice(0, 15)}...` : section}
                </Text>
                {isSelected && (
                  <Text style={styles.legendCheckmark}>✓</Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
        {selectedSection && (
          <Text style={styles.filterActiveText}>
            Showing: {selectedSection} ({groupedTickets[selectedSection]?.length || 0} tickets)
          </Text>
        )}
      </View>

      {/* Sections */}
      {Object.keys(sectionsToDisplay).map((section, sectionIndex) => {
        // Find original index for color consistency
        const originalIndex = Object.keys(groupedTickets).indexOf(section);
        return (
        <View key={section} style={styles.sectionContainer}>
          <View style={[styles.sectionHeader, { backgroundColor: getTicketColor(originalIndex) }]}>
            <View style={styles.sectionHeaderContent}>
              <View style={[styles.sectionColorDot, { backgroundColor: '#FFFFFF' }]} />
              <Text style={styles.sectionTitle}>{section}</Text>
              <Text style={styles.sectionCount}>
                ({sectionsToDisplay[section].length} {sectionsToDisplay[section].length === 1 ? 'ticket' : 'tickets'})
              </Text>
            </View>
          </View>
          
          <View style={styles.ticketsGrid}>
            {sectionsToDisplay[section].map((ticket, ticketIndex) => {
              const ticketId = ticket.id || ticket.tgID;
              const isSelected = selectedTicketId === ticketId;
              const isHovered = hoveredTicketId === ticketId;
              const available = ticket.available_quantity || ticket.tgQty || ticket.available_count || 0;
              const isAvailable = available > 0;
              const sectionColor = getTicketColor(originalIndex);

              return (
                <TouchableOpacity
                  key={ticketId || ticketIndex}
                  style={[
                    styles.ticketCard,
                    {
                      borderLeftColor: sectionColor,
                      backgroundColor: isSelected 
                        ? sectionColor + '40' // Semi-transparent section color
                        : isHovered 
                          ? '#353535' 
                          : '#2a2a2a',
                      borderWidth: isSelected ? 2 : 1,
                      borderColor: isSelected ? sectionColor : 'transparent',
                      opacity: isAvailable ? 1 : 0.5,
                    },
                  ]}
                  onPress={() => isAvailable && handleTicketPress(ticket)}
                  onPressIn={() => setHoveredTicketId(ticketId)}
                  onPressOut={() => setHoveredTicketId(null)}
                  disabled={!isAvailable}
                  activeOpacity={0.7}
                >
                  <View style={styles.ticketCardContent}>
                    {ticket.row && (
                      <Text style={styles.ticketRow}>Row {ticket.row}</Text>
                    )}
                    <Text style={styles.ticketSection}>
                      {ticket.name || ticket.tgCType || ticket.format || section}
                    </Text>
                    {ticket.seat_numbers && (
                      <Text style={styles.ticketSeats}>Seats: {ticket.seat_numbers}</Text>
                    )}
                    <Text style={styles.ticketPrice}>
                      ${(ticket.retail_price || ticket.tgPrice || ticket.price || 0).toFixed(2)}
                    </Text>
                    {ticket.service_fee > 0 && (
                      <Text style={styles.serviceFee}>+ ${ticket.service_fee} fee</Text>
                    )}
                    <View style={styles.availabilityContainer}>
                      <View style={[styles.availabilityDot, { 
                        backgroundColor: isAvailable ? '#4CAF50' : '#f44336' 
                      }]} />
                      <Text style={[styles.ticketAvailability, !isAvailable && styles.soldOut]}>
                        {isAvailable ? `${available} available` : 'Sold Out'}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={styles.selectedBadge}>
                        <Text style={styles.selectedBadgeText}>✓ Selected</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#232323',
  },
  contentContainer: {
    padding: 5,
  },
  sectionContainer: {
    marginBottom: 25,
  },
  sectionHeader: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  ticketsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  ticketCard: {
    width: (width - 50) / 2, // 2 columns with padding
    borderLeftWidth: 6,
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    minHeight: 140,
  },
  ticketCardContent: {
    flex: 1,
  },
  ticketRow: {
    fontSize: 11,
    color: '#8E8E93',
    marginBottom: 4,
    fontFamily: fontFamily.unboundedRegular,
    textTransform: 'uppercase',
  },
  ticketSection: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 6,
    fontFamily: fontFamily.unboundedRegular,
  },
  ticketSeats: {
    fontSize: 11,
    color: '#8E8E93',
    marginBottom: 6,
    fontFamily: fontFamily.unboundedRegular,
  },
  ticketPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#df3331',
    marginBottom: 4,
    fontFamily: fontFamily.unboundedRegular,
  },
  serviceFee: {
    fontSize: 10,
    color: '#8E8E93',
    marginBottom: 6,
    fontFamily: fontFamily.unboundedRegular,
  },
  availabilityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  availabilityDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  ticketAvailability: {
    fontSize: 12,
    color: '#4CAF50',
    fontFamily: fontFamily.unboundedRegular,
  },
  soldOut: {
    color: '#f44336',
  },
  selectedBadge: {
    marginTop: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#df3331',
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  selectedBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  legendContainer: {
    backgroundColor: '#353535',
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  legendHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  legendTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  clearFilterButton: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: '#df3331',
    borderRadius: 4,
  },
  clearFilterText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontFamily: fontFamily.unboundedRegular,
  },
  legendItems: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  legendItemSelected: {
    backgroundColor: '#2a2a2a',
    borderWidth: 2,
  },
  legendColor: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
    maxWidth: 100,
  },
  legendTextSelected: {
    fontWeight: 'bold',
  },
  legendCheckmark: {
    fontSize: 12,
    color: '#4CAF50',
    marginLeft: 4,
    fontWeight: 'bold',
  },
  filterActiveText: {
    fontSize: 11,
    color: '#8E8E93',
    marginTop: 8,
    fontStyle: 'italic',
    fontFamily: fontFamily.unboundedRegular,
  },
  sectionHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionColorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  sectionCount: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.8,
    fontFamily: fontFamily.unboundedRegular,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#8E8E93',
    fontFamily: fontFamily.unboundedRegular,
  },
});

export default SimpleSeatPlan;
