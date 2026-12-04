import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Screen,
  Text,
  Field,
  Button,
  Group,
  Notice,
  EmptyState,
  TouchableOpacity,
  useAccessibility,
} from '../../components/ui';
import { Reveal } from '../../components/ui/Feedback';
import Icon from '../../components/ui/Icon';
import { sellerService } from '../../services/sellerService';
import { useAuthStore } from '../../store/useAuthStore';
import { colors, typography, radii } from '../../theme/theme';

export default function SellerSignupScreen({ navigation }) {
  const userId = useAuthStore((state) => state.user?.id);
  const { highContrast } = useAccessibility();

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    businessName: '',
    panNumber: '',
    gstNumber: '',
    bankAccountNumber: '',
    confirmBankAccountNumber: '',
    ifscCode: '',
  });

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError('');
  };

  const validPan = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(form.panNumber.trim().toUpperCase());
  const validIfsc = /^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifscCode.trim().toUpperCase());
  const validBankNum = /^\d{6,34}$/.test(form.bankAccountNumber.trim());
  const bankMatch =
    form.bankAccountNumber.trim() === form.confirmBankAccountNumber.trim();

  const step1Valid = form.businessName.trim().length >= 2 && validPan;
  const step2Valid = validBankNum && bankMatch && validIfsc;

  const valid = step === 1 ? step1Valid : step2Valid;

  async function next() {
    if (busy) return;
    if (step === 1) {
      if (!form.businessName.trim()) {
        setError('Please enter your studio or business name.');
        return;
      }
      if (!validPan) {
        setError('Please enter a valid 10-character PAN (e.g. ABCDE1234F).');
        return;
      }
      setStep(2);
      setError('');
      return;
    }

    if (!validBankNum) {
      setError('Please enter a valid bank account number (6 to 34 digits).');
      return;
    }
    if (!bankMatch) {
      setError('Bank account numbers do not match.');
      return;
    }
    if (!validIfsc) {
      setError('Please enter a valid 11-character IFSC code (e.g. HDFC0001234).');
      return;
    }

    setBusy(true);
    setError('');
    try {
      await sellerService.submitKYC(userId, {
        businessName: form.businessName.trim(),
        panNumber: form.panNumber.trim().toUpperCase(),
        gstNumber: form.gstNumber.trim().toUpperCase() || undefined,
        bankAccountNumber: form.bankAccountNumber.trim(),
        ifscCode: form.ifscCode.trim().toUpperCase(),
      });
      setSaved(true);
    } catch (failure) {
      setError(
        failure.message ||
          'Unable to submit your artisan application. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen
      navigation={{
        ...navigation,
        canGoBack: () => step > 1 || navigation.canGoBack(),
        goBack: () => (step > 1 ? setStep(1) : navigation.goBack()),
      }}
      title="Become an artisan"
      subtitle="Share your craft with patrons who appreciate human handiwork."
      scrollKey={step}
      footer={
        userId &&
        !saved && (
          <Button
            busy={busy}
            disabled={!valid || busy}
            onPress={next}
          >
            {step === 1 ? 'Continue to payout details' : 'Submit artisan application'}
          </Button>
        )
      }
    >
      <Notice error>{error}</Notice>

      {!userId ? (
        <EmptyState
          icon="storefront-outline"
          title="Sign in to apply as maker"
          message="Join our verified artisan community and begin selling your handmade pieces."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : saved ? (
        <EmptyState
          icon="checkmark-circle-outline"
          title="Artisan application received"
          message="Our curation team will review your business and banking verification within 24–48 hours."
          action="Go to studio dashboard"
          onAction={() => navigation.navigate('SellerDashboard')}
        />
      ) : (
        <View style={styles.container}>
          {/* Stepper Header */}
          <View style={styles.stepperContainer}>
            {[
              ['Workshop identity', 1],
              ['Bank & payouts', 2],
            ].map(([title, num]) => {
              const isActive = step === num;
              const isPast = step > num;
              return (
                <TouchableOpacity
                  key={num}
                  disabled={step === 1 && num === 2}
                  onPress={() => setStep(num)}
                  style={[
                    styles.stepPill,
                    isActive && styles.stepPillActive,
                    highContrast && styles.contrastBorder,
                  ]}
                >
                  <View
                    style={[
                      styles.stepNum,
                      isActive && styles.stepNumActive,
                      isPast && styles.stepNumPast,
                    ]}
                  >
                    {isPast ? (
                      <Icon name="checkmark" size={14} color="#fff" />
                    ) : (
                      <Text
                        style={[
                          styles.stepNumText,
                          isActive && styles.stepNumTextActive,
                        ]}
                      >
                        {num}
                      </Text>
                    )}
                  </View>
                  <Text
                    style={[
                      styles.stepTitle,
                      isActive && styles.stepTitleActive,
                    ]}
                  >
                    {title}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Reveal key={step} style={{ gap: 18 }}>
            {step === 1 ? (
              <>
                <View style={styles.sectionHeader}>
                  <Text accessibilityRole="header" style={typography.headlineMd}>
                    The name behind your craft
                  </Text>
                  <Text style={styles.sectionSub}>
                    Tell us your artisan studio name and legal verification details.
                  </Text>
                </View>

                <Field
                  label="Studio or business name"
                  placeholder="e.g. Clay & Kiln Studio, Varanasi Weaves"
                  value={form.businessName}
                  onChangeText={(v) => update('businessName', v)}
                  editable={!busy}
                />

                <Field
                  label="PAN number"
                  hint="10-character Permanent Account Number for tax reporting."
                  placeholder="e.g. ABCDE1234F"
                  autoCapitalize="characters"
                  maxLength={10}
                  value={form.panNumber}
                  onChangeText={(v) => update('panNumber', v.toUpperCase())}
                  editable={!busy}
                  error={
                    form.panNumber && !validPan
                      ? 'Format must be 5 letters, 4 digits, 1 letter'
                      : undefined
                  }
                />

                <Field
                  label="GSTIN number (optional)"
                  hint="Required if your annual craft turnover exceeds statutory thresholds."
                  placeholder="15-character GST registration"
                  autoCapitalize="characters"
                  maxLength={15}
                  value={form.gstNumber}
                  onChangeText={(v) => update('gstNumber', v.toUpperCase())}
                  editable={!busy}
                />

                {/* Artisan Pledge Banner */}
                <View style={styles.pledgeCard}>
                  <Icon name="leaf-outline" size={22} color={colors.primary} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.labelSm, { color: colors.primary }]}>
                      TrueHand Craftsmanship Promise
                    </Text>
                    <Text style={styles.pledgeText}>
                      By continuing, you certify that all listed creations are authentically handmade, hand-finished, or small-batch artisan goods.
                    </Text>
                  </View>
                </View>
              </>
            ) : (
              <>
                <View style={styles.sectionHeader}>
                  <Text accessibilityRole="header" style={typography.headlineMd}>
                    Where your earnings go
                  </Text>
                  <Text style={styles.sectionSub}>
                    Proceeds from your sales are deposited directly into this account.
                  </Text>
                </View>

                <Field
                  label="Bank account number"
                  placeholder="6 to 34 digits"
                  keyboardType="number-pad"
                  maxLength={34}
                  secureTextEntry
                  value={form.bankAccountNumber}
                  onChangeText={(v) => update('bankAccountNumber', v)}
                  editable={!busy}
                />

                <Field
                  label="Confirm bank account number"
                  placeholder="Re-enter to ensure payout accuracy"
                  keyboardType="number-pad"
                  maxLength={34}
                  value={form.confirmBankAccountNumber}
                  onChangeText={(v) => update('confirmBankAccountNumber', v)}
                  editable={!busy}
                  error={
                    form.confirmBankAccountNumber && !bankMatch
                      ? 'Bank account numbers do not match'
                      : undefined
                  }
                />

                <Field
                  label="Bank IFSC code"
                  hint="11-character code printed on your passbook or cheque."
                  placeholder="e.g. HDFC0001234, SBIN0000456"
                  autoCapitalize="characters"
                  maxLength={11}
                  value={form.ifscCode}
                  onChangeText={(v) => update('ifscCode', v.toUpperCase())}
                  editable={!busy}
                  error={
                    form.ifscCode && !validIfsc
                      ? 'IFSC must be 4 letters, 0, then 6 alphanumeric characters'
                      : undefined
                  }
                />

                <Button
                  variant="plain"
                  icon="arrow-back-outline"
                  onPress={() => setStep(1)}
                >
                  Back to studio details
                </Button>
              </>
            )}
          </Reveal>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 20,
  },
  stepperContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  stepPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 10,
    borderRadius: radii.small,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.separator,
  },
  stepPillActive: {
    backgroundColor: '#E6EFE8',
    borderColor: colors.primary,
  },
  contrastBorder: {
    borderWidth: 2,
    borderColor: colors.charcoal,
  },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EAEEE8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumActive: {
    backgroundColor: colors.primary,
  },
  stepNumPast: {
    backgroundColor: colors.primary,
  },
  stepNumText: {
    ...typography.caption,
    color: colors.outline,
    fontWeight: '700',
  },
  stepNumTextActive: {
    color: '#fff',
  },
  stepTitle: {
    ...typography.labelSm,
    color: colors.outline,
  },
  stepTitleActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  sectionHeader: {
    gap: 4,
  },
  sectionSub: {
    ...typography.bodySm,
    color: colors.outline,
    lineHeight: 18,
  },
  pledgeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.small,
    backgroundColor: '#E6EFE8',
    marginTop: 4,
  },
  pledgeText: {
    ...typography.caption,
    color: colors.primary,
    lineHeight: 16,
  },
});
