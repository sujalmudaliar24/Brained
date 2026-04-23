import { StyleSheet, Text, View, TextInput, TouchableOpacity } from 'react-native'
import { useState } from 'react'
import React from 'react'


const [isPasswordVisible, setIsPasswordVisible] = useState(false);
const [isFocused, setIsFocused] = useState(false);
const shouldHideText = secureText && !isPasswordVisible;
const CustomeInput = () => {
    return (
         <View style={styles.wrapper}>

      {/* Label above the input */}
      {label ? <Text style={styles.label}>{label}</Text> : null}

      {/* Input box — border turns accent color when focused */}
      <View style={[
        styles.inputBox,
        isFocused && styles.inputBoxFocused,
        errorMessage ? styles.inputBoxError : null,
      ]}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#6E6D8A"
          secureTextEntry={shouldHideText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
        />

        {/* Show/Hide toggle — only visible on password fields */}
        {secureText && (
          <TouchableOpacity
            onPress={() => setIsPasswordVisible(prev => !prev)}
            style={styles.eyeButton}
          >
            <Text style={styles.eyeIcon}>
              {isPasswordVisible ? '🙈' : '👁️'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Error message — only shown when errorMessage is non-empty */}
      {errorMessage ? (
        <Text style={styles.errorText}>⚠ {errorMessage}</Text>
      ) : null}

    </View>
    )
}

export default CustomeInput({

    label,
     value, 
     onChangeText,
      placeholder, 
        secureText = false,
        errorMessage = '',
        keyboardType = 'default',
        autoCapitalize = 'none' ,     
})

const styles = StyleSheet.create({
    wrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#A89BFC',
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E2A',
    borderWidth: 1.5,
    borderColor: '#2A2A3C',
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  inputBoxFocused: {
    borderColor: '#7C6EFA',
  },
  inputBoxError: {
    borderColor: '#F87171',
  },
  input: {
    flex: 1,
    paddingVertical: 13,
    fontSize: 14,
    color: '#F1F0FF',
  },
  eyeButton: {
    paddingLeft: 10,
    paddingVertical: 10,
  },
  eyeIcon: {
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    color: '#F87171',
    marginTop: 5,
    marginLeft: 4,
  },
})