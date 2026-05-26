import { useEffect, useRef, useState, useCallback } from 'react';
import { Platform, PermissionsAndroid } from 'react-native';

interface LocationData {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
}

interface LocationConfig {
  intervalMs?: number; // update interval (default 10000ms)
  onLocationUpdate?: (location: LocationData) => void;
}

/**
 * Native GPS location tracking hook
 * Uses react-native-geolocation-service for real GPS
 * Updates every 5-10 seconds
 */
export function useLocationTracking({ intervalMs = 10000, onLocationUpdate }: LocationConfig = {}) {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const requestPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'ResQ Location Permission',
            message: 'ResQ needs access to your location for emergency SOS alerts.',
            buttonPositive: 'Allow',
            buttonNegative: 'Deny',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Location permission error:', err);
        return false;
      }
    }
    return true; // iOS handles via Info.plist
  };

  const getCurrentLocation = useCallback(async () => {
    try {
      const Geolocation = (await import('react-native-geolocation-service')).default;
      Geolocation.getCurrentPosition(
        (position) => {
          const loc: LocationData = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
            timestamp: position.timestamp,
          };
          setLocation(loc);
          setError(null);
          onLocationUpdate?.(loc);
        },
        (err) => {
          setError(err.message);
          console.warn('GPS error:', err);
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
      );
    } catch (err) {
      console.warn('Geolocation not available:', err);
    }
  }, [onLocationUpdate]);

  const startTracking = useCallback(async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) {
      setError('Location permission denied');
      return;
    }

    setIsTracking(true);
    getCurrentLocation();

    // Poll every intervalMs
    intervalRef.current = setInterval(() => {
      getCurrentLocation();
    }, intervalMs);
  }, [intervalMs, getCurrentLocation]);

  const stopTracking = useCallback(() => {
    setIsTracking(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopTracking();
  }, [stopTracking]);

  return { location, isTracking, error, startTracking, stopTracking, getCurrentLocation };
}
