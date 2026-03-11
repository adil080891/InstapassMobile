import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

const Footer = () => {
  return (
    <View style={styles.footer}>
      <Text style={styles.text}>© 2026 InstaPass. All rights reserved.</Text>
      <View style={styles.links}>
        <TouchableOpacity>
          <Text style={styles.link}>Privacy Policy</Text>
        </TouchableOpacity>
        <TouchableOpacity>
          <Text style={styles.link}>Terms of Service</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  footer: {
    backgroundColor: '#232323',
    padding: 20,
    alignItems: 'center',
  },
  text: {
    color: 'white',
    fontSize: 14,
  },
  links: {
    flexDirection: 'row',
    marginTop: 10,
  },
  link: {
    color: '#df3331',
    marginHorizontal: 10,
    fontSize: 14,
  },
});

export default Footer;