import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  RefreshControl,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

import CustomButton from '../components/CustomButton';
import { logout } from '../redux/slices/authSlice';
import { setTasks, deleteTask, toggleComplete } from '../redux/slices/taskSlice';
import { STORAGE_KEYS } from '../constants/storageKeys';

const FILTER_ALL = 'all';
const FILTER_PENDING = 'pending';
const FILTER_COMPLETED = 'completed';

export default function DashboardScreen({ navigation }) {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const tasks = useSelector((state) => state.tasks.tasks);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState(FILTER_ALL);
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.description || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (activeFilter === FILTER_PENDING) return matchesSearch && !task.completed;
    if (activeFilter === FILTER_COMPLETED) return matchesSearch && task.completed;
    return matchesSearch;
  });

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      const taskKey = `${STORAGE_KEYS.TASKS_PREFIX}${user.email}`;
      const tasksJSON = await AsyncStorage.getItem(taskKey);
      if (tasksJSON) dispatch(setTasks(JSON.parse(tasksJSON)));
    } finally {
      setRefreshing(false);
    }
  };

  const handleDeleteTask = (taskId) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updated = tasks.filter((t) => t.id !== taskId);
          await AsyncStorage.setItem(
            `${STORAGE_KEYS.TASKS_PREFIX}${user.email}`,
            JSON.stringify(updated)
          );
          dispatch(deleteTask(taskId));
        },
      },
    ]);
  };

  const handleToggleComplete = async (task) => {
    const updated = tasks.map((t) =>
      t.id === task.id ? { ...t, completed: !t.completed } : t
    );
    await AsyncStorage.setItem(
      `${STORAGE_KEYS.TASKS_PREFIX}${user.email}`,
      JSON.stringify(updated)
    );
    dispatch(toggleComplete(task.id));
  };

  const handleLogout = async () => {
    await AsyncStorage.removeItem(STORAGE_KEYS.SESSION);
    dispatch(logout());
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]}!</Text>
          <Text style={styles.dateText}>{today}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutBtn}>
          <Icon name="logout" size={22} color="#F40772" />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Icon name="magnify" size={20} color="#9CA3AF" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search tasks..."
              placeholderTextColor="#9CA3AF"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery('')}>
                <Icon name="close-circle" size={18} color="#9CA3AF" />
              </TouchableOpacity>
            )}
          </View>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddTask')}
          >
            <Icon name="plus" size={22} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.filterRow}>
          {[
            { key: FILTER_ALL, label: 'All' },
            { key: FILTER_PENDING, label: 'Pending' },
            { key: FILTER_COMPLETED, label: 'Completed' },
          ].map((f) => (
            <TouchableOpacity
              key={f.key}
              style={[styles.filterChip, activeFilter === f.key && styles.filterChipActive]}
              onPress={() => setActiveFilter(f.key)}
            >
              <Text
                style={[
                  styles.filterChipText,
                  activeFilter === f.key && styles.filterChipTextActive,
                ]}
              >
                {f.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView
          style={styles.taskList}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#6366F1']} />
          }
        >
          {filteredTasks.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="clipboard-text-outline" size={56} color="#D1D5DB" />
              <Text style={styles.emptyTitle}>
                {searchQuery ? 'No tasks match your search' : 'No tasks yet'}
              </Text>
              <Text style={styles.emptySubtitle}>
                {searchQuery ? 'Try a different search term' : 'Tap the + button to add your first task'}
              </Text>
            </View>
          ) : (
            filteredTasks.map((task) => (
              <View key={task.id} style={styles.taskCard}>
                <TouchableOpacity
                  style={styles.checkbox}
                  onPress={() => handleToggleComplete(task)}
                >
                  <Icon
                    name={task.completed ? 'checkbox-marked' : 'checkbox-blank-outline'}
                    size={24}
                    color={task.completed ? '#F40772' : '#D1D5DB'}
                  />
                </TouchableOpacity>
                <View style={styles.taskInfo}>
                  <Text
                    style={[
                      styles.taskTitle,
                      task.completed && styles.taskTitleDone,
                    ]}
                  >
                    {task.title}
                  </Text>
                  {task.description ? (
                    <Text style={styles.taskDesc} numberOfLines={2}>
                      {task.description}
                    </Text>
                  ) : null}
                  <View style={styles.taskMeta}>
                    <Icon name="clock-outline" size={13} color="#9CA3AF" />
                    <Text style={styles.taskTime}>{task.dueTime || 'No due time'}</Text>
                  </View>
                </View>
                <View style={styles.taskActions}>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => navigation.navigate('EditTask', { task })}
                  >
                    <Icon name="pencil-outline" size={18} color="#F40772" />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionBtn}
                    onPress={() => handleDeleteTask(task.id)}
                  >
                    <Icon name="trash-can-outline" size={18} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
          <View style={{ height: 20 }} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#F8F9FF' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingTop: 50,
  },
  greeting: { fontSize: 22, fontWeight: '700', color: '#1F2937', fontFamily: 'Poppins' },
  dateText: { fontSize: 13, color: '#6B7280', fontFamily: 'Poppins', marginTop: 2 },
  logoutBtn: {
    width: 40, height: 40,
    borderRadius: 20,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { flex: 1, paddingHorizontal: 20, paddingTop: 16 },
  searchRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  searchBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingVertical: 10,
    fontFamily: 'Poppins',
  },
  addBtn: {
    width: 46, height: 46,
    borderRadius: 12,
    backgroundColor: '#6366F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  filterChipActive: { backgroundColor: '#6366F1', borderColor: '#6366F1' },
  filterChipText: { fontSize: 13, color: '#6B7280', fontFamily: 'Poppins' },
  filterChipTextActive: { color: '#FFFFFF', fontWeight: '600' },
  taskList: { flex: 1 },
  emptyState: { alignItems: 'center', marginTop: 60 },
  emptyTitle: { fontSize: 16, fontWeight: '600', color: '#6B7280', fontFamily: 'Poppins', marginTop: 12 },
  emptySubtitle: { fontSize: 13, color: '#9CA3AF', fontFamily: 'Poppins', marginTop: 4, textAlign: 'center' },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    elevation: 1,
  },
  checkbox: { marginRight: 12 },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: 15, fontWeight: '600', color: '#1F2937', fontFamily: 'Poppins' },
  taskTitleDone: { textDecorationLine: 'line-through', color: '#9CA3AF' },
  taskDesc: { fontSize: 12, color: '#6B7280', fontFamily: 'Poppins', marginTop: 2 },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  taskTime: { fontSize: 11, color: '#9CA3AF', fontFamily: 'Poppins' },
  taskActions: { flexDirection: 'row', gap: 4 },
  actionBtn: {
    width: 34, height: 34,
    borderRadius: 8,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
});