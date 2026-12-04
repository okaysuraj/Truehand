import React from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';

// Labels belong to the enclosing control; decorative glyphs stay out of the
// accessibility tree so a button is announced by its action alone.

// Labels belong to the enclosing control; decorative glyphs stay out of the
// accessibility tree so a button is announced by its action alone.
export default function Icon(props) {
  return (
    <Ionicons
      {...props}
      accessible={false}
      accessibilityElementsHidden
      aria-hidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
