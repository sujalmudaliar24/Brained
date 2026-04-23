import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch } from 'react-redux';

import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { loginSuccess } from '../redux/slices/authSlice';
import { STORAGE_KEYS } from '../constants/storageKeys';

export default function RegisterScreen({ navigation }) {
  const dispatch = useDispatch();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};

    if (!name.trim()) newErrors.name = 'Full name is required';
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (confirmPassword !== password) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setIsLoading(true);

    try {
      const usersJSON = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
      const users = usersJSON ? JSON.parse(usersJSON) : [];

      if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
        Alert.alert('Email Taken', 'An account with this email already exists.');
        return;
      }

      const newUser = { name: name.trim(), email: email.toLowerCase().trim(), password };
      users.push(newUser);
      await AsyncStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));

      const session = { name: newUser.name, email: newUser.email };
      await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
      dispatch(loginSuccess(session));

    } catch (error) {
      Alert.alert('Error', 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.topSection}>
          <View style={styles.iconCircle}>
            <Icon name="clipboard-check-outline" size={36} color="#6366F1" />
          </View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Start planning your day effectively</Text>
        </View>

        <View style={styles.form}>
          <CustomInput
            label="Full Name"
            value={name}
            onChangeText={(val) => { setName(val); if (errors.name) setErrors(e => ({ ...e, name: '' })); }}
            placeholder="John Doe"
            errorMessage={errors.name}
          />
          <CustomInput
            label="Email"
            value={email}
            onChangeText={(val) => { setEmail(val); if (errors.email) setErrors(e => ({ ...e, email: '' })); }}
            placeholder="you@example.com"
            keyboardType="email-address"
            errorMessage={errors.email}
          />
          <CustomInput
            label="Password"
            value={password}
            onChangeText={(val) => { setPassword(val); if (errors.password) setErrors(e => ({ ...e, password: '' })); }}
            placeholder="At least 6 characters"
            secureText
            errorMessage={errors.password}
          />
          <CustomInput
            label="Confirm Password"
            value={confirmPassword}
            onChangeText={(val) => { setConfirmPassword(val); if (errors.confirmPassword) setErrors(e => ({ ...e, confirmPassword: '' })); }}
            placeholder="Re-enter your password"
            secureText
            errorMessage={errors.confirmPassword}
          />

          <CustomButton
            title="Create Account"
            onPress={handleRegister}
            isLoading={isLoading}
            icon="account-plus"
          />

          <TouchableOpacity style={styles.loginLink} onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginText}>
              Already have an account? <Text style={styles.loginTextBold}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: { flex: 1 },
  container: {
    flexGrow: 1,
    backgroundColor: '#F8F9FF',
    paddingHorizontal: 24,
    paddingVertical: 40,
    justifyContent: 'space-between',
  },
  topSection: { alignItems: 'center', marginTop: 20 },
  iconCircle: {
    width: 72, height: 72,
    borderRadius: 36,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 26, fontWeight: '700',
    color: '#1F2937',
    fontFamily: 'Poppins',
  },
  subtitle: {
    fontSize: 14, color: '#6B7280',
    fontFamily: 'Poppins',
    marginTop: 6,
  },
  form: { marginTop: 32 },
  loginLink: { alignItems: 'center', marginTop: 8, paddingBottom: 20 },
  loginText: { fontSize: 14, color: '#6B7280', fontFamily: 'Poppins' },
  loginTextBold: { color: '#6366F1', fontWeight: '600' },
});