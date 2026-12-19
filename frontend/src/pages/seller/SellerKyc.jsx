import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";
import api from "../../services/api";
import Icon from "../../components/Icon";

const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
const IFSC_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const GSTIN_REGEX = /^[0-9A-Z]{15}$/;
const BANK_REGEX = /^\d{6,34}$/;

export default function SellerKyc() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [existingProfile, setExistingProfile] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    businessName: "",
    panNumber: "",
    gstNumber: "",
    bankAccountNumber: "",
    confirmBankAccountNumber: "",
    ifscCode: "",
  });

  useEffect(() => {
    if (!user?.id) {
      setLoadingProfile(false);
      return;
    }
    let active = true;
    setLoadingProfile(true);
    api
      .get(`/seller/${user.id}/kyc`)
      .then(({ data }) => {
        if (!active || !data) return;
        setExistingProfile(data);
        setForm((current) => ({
          ...current,
          businessName: current.businessName || data.businessName || "",
          gstNumber: current.gstNumber || data.gstNumber || "",
          ifscCode: current.ifscCode || data.ifscCode || "",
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
  }, [user?.id]);

  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError("");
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

  const handleContinue = (e) => {
    e.preventDefault();
    if (form.businessName.trim().length < 2) {
      setError("Please enter your studio or business name.");
      return;
    }
    if (!validPan) {
      setError("Please enter a valid 10-character PAN (e.g. ABCDE1234F).");
      return;
    }
    if (!validGst) {
      setError("GSTIN must be 15 alphanumeric characters, or leave blank.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (!validBankNum) {
      setError("Please enter a valid bank account number (6 to 34 digits).");
      return;
    }
    if (!bankMatch) {
      setError("Bank account numbers do not match.");
      return;
    }
    if (!validIfsc) {
      setError("Please enter a valid 11-character IFSC code (e.g. HDFC0001234).");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(`/seller/${user.id}/kyc`, {
        businessName: form.businessName.trim(),
        panNumber: trimmedPan,
        gstNumber: trimmedGst || undefined,
        bankAccountNumber: trimmedBank,
        ifscCode: trimmedIfsc,
      });
      setExistingProfile(data);
      setSaved(true);
    } catch (failure) {
      setError(
        failure.response?.data?.error ||
          failure.message ||
          "Unable to submit your artisan verification. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="pt-28 pb-20 px-6 max-w-2xl mx-auto min-h-screen space-y-6">
      <div className="space-y-2">
        <Link to="/seller/dashboard" className="text-sm text-forest-green underline">
          Back to studio dashboard
        </Link>
        <h1 className="font-display-lg text-3xl md:text-4xl text-forest-green">
          Artisan verification
        </h1>
        <p className="font-body-md text-on-surface-variant">
          Verify your workshop identity and payout bank details.
        </p>
      </div>

      {error && (
        <p role="alert" className="p-4 rounded-lg bg-error-container text-on-error-container text-sm">
          {error}
        </p>
      )}

      {loadingProfile ? (
        <p role="status" className="text-on-surface-variant">
          Checking your verification status...
        </p>
      ) : saved ? (
        <section className="p-8 bg-white rounded-xl border border-outline-variant/40 space-y-4 text-center">
          <Icon name="checkCircle" size={44} className="text-forest-green mx-auto" />
          <h2 className="font-headline-md text-2xl text-forest-green">
            Artisan verification received
          </h2>
          <p className="text-on-surface-variant text-sm">
            Our curation team will review your business and banking verification within 24–48 hours.
          </p>
          <Link
            to="/seller/dashboard"
            className="inline-block px-6 py-3 bg-forest-green text-white rounded-lg font-label-md text-xs uppercase tracking-widest"
          >
            Go to studio dashboard
          </Link>
        </section>
      ) : (
        <div className="space-y-6">
          {existingProfile?.kycStatus && (
            <section className="p-5 bg-white rounded-xl border border-outline-variant/40 space-y-2">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-label-md text-sm text-charcoal">
                  Current verification status
                </h2>
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-surface-container text-forest-green">
                  {existingProfile.kycStatus}
                </span>
              </div>
              {existingProfile.rejectionReason && (
                <p className="text-sm text-error-red">{existingProfile.rejectionReason}</p>
              )}
              <p className="text-xs text-on-surface-variant">
                Saved PAN: {existingProfile.panNumber || "Not provided"} · Bank:{" "}
                {existingProfile.bankAccountNumber || "Not provided"}
              </p>
            </section>
          )}

          <div className="grid grid-cols-2 gap-3" role="tablist" aria-label="Verification steps">
            {[
              ["Workshop identity", 1],
              ["Bank & payouts", 2],
            ].map(([label, num]) => {
              const active = step === num;
              const past = step > num;
              return (
                <button
                  key={num}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  disabled={step === 1 && num === 2}
                  onClick={() => setStep(num)}
                  className={`flex items-center gap-2.5 p-3 rounded-lg border text-left transition-colors ${
                    active
                      ? "bg-[#E6EFE8] border-forest-green text-forest-green"
                      : "bg-white border-outline-variant/40 text-on-surface-variant"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs flex items-center justify-center ${
                      active || past ? "bg-forest-green text-white" : "bg-surface-container text-outline"
                    }`}
                  >
                    {past ? <Icon name="check" size={14} /> : num}
                  </span>
                  <span className="text-sm font-medium">{label}</span>
                </button>
              );
            })}
          </div>

          {step === 1 ? (
            <form
              onSubmit={handleContinue}
              className="p-6 md:p-8 bg-white rounded-xl border border-outline-variant/40 space-y-5"
            >
              <div className="space-y-1">
                <h2 className="font-headline-md text-2xl text-charcoal">
                  The name behind your craft
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Tell us your artisan studio name and legal verification details.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kyc-business" className="block text-sm font-medium text-charcoal">
                  Studio or business name
                </label>
                <input
                  id="kyc-business"
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => update("businessName", e.target.value)}
                  placeholder="e.g. Clay & Kiln Studio, Varanasi Weaves"
                  className="w-full p-3 border border-outline-variant rounded-lg bg-surface-container-lowest focus:outline-none focus:border-forest-green"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kyc-pan" className="block text-sm font-medium text-charcoal">
                  PAN number
                </label>
                <input
                  id="kyc-pan"
                  type="text"
                  maxLength={10}
                  required
                  value={form.panNumber}
                  onChange={(e) => update("panNumber", e.target.value.toUpperCase())}
                  placeholder="e.g. ABCDE1234F"
                  className="w-full p-3 border border-outline-variant rounded-lg bg-surface-container-lowest uppercase focus:outline-none focus:border-forest-green"
                />
                <p className="text-xs text-on-surface-variant">
                  10-character Permanent Account Number for tax reporting.
                </p>
                {form.panNumber && !validPan && (
                  <p className="text-xs text-error-red">
                    Format must be 5 letters, 4 digits, 1 letter.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kyc-gst" className="block text-sm font-medium text-charcoal">
                  GSTIN number (optional)
                </label>
                <input
                  id="kyc-gst"
                  type="text"
                  maxLength={15}
                  value={form.gstNumber}
                  onChange={(e) => update("gstNumber", e.target.value.toUpperCase())}
                  placeholder="15-character GST registration"
                  className="w-full p-3 border border-outline-variant rounded-lg bg-surface-container-lowest uppercase focus:outline-none focus:border-forest-green"
                />
                {form.gstNumber && !validGst && (
                  <p className="text-xs text-error-red">
                    GSTIN must be 15 alphanumeric characters.
                  </p>
                )}
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-[#E6EFE8] text-forest-green text-xs leading-relaxed">
                <Icon name="leaf" size={20} />
                <div>
                  <strong className="block mb-0.5">TrueHand Craftsmanship Promise</strong>
                  By continuing, you certify that all listed creations are authentically handmade,
                  hand-finished, or small-batch artisan goods.
                </div>
              </div>

              <button
                type="submit"
                disabled={!step1Valid}
                className="w-full py-3.5 bg-forest-green text-white rounded-lg font-label-md text-xs uppercase tracking-widest disabled:opacity-50"
              >
                Continue to payout details
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-6 md:p-8 bg-white rounded-xl border border-outline-variant/40 space-y-5"
            >
              <div className="space-y-1">
                <h2 className="font-headline-md text-2xl text-charcoal">
                  Where your earnings go
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Proceeds from your sales are deposited directly into this account.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kyc-bank" className="block text-sm font-medium text-charcoal">
                  Bank account number
                </label>
                <input
                  id="kyc-bank"
                  type="password"
                  inputMode="numeric"
                  maxLength={34}
                  required
                  value={form.bankAccountNumber}
                  onChange={(e) => update("bankAccountNumber", e.target.value)}
                  placeholder="6 to 34 digits"
                  className="w-full p-3 border border-outline-variant rounded-lg bg-surface-container-lowest focus:outline-none focus:border-forest-green"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kyc-bank-confirm" className="block text-sm font-medium text-charcoal">
                  Confirm bank account number
                </label>
                <input
                  id="kyc-bank-confirm"
                  type="text"
                  inputMode="numeric"
                  maxLength={34}
                  required
                  value={form.confirmBankAccountNumber}
                  onChange={(e) => update("confirmBankAccountNumber", e.target.value)}
                  placeholder="Re-enter to ensure payout accuracy"
                  className="w-full p-3 border border-outline-variant rounded-lg bg-surface-container-lowest focus:outline-none focus:border-forest-green"
                />
                {form.confirmBankAccountNumber && !bankMatch && (
                  <p className="text-xs text-error-red">Bank account numbers do not match.</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="kyc-ifsc" className="block text-sm font-medium text-charcoal">
                  Bank IFSC code
                </label>
                <input
                  id="kyc-ifsc"
                  type="text"
                  maxLength={11}
                  required
                  value={form.ifscCode}
                  onChange={(e) => update("ifscCode", e.target.value.toUpperCase())}
                  placeholder="e.g. HDFC0001234, SBIN0000456"
                  className="w-full p-3 border border-outline-variant rounded-lg bg-surface-container-lowest uppercase focus:outline-none focus:border-forest-green"
                />
                <p className="text-xs text-on-surface-variant">
                  11-character code printed on your passbook or cheque.
                </p>
                {form.ifscCode && !validIfsc && (
                  <p className="text-xs text-error-red">
                    IFSC must be 4 letters, 0, then 6 alphanumeric characters.
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-6 py-3.5 border border-outline-variant text-charcoal rounded-lg font-label-md text-xs uppercase tracking-widest"
                >
                  Back to studio details
                </button>
                <button
                  type="submit"
                  disabled={!step2Valid || busy}
                  className="flex-1 py-3.5 bg-forest-green text-white rounded-lg font-label-md text-xs uppercase tracking-widest disabled:opacity-50"
                >
                  {busy ? "Submitting..." : "Submit artisan verification"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </main>
  );
}
