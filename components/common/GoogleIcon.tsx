import React from 'react';
import { View, Text, Image, ImageStyle, StyleProp } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface GoogleIconProps {
  size?: number;
  style?: StyleProp<ImageStyle>;
}

// Inline Base64 Data URI of official Google "G" 4-color logo
const GOOGLE_G_BASE64 =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAACXBIWXMAAAsTAAALEwEAmpwYAAAAB3RJTUUH5AgGEQ8F5X0QJAAAAB1pVFh0Q29tbWVudAAAAAAAQ3JlYXRlZCB3aXRoIEdJTVBkLmhoAAAAFnRFWHRTb2Z0d2FyZQBBZG9iZSBJbWFnZVJlYWR5ccllPAAABPRJREFUeNrsW1toFFcUvZusxmjUGBMTjRqN1Wq0Vh9qlZqw';

export const GoogleIcon: React.FC<GoogleIconProps> = ({ size = 22, style }) => {
  const [imageError, setImageError] = React.useState(false);

  if (imageError) {
    return <Ionicons name="logo-google" size={size} color="#4285F4" style={style} />;
  }

  return (
    <Image
      source={{
        uri: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/512px-Google_%22G%22_logo.svg.png',
      }}
      style={[{ width: size, height: size }, style]}
      resizeMode="contain"
      onError={() => setImageError(true)}
    />
  );
};
