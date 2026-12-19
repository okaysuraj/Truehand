import React, { useEffect, useRef, useState } from 'react';
import { Keyboard, Switch, TouchableWithoutFeedback, View, StyleSheet } from 'react-native';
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
import { Reveal, LoadingState, StatusPill } from '../../components/ui/Feedback';
import Icon from '../../components/ui/Icon';
import { sellerService } from '../../services/sellerService';
import { useAuthStore } from '../../store/useAuthStore';
import { colors, typography, radii } from '../../theme/theme';

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const GSTIN_REGEX = /^[0-9A-Z]{15}$/;
const BANK_REGEX = /^\d{6,34}$/;

export default function SellerSignupScreen({ navigation, kycOnly = false }) {
  const user = useAuthStore((state) => state.user);
  const userId = user?.id;
  const register = useAuthStore((state) => state.register);
  const { highContrast } = useAccessibility();

  const showKycFlow = kycOnly || !!userId;

  // --- Mode A: Prospective artisan account registration ---
  const [accountForm, setAccountForm] = useState({
    fullName: '',
    studioName: '',
    email: '',
    password: '',
  });
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [regBusy, setRegBusy] = useState(false);
  const [regError, setRegError] = useState('');
  const studioRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);

  const updateAccount = (key) => (value) => {
    setAccountForm((current) => ({ ...current, [key]: value }));
    if (regError) setRegError('');
  };

  async function submitAccount() {
    Keyboard.dismiss();
    if (regBusy) return;
    if (!accountForm.fullName.trim() || !accountForm.studioName.trim()) {
      setRegError('Please enter your full name and studio name.');
      return;
    }
    if (!accountForm.email.trim()) {
      setRegError('Please enter a valid email address.');
      return;
    }
    if (accountForm.password.length < 8) {
      setRegError('Password must be at least 8 characters.');
      return;
    }
    if (!acceptedTerms) {
      setRegError('Please accept the Artisan Terms and Privacy Policy to continue.');
      return;
    }
    setRegBusy(true);
    setRegError('');
    try {
      const [firstName, ...rest] = accountForm.fullName.trim().split(/\s+/);
      await register({
        firstName: firstName || '',
        lastName: rest.join(' '),
        email: accountForm.email.trim(),
        password: accountForm.password,
        role: 'SELLER',
        studioName: accountForm.studioName.trim(),
      });
      navigation.replace('OTPVerification', { email: accountForm.email.trim() });
    } catch (failure) {
      setRegError(
        failure?.message || 'Unable to create your artisan account. Please retry.',
      );
    } finally {
      setRegBusy(false);
    }
  }

  // --- Mode B: Post-verification 2-step KYC & bank verification ---
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    businessName: '',
    panNumber: '',
    gstNumber: '',
    bankAccountNumber: '',
    confirmBankAccountNumber: '',
    ifscCode: '',
  });
  const [existingProfile, setExistingProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!userId) {
      setExistingProfile(null);
      return;
    }
    let active = true;
    setLoadingProfile(true);
    sellerService
      .getSellerProfile(userId)
      .then((profile) => {
        if (!active || !profile) return;
        setExistingProfile(profile);
        setForm((current) => ({
          ...current,
          businessName: current.businessName || profile.businessName || '',
          gstNumber: current.gstNumber || profile.gstNumber || '',
          ifscCode: current.ifscCode || profile.ifscCode || '',
        }));
      })
      .catch(() => {
        // 404 is expected when the seller has not submitted KYC yet.
      })
      .finally(() => {
        if (active) setLoadingProfile(false);
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError('');
  };

  const trimmedPan = form.panNumber.trim().toUpperCase();
  const trimmedGst = form.gstNumber.trim().toUpperCase();
  const trimmedIfsc = form.ifscCode.trim().toUpperCase();
  const trimmedBank = form.bankAccountNumber.trim();
  const trimmedConfirmBank = form.confirmBankAccountNumber.trim();

  const validPan = PAN_REGEX.test(trimmedPan);
  const validGst = !trimmedGst || GSTIN_REGEX.test(trimmedGst);
  const validIfsc = IFSC_REGEX.test(trimmedIfsc);
  const validBankNum = BANK_REGEX.test(trimmedBank);
  const bankMatch = trimmedBank === trimmedConfirmBank;

  const step1Valid = form.businessName.trim().length >= 2 && validPan && validGst;
  const step2Valid = validBankNum && bankMatch && validIfsc;
  const valid = step === 1 ? step1Valid : step2Valid;

  async function next() {
    if (busy) return;
    if (step === 1) {
      if (form.businessName.trim().length < 2) {
        setError('Please enter your studio or business name.');
        return;
      }
      if (!validPan) {
        setError('Please enter a valid 10-character PAN (e.g. ABCDE1234F).');
        return;
      }
      if (!validGst) {
        setError('GSTIN must be 15 alphanumeric characters, or leave blank.');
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
      const updated = await sellerService.submitKYC(userId, {
        businessName: form.businessName.trim(),
        panNumber: trimmedPan,
        gstNumber: trimmedGst || undefined,
        bankAccountNumber: trimmedBank,
        ifscCode: trimmedIfsc,
      });
      setExistingProfile(updated);
      setSaved(true);
    } catch (failure) {
      setError(
        failure.response?.data?.error ||
          failure.message ||
          'Unable to submit your artisan verification. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }

  // Render hardened seller registration when unauthenticated (unless explicitly KYC-only)
  if (!showKycFlow) {
    return (
      <Screen
        navigation={navigation}
        title="Join the Circle"
        subtitle="Create your artisan account. You’ll verify your email link before completing studio KYC."
        keyboard
        contentStyle={{ gap: 20 }}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={{ gap: 18 }}>
            <Notice error>{regError}</Notice>

            <Field
              label="Full name"
              placeholder="e.g. Elias Thorne"
              value={accountForm.fullName}
              onChangeText={updateAccount('fullName')}
              autoComplete="name"
              textContentType="name"
              returnKeyType="next"
              onSubmitEditing={() => studioRef.current?.focus()}
            />

            <Field
              ref={studioRef}
              label="Studio name"
              placeholder="e.g. Thorne & Co. Ceramics"
              value={accountForm.studioName}
              onChangeText={updateAccount('studioName')}
              returnKeyType="next"
              onSubmitEditing={() => emailRef.current?.focus()}
            />

            <Field
              ref={emailRef}
              label="Email address"
              placeholder="elias@thorneceramics.com"
              value={accountForm.email}
              onChangeText={updateAccount('email')}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <Field
              ref={passwordRef}
              label="Password"
              placeholder="Create a password"
              hint="Use at least 8 characters."
              value={accountForm.password}
              onChangeText={updateAccount('password')}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="done"
              onSubmitEditing={submitAccount}
            />

            <TouchableOpacity
              accessibilityRole="button"
              onPress={() => setShowPassword((current) => !current)}
              style={{ alignSelf: 'flex-start', minHeight: 36, justifyContent: 'center' }}
            >
              <Text style={{ ...typography.labelSm, color: colors.primary }}>
                {showPassword ? 'Hide password' : 'Show password'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              accessibilityRole="checkbox"
              accessibilityLabel="Accept Artisan Terms and Privacy Policy"
              accessibilityState={{ checked: acceptedTerms }}
              onPress={() => setAcceptedTerms(!acceptedTerms)}
              style={{
                flexDirection: 'row',
                gap: 14,
                alignItems: 'center',
                minHeight: 44,
                paddingVertical: 4,
              }}
            >
              <Switch
                accessibilityLabel="Accept Artisan Terms and Privacy Policy"
                value={acceptedTerms}
                onValueChange={setAcceptedTerms}
                trackColor={{ true: colors.primary }}
              />
              <View style={{ flex: 1 }}>
                <Text style={{ ...typography.bodySm, color: colors.outline }}>
                  I agree to the Artisan Terms and Privacy Policy.
                </Text>
              </View>
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16 }}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Feature', { feature: 'terms' })}
                style={{ minHeight: 44, justifyContent: 'center' }}
              >
                <Text style={{ ...typography.labelSm, color: colors.primary }}>
                  Artisan terms
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => navigation.navigate('Feature', { feature: 'privacy' })}
                style={{ minHeight: 44, justifyContent: 'center' }}
              >
                <Text style={{ ...typography.labelSm, color: colors.primary }}>
                  Privacy policy
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ gap: 12, marginTop: 4 }}>
              <Button
                busy={regBusy}
                disabled={
                  regBusy ||
                  !acceptedTerms ||
                  !accountForm.fullName.trim() ||
                  !accountForm.studioName.trim() ||
                  !accountForm.email.trim() ||
                  accountForm.password.length < 8
                }
                onPress={submitAccount}
              >
                Apply to sell
              </Button>
              <Button
                variant="plain"
                onPress={() => navigation.navigate('Login')}
              >
                Already an artisan? Sign in
              </Button>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Screen>
    );
  }

  return (
    <Screen
      navigation={{
        ...navigation,
        canGoBack: () => step > 1 || navigation.canGoBack(),
        goBack: () => (step > 1 ? setStep(1) : navigation.goBack()),
      }}
      title="Artisan verification"
      subtitle="Verify your workshop identity and payout bank details."
      scrollKey={step}
      footer={
        userId &&
        !saved &&
        !loadingProfile && (
          <Button
            busy={busy}
            disabled={!valid || busy}
            onPress={next}
          >
            {step === 1 ? 'Continue to payout details' : 'Submit artisan verification'}
          </Button>
        )
      }
    >
      <Notice error>{error}</Notice>

      {!userId ? (
        <EmptyState
          icon="storefront-outline"
          title="Sign in to verify your studio"
          message="Sign in with your verified artisan account to submit KYC and banking details."
          action="Sign in"
          onAction={() => navigation.navigate('Login')}
        />
      ) : loadingProfile ? (
        <LoadingState label="Checking your verification status…" />
      ) : saved ? (
        <EmptyState
          icon="checkmark-circle-outline"
          title="Artisan verification received"
          message="Our curation team will review your business and banking verification within 24–48 hours."
          action="Go to studio dashboard"
          onAction={() => navigation.navigate('SellerDashboard')}
        />
      ) : (
        <View style={styles.container}>
          {existingProfile?.kycStatus && (
            <Group style={styles.statusCard}>
              <View style={styles.statusHeader}>
                <Text style={typography.labelMd}>Current verification status</Text>
                <StatusPill value={existingProfile.kycStatus} />
              </View>
              {existingProfile.rejectionReason && (
                <Text style={{ ...typography.bodySm, color: colors.error }}>
                  {existingProfile.rejectionReason}
                </Text>
              )}
              <Text style={styles.sectionSub}>
                Saved PAN: {existingProfile.panNumber || 'Not provided'} · Bank:{' '}
                {existingProfile.bankAccountNumber || 'Not provided'}
              </Text>
            </Group>
          )}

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
                  error={
                    form.gstNumber && !validGst
                      ? 'GSTIN must be 15 alphanumeric characters'
                      : undefined
                  }
                />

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
  statusCard: {
    padding: 16,
    gap: 8,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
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
