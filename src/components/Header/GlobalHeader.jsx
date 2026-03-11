import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import { fontFamily } from '../../constants/fonts';
import { heightPixel } from '../../utils/dimensions';
import { appIcons } from '../..';

/**
 * GlobalHeader Component
 * 
 * A reusable header component with:
 * - Back button (left)
 * - Logo/Image (center)
 * - Optional right icon (right)
 * 
 * @param {Object} props
 * @param {Object|number} props.logo - Image source for the center logo (require() or {uri: '...'})
 * @param {Object|number} props.rightIcon - Optional icon to show on the right (require() or {uri: '...'})
 * @param {Function} props.onRightIconPress - Optional callback when right icon is pressed
 * @param {boolean} props.showBackButton - Whether to show back button (default: true)
 * @param {Function} props.onBackPress - Custom back button handler (optional)
 * @param {Object} props.logoStyle - Custom style for logo image
 * @param {Object} props.rightIconStyle - Custom style for right icon
 */
const GlobalHeader = ({
  logo,
  rightIcon,
  onRightIconPress,
  showBackButton = true,
  onBackPress,
  logoStyle,
  rightIconStyle,
}) => {
  const navigation = useNavigation();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  return (
    <LinearGradient
      colors={['rgba(205, 41, 46, 0.8)', 'rgba(205, 41, 46, 0.4)']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 0.1 }}
      style={styles.gradientContainer}
    >
      <View style={styles.container}>
        {/* Left: Back Button */}
        <View style={styles.leftSection}>
          {showBackButton && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBackPress}
              activeOpacity={0.7}
            >
              <Image source={appIcons.backIcon} style={styles.backIcon}/>
            </TouchableOpacity>
          )}
        </View>

        {/* Center: Logo/Image */}
        <View style={styles.centerSection}>
          
            {/* <Image
              source={appIcons.InstaPass}
              style={[styles.logo, logoStyle]}
              resizeMode="contain"
            /> */}
      
        </View>

        {/* Right: Optional Icon */}
        <View style={styles.rightSection}>
          {rightIcon && (
            <TouchableOpacity
              style={styles.rightIconButton}
              onPress={onRightIconPress}
              activeOpacity={0.7}
            >
              <Image
                source={rightIcon}
                style={[styles.rightIcon, rightIconStyle]}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  gradientContainer: {
    borderBottomWidth: 1,
    borderBottomColor: '#353535',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingTop: 12,
    minHeight: heightPixel(60),
  },
  leftSection: {
    width: 60,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    height: 40,
    width: 120,
    maxWidth: '100%',
  },
  rightSection: {
    width: 60,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  rightIconButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightIcon: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },
  backIcon: {
    width: 15,
    height: 15,
    tintColor: '#FFFFFF',
    resizeMode: 'contain',
  },
});

export default GlobalHeader;
