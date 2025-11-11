import { Alert, StyleSheet, Text, TextInput, View, Platform, Button } from 'react-native';
import React, { useState, useCallback } from 'react';
import {
  addSmsListener,
  extractOtp,
  getAppSignature,
  removeSmsListener,
  requestPhoneNumber,
  startSmsRetriever,
} from '@pushpendersingh/react-native-otp-verify';
import { useFocusEffect } from '@react-navigation/native';

const Otplistener = () => {
  const [appHash, setAppHash] = useState(null);
  const [otp, setOtp] = useState('');
  const [isListening, setIsListening] = useState(false);

  const startConsent = useCallback(() => {
    if (Platform.OS !== 'android') return;
    requestPhoneNumber()
      .then(result => {
        console.log('SMS consent dialog shown:', result);
      })
      .catch(error => {
        console.log('SMS consent error:', error);
        setIsListening(false);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      console.log('Starting OTP listener...');
      setIsListening(true);
      if (Platform.OS !== 'android') {
        console.log('OTP auto-read is Android-only.');
        return () => {
          setIsListening(false);
        };
      }
      getAppSignature()
        .then(hash => {
          console.log('App hash:', hash);
          setAppHash(hash as any);
        })
        .catch(err => {
          console.log('App hash error:', err);
        });
      startSmsRetriever()
        .then(() => {
          console.log('SMS Retriever started');
          // Also start the one-time SMS User Consent flow (no hash needed)
          startConsent();
        })
        .catch(error => {
          console.log('SMS Retriever start error:', error);
        });

      const subscription = addSmsListener((message: any) => {
        if (message.status === 'success' && message.message) {
          console.log('SMS received:', message.message);

          // Extract OTP from message
          const code = extractOtp(message.message);
          if (code) {
            console.log('OTP extracted:', code);
            setOtp(code);
            setIsListening(false);
            Alert.alert('OTP Received', `Your OTP is: ${code}`);
          }
        } else if (message.status === 'timeout') {
          setIsListening(false);
          Alert.alert('Timeout', 'SMS retrieval timed out');
        } else if (message.status === 'error') {
          setIsListening(false);
          Alert.alert('Error', 'Failed to receive SMS');
        }
      });

      // Cleanup when screen loses focus
      return () => {
        console.log('Stopping OTP listener...');
        subscription?.remove();
        removeSmsListener();
        setIsListening(false);
      };
    }, [])
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>OTP Listener</Text>
      
      {appHash ? (
        <Text style={styles.waitingText}>App Hash: {String(appHash)}</Text>
      ) : null}
      
      <Button title="Start SMS Consent" onPress={startConsent} />

      <View style={styles.statusContainer}>
        <Text style={styles.statusLabel}>Status:</Text>
        <Text style={[styles.statusText, isListening && styles.listening]}>
          {isListening ? '🟢 Listening for OTP...' : '⚪ Not Listening'}
        </Text>
      </View>

      {otp ? (
        <View style={styles.otpContainer}>
          <Text style={styles.otpLabel}>Received OTP:</Text>
          <Text style={styles.otpText}>{otp}</Text>
        </View>
      ) : (
        <Text style={styles.waitingText}>Waiting for OTP SMS...</Text>
      )}
    </View>
  );
};

export default Otplistener;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  statusContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  statusLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  statusText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#999',
  },
  listening: {
    color: '#4CAF50',
  },
  otpContainer: {
    marginTop: 30,
    padding: 20,
    backgroundColor: '#fff',
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  otpLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  otpText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    letterSpacing: 4,
  },
  waitingText: {
    fontSize: 16,
    color: '#999',
    marginTop: 20,
    fontStyle: 'italic',
  },
});
