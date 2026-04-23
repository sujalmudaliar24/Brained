import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context'; // ← add this
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { restoreSession } from '../redux/slices/authSlice';
import { setTasks, clearTasks } from '../redux/slices/taskSlice';
import { STORAGE_KEYS } from '../constants/storageKeys';

import AuthNavigator from './AuthNavigator';
import DashboardNavigator from './DashboardNavigator';

export default function AppNavigator() {
  const dispatch = useDispatch();
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    bootstrapApp();
  }, []);

  const bootstrapApp = async () => {
    try {
      const sessionJSON = await AsyncStorage.getItem(STORAGE_KEYS.SESSION);

      if (sessionJSON) {
        const session = JSON.parse(sessionJSON);
        dispatch(restoreSession(session));
        await loadTasksForUser(session.email);
      }
    } catch (error) {
      console.error('AppNavigator: Failed to restore session', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadTasksForUser = async (email) => {
    try {
      const taskKey = `${STORAGE_KEYS.TASKS_PREFIX}${email}`;
      const tasksJSON = await AsyncStorage.getItem(taskKey);

      if (!tasksJSON) return;

      const tasks = JSON.parse(tasksJSON);
      const today = new Date().toDateString();
      const lastResetDate = await AsyncStorage.getItem(STORAGE_KEYS.LAST_RESET);

      if (lastResetDate && lastResetDate !== today) {
        await AsyncStorage.removeItem(taskKey);
        await AsyncStorage.setItem(STORAGE_KEYS.LAST_RESET, today);
        dispatch(clearTasks());
      } else {
        dispatch(setTasks(tasks));
      }
    } catch (error) {
      console.error('AppNavigator: Failed to load tasks', error);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#7C6EFA" />
      </View>
    );
  }

  // ← SafeAreaProvider wraps NavigationContainer in CLI projects
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        {isLoggedIn ? <DashboardNavigator /> : <AuthNavigator />}
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FF',
  },
});