import { ReactNode } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
  TextInputProps,
} from 'react-native';
import { colors, fonts } from '@/constants/theme';

// Piezas pequeñas que comparten las pantallas de "Administrar tienda".

export function Card({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={ui.card}>
      {title ? <Text style={ui.cardTitle}>{title}</Text> : null}
      {children}
    </View>
  );
}

export function Field({
  label,
  hint,
  ...props
}: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={ui.label}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.faint}
        {...props}
        style={[ui.input, props.multiline && ui.textArea, props.style]}
      />
      {hint ? <Text style={ui.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  busy,
  disabled,
  icon,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  busy?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
}) {
  const off = disabled || busy;
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      accessibilityRole="button"
      style={({ pressed }) => [
        ui.button,
        variant === 'secondary' && ui.buttonSecondary,
        variant === 'danger' && ui.buttonDanger,
        off && { opacity: 0.55 },
        pressed && { opacity: 0.85 },
      ]}
    >
      {busy ? (
        <ActivityIndicator color={variant === 'secondary' ? colors.wine : colors.cream} />
      ) : (
        <>
          {icon}
          <Text style={[ui.buttonText, variant === 'secondary' && ui.buttonTextSecondary]}>
            {label}
          </Text>
        </>
      )}
    </Pressable>
  );
}

export function Message({ text, tone }: { text: string; tone: 'error' | 'ok' }) {
  return (
    <Text style={[ui.message, tone === 'error' ? ui.messageError : ui.messageOk]}>{text}</Text>
  );
}

export const ui = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 14,
  },
  cardTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 21,
    color: colors.ink,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  hint: {
    fontSize: 12,
    color: colors.muted,
  },
  input: {
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 16,
    color: colors.ink,
  },
  textArea: {
    height: 90,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  button: {
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.wine,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
  },
  buttonSecondary: {
    backgroundColor: colors.card,
    borderWidth: 1.5,
    borderColor: colors.wine,
  },
  buttonDanger: {
    backgroundColor: colors.danger,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.cream,
  },
  buttonTextSecondary: {
    color: colors.wine,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    padding: 12,
    borderRadius: 10,
  },
  messageError: {
    color: colors.danger,
    backgroundColor: colors.dangerTint,
  },
  messageOk: {
    color: colors.success,
    backgroundColor: '#F0FDF4',
  },
});
