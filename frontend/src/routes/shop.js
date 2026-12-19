import { lazy } from "react";
// Product discovery, cart, checkout, and customer orders.
// Aliases retain their original parameters and access rules.
const ProductDetail = lazy(() => import("../pages/shop/ProductDetail"));
const CartContents = lazy(() => import("../components/CartContents"));
const OrderSuccess = lazy(() => import("../pages/shop/OrderSuccess"));
const ImageSearch = lazy(() => import("../components/ImageSearch"));
const VoiceSearch = lazy(() => import("../components/VoiceSearch"));
const EmptyWishlist = lazy(() => import("../pages/shop/EmptyWishlist"));
const OrderSummary = lazy(() => import("../pages/shop/OrderSummary"));
const CheckoutWithPayment = lazy(
  () => import("../components/CheckoutWithPayment"),
);
const OrderDetail = lazy(() => import("../pages/shop/OrderDetail"));
const OrderTracking = lazy(() => import("../pages/delivery/OrderTracking"));
const Home = lazy(() => import("../pages/shop/Home"));
export default [
  { paths: ["/"], component: Home },
  {
    paths: ["/available-rewards", "/rewards"],
    feature: "offers",
    access: "signedIn",
  },
  {
    paths: ["/artisan/:id", "/artisan-profile-1"],
    feature: "artisan-profile",
  },
  {
    paths: ["/artisan-profile-2"],
    feature: "artisans",
  },
  {
    paths: ["/faq"],
    feature: "faq",
  },
  {
    paths: ["/help"],
    feature: "help",
  },
  {
    paths: [
      "/shop",
      "/products",
      "/recommendations",
      "/for-you",
      "/category-listing",
      "/subcategories",
      "/search",
      "/search-input",
      "/filters",
      "/sort-options",
    ],
    feature: "catalog",
  },
  {
    paths: ["/product/:id", "/select-options"],
    component: ProductDetail,
  },
  {
    paths: ["/cart", "/empty-cart"],
    component: CartContents,
  },
  {
    paths: ["/orders"],
    feature: "orders",
    access: "signedIn",
  },
  {
    paths: ["/flash-sale", "/deals", "/offers"],
    feature: "flash-sale",
  },
  {
    paths: ["/order-success"],
    component: OrderSuccess,
    access: "signedIn",
  },
  {
    paths: ["/categories"],
    feature: "categories",
  },
  {
    paths: ["/brands"],
    feature: "artisans",
  },
  {
    paths: ["/trending"],
    feature: "trending",
  },
  {
    paths: ["/sponsored-products"],
    feature: "sponsored-products",
  },
  {
    paths: ["/image-search"],
    component: ImageSearch,
  },
  {
    paths: ["/voice-search"],
    component: VoiceSearch,
  },
  {
    paths: ["/product-gallery", "/product/:id/gallery"],
    feature: "gallery",
  },
  {
    paths: ["/product-qa", "/product/:id/qa"],
    feature: "questions",
  },
  {
    paths: ["/empty-wishlist"],
    component: EmptyWishlist,
  },
  {
    paths: ["/order-summary"],
    component: OrderSummary,
  },
  {
    paths: ["/shipping-details"],
    component: CheckoutWithPayment,
    access: "signedIn",
  },
  {
    paths: ["/order/:id", "/order-detail/:id"],
    component: OrderDetail,
    access: "signedIn",
  },
  {
    paths: ["/order-timeline/:id", "/order-timeline", "/order-journey/:id"],
    component: OrderTracking,
  },
  {
    paths: ["/cancel-order/:id", "/cancel-order"],
    feature: "orders",
    access: "signedIn",
  },
  {
    paths: ["/reorder/:id", "/reorder"],
    feature: "purchased-products",
  },
  {
    paths: ["/checkout"],
    component: CheckoutWithPayment,
    access: "signedIn",
  },
  {
    paths: ["/product/:id/reviews", "/reviews", "/ratings-reviews"],
    feature: "reviews",
  },
  {
    paths: ["/authentic-craft", "/authenticity"],
    feature: "authentic-craft",
  },
];
