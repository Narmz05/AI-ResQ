import { TextStyle } from 'react-native';

export const Typography = {
  hero: {
    fontFamily: 'Exo2-Italic', // Assuming loaded or system fallback
    fontWeight: '900' as TextStyle['fontWeight'],
    fontStyle: 'italic' as TextStyle['fontStyle'],
    letterSpacing: -0.5,
  },
  heroBold: {
    fontFamily: 'Exo2-Italic',
    fontWeight: '800' as TextStyle['fontWeight'],
    fontStyle: 'italic' as TextStyle['fontStyle'],
    letterSpacing: -0.5,
  },
  section: {
    fontFamily: 'Montserrat',
    fontWeight: '700' as TextStyle['fontWeight'],
    letterSpacing: 0.5,
  },
  sectionBold: {
    fontFamily: 'Montserrat',
    fontWeight: '800' as TextStyle['fontWeight'],
    letterSpacing: 0.5,
  },
  body: {
    fontFamily: 'DMSans',
    fontWeight: '400' as TextStyle['fontWeight'],
  },
  bodyMedium: {
    fontFamily: 'DMSans',
    fontWeight: '500' as TextStyle['fontWeight'],
  },
  bodySemiBold: {
    fontFamily: 'DMSans',
    fontWeight: '600' as TextStyle['fontWeight'],
  },
  bodyBold: {
    fontFamily: 'DMSans',
    fontWeight: '700' as TextStyle['fontWeight'],
  },
};
