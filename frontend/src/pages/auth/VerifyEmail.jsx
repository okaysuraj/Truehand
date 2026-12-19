import React, { useEffect, useRef, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthProvider";
import Icon from "../../components/Icon";

function extractCode(input) {
  const value = (input || "").trim();
  if (!value) return "";
  if (!value.includes("://") && !value.includes("?")) return value;
  try {
    const query = value.split("?")[1]?.split("#")[0] || "";
    const params = new URLSearchParams(query);
    return (params.get("oobCode") || params.get("token") || "").trim();
  } catch {
    return value;
  }
}

const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const { verifyEmail } = useAuth();
  const email = searchParams.get("email");
  const token = extractCode(searchParams.get("oobCode") || searchParams.get("token"));
  const [manualInput, setManualInput] = useState("");
  const [phase, setPhase] = useState(token ? "verifying" : "waiting");
  const [status, setStatus] = useState(
    token
      ? "Verifying your email..."
      : email
        ? `We sent a verification link to ${email}. Open the link to activate your account.`
        : "Open the verification link sent to your email, then sign in.",
  );
  const [error, setError] = useState(null);
  const request = useRef(null);

  const runVerification = (rawCode) => {
    const code = extractCode(rawCode);
    if (!code) {
      setError("Paste the verification link or code from your email.");
      return;
    }
    setError(null);
    setPhase("verifying");
    setStatus("Verifying your email...");
    if (request.current?.token !== code) {
      request.current = { token: code, promise: verifyEmail(code) };
    }
    return request.current.promise
      .then(() => {
        setPhase("verified");
        setStatus("Email verified successfully. You can now sign in.");
      })
      .catch((err) => {
        request.current = null;
        setPhase("failed");
        setStatus("Verification failed.");
        setError(err?.message || "Unable to verify email.");
      });
  };

  useEffect(() => {
    if (!token) return;
    let active = true;
    if (request.current?.token !== token) {
      request.current = { token, promise: verifyEmail(token) };
    }
    request.current.promise
      .then(() => {
        if (active) {
          setPhase("verified");
          setStatus("Email verified successfully. You can now sign in.");
        }
      })
      .catch((err) => {
        if (!active) return;
        setPhase("failed");
        setStatus("Verification failed.");
        setError(err?.message || "Unable to verify email.");
      });
    return () => {
      active = false;
    };
  }, [token, verifyEmail]);

  return (
    <main className="flex-grow flex items-center justify-center pt-24 px-margin-mobile md:px-margin-desktop min-h-screen relative bg-surface-linen text-on-surface">
      <div className="w-full max-w-md mx-auto text-center space-y-stack-lg z-10">
        <div className="space-y-stack-sm bg-surface-container-lowest p-10 md:p-12 rounded-lg shadow-[0_8px_30px_rgb(22,52,40,0.04)]">
          <h1 className="font-headline-lg text-headline-lg text-forest-green mb-4">
            {token || phase === "verified" ? "Email verification" : "Check your inbox"}
          </h1>

          <div className="mb-6">
            {phase === "failed" ? (
              <Icon name="error" size={52} className="text-error-red mx-auto mb-4" />
            ) : phase === "verifying" ? (
              <Icon name="spinner" size={52} className="text-forest-green mx-auto animate-spin mb-4" />
            ) : phase === "verified" ? (
              <Icon name="checkCircle" size={52} className="text-forest-green mx-auto mb-4" />
            ) : (
              <Icon name="mail" size={52} className="text-forest-green mx-auto mb-4" />
            )}

            <p role="status" className="font-body-md text-on-surface-variant text-base">
              {status}
            </p>
            {error && (
              <p role="alert" className="text-error-red mt-2 text-sm">
                {String(error)}
              </p>
            )}
          </div>

          {phase !== "verified" && phase !== "verifying" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runVerification(manualInput);
              }}
              className="text-left space-y-3 pt-2 pb-4 border-t border-outline-variant/30"
            >
              <label htmlFor="verify-code" className="block text-xs font-semibold text-on-surface-variant uppercase tracking-wider">
                Have a verification link or code?
              </label>
              <input
                id="verify-code"
                type="text"
                value={manualInput}
                onChange={(e) => {
                  setManualInput(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Paste link or oobCode from your email"
                className="w-full px-3 py-2.5 text-sm border border-outline-variant rounded-lg focus:outline-none focus:border-forest-green"
              />
              <button
                type="submit"
                disabled={!manualInput.trim()}
                className="w-full py-2.5 border border-forest-green text-forest-green rounded-lg font-label-md text-xs uppercase tracking-widest disabled:opacity-50"
              >
                Verify email
              </button>
            </form>
          )}

          <div className="pt-2 flex flex-col gap-3">
            <Link
              to="/login"
              className="w-full bg-forest-green text-white py-3.5 px-stack-lg rounded-lg font-label-md text-label-md hover:bg-primary-container transition-all active:scale-[0.98] shadow-sm inline-block"
            >
              Go to Sign In
            </Link>
            <Link
              to="/"
              className="w-full bg-surface-container text-on-surface py-3.5 px-stack-lg rounded-lg font-label-md text-label-md hover:bg-surface-container-high transition-all active:scale-[0.98] inline-block"
            >
              Return Home
            </Link>
          </div>
        </div>
      </div>

      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-[10%] -left-[5%] w-[40%] h-[60%] bg-primary-fixed opacity-10 blur-[120px] rounded-full"></div>
        <div className="absolute top-[20%] -right-[10%] w-[35%] h-[50%] bg-secondary-fixed-dim opacity-10 blur-[100px] rounded-full"></div>
      </div>
    </main>
  );
};

export default VerifyEmail;
