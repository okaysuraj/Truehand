// Every shared feature has an explicit presentation family. API definitions stay
// in shared/; this file owns only native hierarchy, icons and empty-state copy.
const families = {
  shop: { icon: 'bag-handle-outline', empty: 'No pieces here yet', keys: 'trending flash-sale catalog recent saved compare collection-products wishlist purchased-products artisan-products sponsored-products gallery' },
  studio: { icon: 'storefront-outline', empty: 'Your studio is ready', keys: 'seller-products seller-storefront seller-studio product-editor inventory-alerts seller-orders fulfillments fulfillment-checks variants return-receipts seller-availability seller-verification' },
  people: { icon: 'people-outline', empty: 'No people to show', keys: 'artisans artisan-profile admin-artisans admin-delivery admin-users admin-user delivery-profile delivery-kyc delivery-availability' },
  delivery: { icon: 'bicycle-outline', empty: 'You’re up to date', keys: 'delivery-tasks delivery-queue delivery-routes live-fleet delivery-evidence delivery-partner delivery-exceptions admin-delivery-exceptions shipping-label' },
  conversation: { icon: 'chatbubbles-outline', empty: 'Start a conversation', keys: 'questions seller-questions delivery-chat support-conversation reviews social-feed' },
  editorial: { icon: 'reader-outline', empty: 'This story is on its way', keys: 'welcome faq help authentic-craft privacy terms returns-policy admin-content' },
  finance: { icon: 'wallet-outline', empty: 'No activity yet', keys: 'wallet wallet-transactions revenue financial-journals bank-accounts bank-verifications admin-payouts refunds admin-refunds admin-tax-documents seller-tax-documents order-tax-documents subscription-purchases' },
  metrics: { icon: 'stats-chart-outline', empty: 'Your progress will appear here', keys: 'admin-metrics seller-analytics delivery-performance' },
  service: { icon: 'file-tray-outline', empty: 'You’re all caught up', keys: 'alerts collections categories admin-categories commissions banners disputes fraud commission-rates audit campaigns coupons orders subscription-plans seller-subscription admin-subscription-plans admin-product-campaigns admin-orders support notifications notification-detail admin-product-approvals offers addresses notification-devices notification-dispatches admin-notification-dispatches' },
};
export const featurePresentations = Object.fromEntries(Object.entries(families).flatMap(([family, value]) => value.keys.split(' ').map((key) => [key, { family, icon: value.icon, empty: value.empty }])));
export function presentationFor(feature) { return featurePresentations[feature] || families.service; }
export const readableLabel = (value) => String(value).replace(/([a-z])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, (letter) => letter.toUpperCase());
