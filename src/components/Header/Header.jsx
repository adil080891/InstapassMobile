import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import LogoSvg from './LogoSvg';

const Header = () => {
  return (
    <View style={styles.header}>
      <LogoSvg width={100} height={50} style={styles.logo} />
      {/* <TouchableOpacity>
        <Text style={styles.menu}>☰</Text>
      </TouchableOpacity> */}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingTop: 10,
    marginBottom: 10,
    backgroundColor: '#232323',
  },
  logo: {
    width: 100,
    height: 50,
  },
  menu: {
    fontSize: 24,
    color: 'white',
  },
});

export default Header;