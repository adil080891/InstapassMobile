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
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fontFamily } from '../../constants/fonts';
import { appIcons } from '../..';

/**
 * ScreenHeader – Reusable header for detail/settings screens.
 *
 * Copy and paste this component, then use:
 *   <ScreenHeader title="Account Details" />
 *   <ScreenHeader title="My Orders" onBackPress={() => navigation.goBack()} />
 *   <ScreenHeader title="Settings" rightComponent={<TouchableOpacity>...</TouchableOpacity>} />
 *
 * @param {string} props.title - Center title text
 * @param {Function} props.onBackPress - Called when back is pressed (default: navigation.goBack())
 * @param {React.ReactNode} props.rightComponent - Optional node for the right side
 * @param {boolean} props.showBackButton - Whether to show back button (default: true)
 * @param {boolean} props.useGradient - Use red gradient background (default: true). Set false for solid dark bar.
 * @param {Object} props.titleStyle - Optional style override for title text
 */
const ScreenHeader = ({
  title,
  onBackPress,
  rightComponent,
  showBackButton = true,
  useGradient = true,
  titleStyle,
}) => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const handleBackPress = () => {
    if (onBackPress) {
      onBackPress();
    } else {
      navigation.goBack();
    }
  };

  const headerContent = (
    <View style={[styles.inner, { paddingTop: Math.max(insets.top, 12) }]}>
      <View style={styles.leftSection}>
        {showBackButton && (
          <TouchableOpacity
            onPress={handleBackPress}
            style={styles.backButton}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            <Image
              source={appIcons.backIcon}
              style={styles.backIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.centerSection}>
        <Text style={[styles.title, titleStyle]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View style={styles.rightSection}>
        {rightComponent || null}
      </View>
    </View>
  );

  if (useGradient) {
    return (
      <LinearGradient
        colors={['rgba(205, 41, 46, 0.85)', 'rgba(205, 41, 46, 0.45)']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.1 }}
        style={styles.gradientContainer}
      >
        {headerContent}
      </LinearGradient>
    );
  }

  return <View style={styles.solidContainer}>{headerContent}</View>;
};

const styles = StyleSheet.create({
  gradientContainer: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.15)',
  },
  solidContainer: {
    backgroundColor: '#232323',
    borderBottomWidth: 1,
    borderBottomColor: '#353535',
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingBottom: 14,
    minHeight: 44,
  },
  leftSection: {
    minWidth: 44,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  backButton: {
    padding: 10,
    marginLeft: -4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    width: 22,
    height: 22,
    tintColor: '#FFFFFF',
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    fontFamily: fontFamily.unboundedRegular,
  },
  rightSection: {
    minWidth: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
});

export default ScreenHeader;
