import { lazy } from "react";
// Sign-in, profile, saved records, payments, and customer support.
// Aliases retain their original parameters and access rules.
const Login = lazy(() => import("../pages/auth/Login"));
const Register = lazy(() => import("../pages/auth/Register"));
const ForgotPassword = lazy(() => import("../pages/auth/ForgotPassword"));
const ResetPassword = lazy(() => import("../pages/auth/ResetPassword"));
const VerifyEmail = lazy(() => import("../pages/auth/VerifyEmail"));
const Profile = lazy(() => import("../pages/user/Profile"));
const AddAddress = lazy(() => import("../pages/user/AddAddress"));
const PaymentMethods = lazy(() => import("../pages/user/PaymentMethods"));
const PaymentMethod = lazy(() => import("../pages/user/PaymentMethod"));
const AddressSelection = lazy(() => import("../pages/user/AddressSelection"));
const DigitalWallet = lazy(() => import("../pages/user/DigitalWallet"));
const BankAccounts = lazy(() => import("../pages/user/BankAccounts"));
const AccountSettings = lazy(() => import("../components/AccountSettings"));
const EditProfile = lazy(() => import("../pages/user/EditProfile"));
const MySupportRequests = lazy(() => import("../pages/user/MySupportRequests"));
const SupportRequestDetail = lazy(
  () => import("../pages/user/SupportRequestDetail"),
);
export default [
  {
    paths: ["/login"],
    component: Login,
    access: "signedOut",
  },
  {
    paths: ["/register"],
    component: Register,
    access: "signedOut",
  },
  {
    paths: ["/forgot-password"],
    component: ForgotPassword,
    access: "signedOut",
  },
  {
    paths: ["/reset-password"],
    component: ResetPassword,
    access: "signedOut",
  },
  {
    paths: ["/verify-email", "/verify-otp"],
    component: VerifyEmail,
  },
  {
    paths: ["/delivery/verify-otp"],
    component: Login,
  },
  {
    paths: ["/profile"],
    component: Profile,
    access: "signedIn",
  },
  {
    paths: ["/addresses"],
    feature: "addresses",
    access: "signedIn",
  },
  {
    paths: ["/add-address", "/add-new-address"],
    component: AddAddress,
    access: "signedIn",
  },
  {
    paths: ["/payment-methods"],
    component: PaymentMethods,
  },
  {
    paths: ["/payment-method"],
    component: PaymentMethod,
  },
  {
    paths: ["/address-selection"],
    component: AddressSelection,
  },
  {
    paths: ["/wallet", "/digital-wallet", "/the-vault"],
    component: DigitalWallet,
  },
  {
    paths: ["/bank-accounts"],
    component: BankAccounts,
  },
  {
    paths: ["/bank-details"],
    feature: "bank-accounts",
  },
  {
    paths: ["/settings/language"],
    component: AccountSettings,
    props: {
      section: "region",
    },
  },
  {
    paths: ["/edit-profile"],
    component: EditProfile,
  },
  {
    paths: ["/notifications/settings"],
    component: AccountSettings,
    props: {
      section: "notifications",
    },
  },
  {
    paths: ["/notifications"],
    feature: "notifications",
  },
  {
    paths: ["/notifications/:id", "/notification-detail"],
    feature: "notification-detail",
  },
  {
    paths: ["/security-settings"],
    component: AccountSettings,
    props: {
      section: "security",
    },
  },
  {
    paths: ["/settings"],
    component: AccountSettings,
    props: {
      section: "",
    },
  },
  {
    paths: ["/support/requests", "/support-requests"],
    component: MySupportRequests,
  },
  {
    paths: ["/report-issue", "/report-an-issue"],
    feature: "support",
  },
  {
    paths: ["/support-request/:ticketId", "/support-detail"],
    component: SupportRequestDetail,
  },
  {
    paths: ["/seller/daily-weekly-earnings"],
    feature: "wallet-transactions",
    access: "signedIn",
    roles: ["SELLER", "ADMIN"],
  },
  {
    paths: ["/wishlist"],
    feature: "wishlist",
    access: "signedIn",
  },
  {
    paths: ["/recently-viewed"],
    feature: "recent",
  },
  {
    paths: ["/price-drops"],
    feature: "alerts",
  },
  {
    paths: ["/compare", "/compare-products"],
    feature: "compare",
  },
  {
    paths: ["/wishlist/:collectionId", "/wishlist-collections/:collectionId"],
    feature: "collection-products",
  },
  {
    paths: ["/wishlist-collections"],
    feature: "collections",
  },
  {
    paths: ["/return-request/:orderId", "/refund-status/:orderId"],
    feature: "refunds",
    access: "signedIn",
  },
  {
    paths: ["/back-in-stock"],
    feature: "alerts",
  },
  {
    paths: ["/save-for-later", "/saved-for-later"],
    feature: "saved",
  },
  {
    paths: ["/return-requests"],
    feature: "refunds",
  },
  {
    paths: ["/transactionhistory", "/transaction-history"],
    feature: "wallet-transactions",
  },
];
