import { lazy } from "react";
// App entry points, feature discovery, loading, and service status.
// Aliases retain their original parameters and access rules.
const FeatureDirectory = lazy(() => import("../components/FeatureDirectory"));
const FeatureRoute = lazy(() =>
  import("../components/FeatureDirectory").then((module) => ({
    default: module.FeatureRoute,
  })),
);
const ServiceStatus = lazy(() => import("../components/ServiceStatus"));
const NotFound = lazy(() => import("../pages/common/NotFound"));
const LoadingSkeleton = lazy(() => import("../pages/common/LoadingSkeleton"));
export default [
  { paths: ["/404", "*"], component: NotFound },
  {
    paths: ["/features"],
    component: FeatureDirectory,
  },
  {
    paths: ["/features/:feature"],
    component: FeatureRoute,
  },
  {
    paths: ["/splash", "/welcome"],
    feature: "welcome",
  },
  {
    paths: [
      "/500",
      "/server-error",
      "/offline",
      "/no-internet",
      "/maintenance",
    ],
    component: ServiceStatus,
  },
  {
    paths: ["/skeleton", "/loading-skeleton"],
    component: LoadingSkeleton,
  },
];
