import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AlertTriangle, CheckCircle2, Info, LogOut, XCircle } from 'lucide-react-native';
import { COLORS, GRADIENTS, SHADOWS } from '../theme/colors';
import { TYPOGRAPHY } from '../theme/typography';

const DialogContext = createContext({ alert: async () => {}, confirm: async () => false });

const ICONS = {
  info: { Icon: Info, color: COLORS.primary, bg: COLORS.primaryLight },
  success: { Icon: CheckCircle2, color: COLORS.success, bg: '#ECFDF5' },
  danger: { Icon: XCircle, color: COLORS.danger, bg: '#FEF2F2' },
  warning: { Icon: AlertTriangle, color: '#D97706', bg: '#FFFBEB' },
  logout: { Icon: LogOut, color: COLORS.danger, bg: '#FEF2F2' },
};

export const DialogProvider = ({ children }) => {
  const [dialog, setDialog] = useState(null);
  const resolverRef = useRef(null);

  const close = useCallback((result) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setDialog(null);
    if (resolve) resolve(result);
  }, []);

  const confirm = useCallback((options = {}) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({
        type: 'confirm',
        tone: options.tone || 'warning',
        title: options.title || 'Confirm',
        message: options.message || '',
        confirmText: options.confirmText || 'Confirm',
        cancelText: options.cancelText || 'Cancel',
        destructive: Boolean(options.destructive),
      });
    });
  }, []);

  const alert = useCallback((options = {}) => {
    return new Promise((resolve) => {
      resolverRef.current = resolve;
      setDialog({
        type: 'alert',
        tone: options.tone || 'info',
        title: options.title || '',
        message: options.message || '',
        confirmText: options.confirmText || 'OK',
        destructive: false,
      });
    });
  }, []);

  const value = useMemo(() => ({ confirm, alert }), [confirm, alert]);
  const iconDef = ICONS[dialog?.tone] || ICONS.info;
  const Icon = iconDef.Icon;

  return (
    <DialogContext.Provider value={value}>
      {children}
      <Modal visible={!!dialog} transparent animationType="fade" onRequestClose={() => close(false)}>
        <View style={styles.overlay}>
          <View style={styles.card}>
            <View style={[styles.iconWrap, { backgroundColor: iconDef.bg }]}>
              <Icon size={24} color={iconDef.color} />
            </View>
            <Text style={styles.title}>{dialog?.title}</Text>
            {dialog?.message ? <Text style={styles.message}>{dialog.message}</Text> : null}

            <View style={styles.actions}>
              {dialog?.type === 'confirm' ? (
                <TouchableOpacity style={styles.cancelBtn} onPress={() => close(false)} activeOpacity={0.85}>
                  <Text style={styles.cancelText}>{dialog.cancelText}</Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                style={[styles.confirmWrap, dialog?.type !== 'confirm' && { flex: 1 }]}
                onPress={() => close(true)}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={dialog?.destructive ? [COLORS.danger, '#B91C1C'] : GRADIENTS.primary}
                  style={styles.confirmBtn}
                >
                  <Text style={styles.confirmText}>{dialog?.confirmText}</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </DialogContext.Provider>
  );
};

export const useDialog = () => useContext(DialogContext);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15,23,42,0.45)',
    justifyContent: 'center',
    paddingHorizontal: 26,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 24,
    padding: 22,
    alignItems: 'center',
    ...SHADOWS.strong,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  title: {
    ...TYPOGRAPHY.h3,
    fontSize: 19,
    color: COLORS.text,
    textAlign: 'center',
  },
  message: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    marginTop: 20,
    width: '100%',
  },
  cancelBtn: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  cancelText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  confirmWrap: {
    flex: 1.2,
    borderRadius: 12,
    overflow: 'hidden',
  },
  confirmBtn: {
    height: 46,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  confirmText: {
    ...TYPOGRAPHY.bodySmall,
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.white,
  },
});
