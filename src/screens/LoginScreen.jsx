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
import { setTasks } from '../redux/slices/taskSlice';
import { STORAGE_KEYS } from '../constants/storageKeys';

export default function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};
    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!password.trim()) {
      newErrors.password = 'Password is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      const usersJSON = await AsyncStorage.getItem(STORAGE_KEYS.USERS);
      if (!usersJSON) {
        Alert.alert('No Account', 'Please create an account first.');
        return;
      }

      const users = JSON.parse(usersJSON);
      const matchedUser = users.find(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );

      if (!matchedUser) {
        setErrors({ email: 'No account found with this email' });
        return;
      }
      if (matchedUser.password !== password) {
        setErrors({ password: 'Incorrect password' });
        return;
      }

      const session = { name: matchedUser.name, email: matchedUser.email };
      await AsyncStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));

      const taskKey = `${STORAGE_KEYS.TASKS_PREFIX}${matchedUser.email}`;
      const tasksJSON = await AsyncStorage.getItem(taskKey);
      if (tasksJSON) dispatch(setTasks(JSON.parse(tasksJSON)));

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
            <Icon name="checkbox-marked-circle-outline" size={36} color="#6366F1" />
          </View>
          <Text style={styles.title}>Welcome Back</Text>
          <Text style={styles.subtitle}>Sign in to continue your day</Text>
        </View>

        <View style={styles.form}>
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
            placeholder="Your password"
            secureText
            errorMessage={errors.password}
          />

          <CustomButton
            title="Sign In"
            onPress={handleLogin}
            isLoading={isLoading}
            icon="login"
          />

          <TouchableOpacity style={styles.registerLink} onPress={() => navigation.navigate('Register')}>
            <Text style={styles.registerText}>
              Don't have an account? <Text style={styles.registerTextBold}>Create one</Text>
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
    paddingVertical: 48,
    justifyContent: 'space-between',
  },
  topSection: { alignItems: 'center' },
  iconCircle: {
    width: 72, height: 72,
    borderRadius: 36,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: { fontSize: 26, fontWeight: '700', color: '#1F2937', fontFamily: 'Poppins' },
  subtitle: { fontSize: 14, color: '#6B7280', fontFamily: 'Poppins', marginTop: 6 },
  form: { marginTop: 36 },
  registerLink: { alignItems: 'center', marginTop: 8, paddingBottom: 20 },
  registerText: { fontSize: 14, color: '#6B7280', fontFamily: 'Poppins' },
  registerTextBold: { color: '#6366F1', fontWeight: '600' },
});