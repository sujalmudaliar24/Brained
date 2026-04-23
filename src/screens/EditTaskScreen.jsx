import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { useDispatch, useSelector } from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';

import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { updateTask } from '../redux/slices/taskSlice';
import { STORAGE_KEYS } from '../constants/storageKeys';

function BackButton({ navigation }) {
  return (
    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
      <Icon name="arrow-left" size={22} color="#374151" />
    </TouchableOpacity>
  );
}

export default function EditTaskScreen({ navigation, route }) {
  const { task } = route.params;
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const tasks = useSelector((state) => state.tasks.tasks);

  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [dueTime, setDueTime] = useState(task.dueTime || '');
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!title.trim()) newErrors.title = 'Task title is required';
    if (dueTime && !/^\d{2}:\d{2}$/.test(dueTime)) {
      newErrors.dueTime = 'Use format HH:mm (e.g. 14:30)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = async () => {
    if (!validate()) return;
    setIsLoading(true);

    try {
      const updatedTask = {
        ...task,
        title: title.trim(),
        description: description.trim(),
        dueTime,
      };

      const updatedTasks = tasks.map((t) => (t.id === task.id ? updatedTask : t));
      await AsyncStorage.setItem(
        `${STORAGE_KEYS.TASKS_PREFIX}${user.email}`,
        JSON.stringify(updatedTasks)
      );
      dispatch(updateTask(updatedTask));
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to update task. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.wrapper} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <BackButton navigation={navigation} />
        <Text style={styles.headerTitle}>Edit Task</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.iconRow}>
            <View style={styles.iconCircle}>
              <Icon name="pencil-circle-outline" size={26} color="#6366F1" />
            </View>
            <Text style={styles.cardTitle}>Update Details</Text>
          </View>

          <CustomInput
            label="Task Title"
            value={title}
            onChangeText={(val) => { setTitle(val); if (errors.title) setErrors(e => ({ ...e, title: '' })); }}
            placeholder="What needs to be done?"
            errorMessage={errors.title}
          />
          <CustomInput
            label="Description (optional)"
            value={description}
            onChangeText={setDescription}
            placeholder="Add more details..."
            multiline
            numberOfLines={3}
          />
          <CustomInput
            label="Due Time (optional)"
            value={dueTime}
            onChangeText={(val) => { setDueTime(val); if (errors.dueTime) setErrors(e => ({ ...e, dueTime: '' })); }}
            placeholder="e.g. 14:30"
            keyboardType="numbers-and-punctuation"
            errorMessage={errors.dueTime}
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.cancelBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelBtnText}>Cancel</Text>
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
              <CustomButton
                title="Save Changes"
                onPress={handleUpdate}
                isLoading={isLoading}
                icon="content-save"
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1, backgroundColor: '#F8F9FF' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    paddingTop: 50,
  },
  backBtn: {
    width: 40, height: 40,
    borderRadius: 10,
    backgroundColor: '#F9FAFB',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 17, fontWeight: '600', color: '#1F2937', fontFamily: 'Poppins' },
  container: { padding: 20 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  iconRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 12 },
  iconCircle: {
    width: 48, height: 48,
    borderRadius: 24,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: '#1F2937', fontFamily: 'Poppins' },
  buttonRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
  cancelBtn: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: '#6B7280', fontFamily: 'Poppins' },
});