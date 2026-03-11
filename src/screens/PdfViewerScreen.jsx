import React from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  ActivityIndicator,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import Pdf from 'react-native-pdf';
import ScreenHeader from '../components/Header/ScreenHeader';
import { fontFamily } from '../constants/fonts';

const PdfViewerScreen = ({ route, navigation }) => {
  const { base64Pdf, filename } = route.params;

  if (!base64Pdf) {
    return (
      <View style={styles.wrapper}>
        <ScreenHeader title="Invoice" />
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>No PDF data available</Text>
        </View>
      </View>
    );
  }

  const source = {
    uri: `data:application/pdf;base64,${base64Pdf}`,
    cache: true,
  };

  return (
    <View style={styles.wrapper}>
      <ScreenHeader title={filename || 'Invoice'} />
      <View style={styles.container}>
        <Pdf
          source={source}
          trustAllCerts={false}
          style={styles.pdf}
          onLoadComplete={(numberOfPages, filePath) => {
            console.log(`Number of pages: ${numberOfPages}`);
          }}
          onPageChanged={(page, numberOfPages) => {
            console.log(`Current page: ${page}`);
          }}
          onError={error => {
            console.log(error);
            Alert.alert('Error', 'Failed to load PDF');
          }}
          onPressLink={uri => {
            console.log(`Link pressed: ${uri}`);
          }}
          enablePaging={true}
          horizontal={false}
          spacing={10}
          fitPolicy={0}
          renderActivityIndicator={() => (
            <ActivityIndicator color="#df3331" size="large" />
          )}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    backgroundColor: '#232323',
  },
  container: {
    flex: 1,
    backgroundColor: '#232323',
  },
  pdf: {
    flex: 1,
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: fontFamily.unboundedRegular,
    textAlign: 'center',
  },
});

export default PdfViewerScreen;
