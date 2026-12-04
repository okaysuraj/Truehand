import React, { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { authService } from "../../services/authService";

const ResetPassword = () => {
  const [query] = useSearchParams();
  const [token, setToken] = useState(
    () => query.get("oobCode") || query.get("token") || "",
  );
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      await authService.resetPassword({ token, password });
      setMessage("Password successfully reset! Redirecting to login...");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(
        err.message ||
          "Failed to reset password. Token may be invalid or expired.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-surface-linen pt-24 pb-16 flex items-center justify-center">
      <div className="max-w-md w-full bg-surface-container-lowest p-8 rounded-lg shadow-sm border border-outline-variant/30">
        <h1 className="font-display-md text-3xl text-on-surface mb-2 text-center">
          Reset Password
        </h1>
        <p className="font-body-md text-on-surface-variant mb-6 text-center">
          {query.get("oobCode") || query.get("token")
            ? "Choose a new password for your account."
            : "Open the link from your recovery email, or enter your reset code below."}
        </p>

        {message && (
          <div
            role="status"
            className="mb-4 p-4 bg-forest-green/10 text-forest-green rounded text-sm"
          >
            {message}
          </div>
        )}
        {error && (
          <div
            role="alert"
            className="mb-4 p-4 bg-error-red/10 text-error-red rounded text-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!(query.get("oobCode") || query.get("token")) && (
            <div>
              <label
                htmlFor="reset-code"
                className="block font-label-md text-on-surface mb-1"
              >
                Reset code
              </label>
              <input
                type="text"
                id="reset-code"
                required
                value={token}
                onChange={(e) => setToken(e.target.value)}
                className="w-full px-4 py-2 border border-outline-variant rounded focus:border-forest-green outline-none"
                placeholder="Paste token here"
              />
            </div>
          )}
          <div>
            <label
              htmlFor="new-password"
              className="block font-label-md text-on-surface mb-1"
            >
              New Password
            </label>
            <input
              type="password"
              id="new-password"
              autoComplete="new-password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2 border border-outline-variant rounded focus:border-forest-green outline-none"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-forest-green text-white rounded font-label-md hover:bg-forest-green/90 transition-colors disabled:opacity-50"
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to="/login"
            className="font-label-md text-forest-green hover:underline"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </main>
  );
};

export default ResetPassword;
