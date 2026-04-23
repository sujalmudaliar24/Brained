import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function CustomButton({
  title,
  onPress,
  variant = 'primary',
  icon,
  isLoading = false,
  disabled = false,
}) {
  const isDisabled = disabled || isLoading;

  return (
    <TouchableOpacity
      style={[
        styles.button,
        variant === 'primary' && styles.primaryBtn,
        variant === 'secondary' && styles.secondaryBtn,
        variant === 'danger' && styles.dangerBtn,
        isDisabled && styles.disabledBtn,
      ]}
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.85}
    >
      {isLoading ? (
        <ActivityIndicator color={variant === 'secondary' ? '#6366F1' : '#FFFFFF'} />
      ) : (
        <>
          {icon && (
            <Icon
              name={icon}
              size={18}
              color={variant === 'secondary' ? '#6366F1' : '#FFFFFF'}
              style={styles.icon}
            />
          )}
          <Text
            style={[
              styles.text,
              variant === 'primary' && styles.primaryText,
              variant === 'secondary' && styles.secondaryText,
              variant === 'danger' && styles.dangerText,
              isDisabled && styles.disabledText,
            ]}
          >
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 10,
  },
  primaryBtn: {
    backgroundColor: '#6366F1',
  },
  secondaryBtn: {
    backgroundColor: '#EEF2FF',
    borderWidth: 1.5,
    borderColor: '#C7D2FE',
  },
  dangerBtn: {
    backgroundColor: '#FEE2E2',
  },
  disabledBtn: {
    backgroundColor: '#E5E7EB',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    fontSize: 15,
    fontWeight: '600',
    fontFamily: 'Poppins',
  },
  primaryText: {
    color: '#FFFFFF',
  },
  secondaryText: {
    color: '#6366F1',
  },
  dangerText: {
    color: '#DC2626',
  },
  disabledText: {
    color: '#9CA3AF',
  },
});