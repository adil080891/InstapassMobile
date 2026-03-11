import {Dimensions, PixelRatio} from 'react-native';
const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;
const width_screen = Dimensions.get('window').width;
const height_screen = Dimensions.get('window').height;
export {width_screen, height_screen, SCREEN_HEIGHT, SCREEN_WIDTH};

const widthBaseScale = SCREEN_WIDTH / 420;
const heightBaseScale = SCREEN_HEIGHT / 926;

function normalize(size: any, based = 'width') {
  const newSize = based === 'height' ? size * heightBaseScale : size * widthBaseScale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
}
const widthPixel = (size: any) => {
  return normalize(size, 'width');
};
const heightPixel = (size: any) => {
  return normalize(size, 'height');
};
const fontPixel = (size: any) => {
  return heightPixel(size);
};

export {widthPixel, heightPixel, fontPixel};
