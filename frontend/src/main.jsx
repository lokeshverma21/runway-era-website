import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import Home from "./pages/Home.jsx";
import ErrorBoundary from "./components/common/ErrorBoundary.jsx";
import Spinner from "./components/ui/Spinner.jsx";
import store from "./store/store.js";
import { initErrorMonitoring } from "./utils/errorMonitor.js";

// Route-level code splitting (Home stays eager for fast LCP)
const Collection = lazy(() => import("./pages/Collection.jsx"));
const Orders = lazy(() => import("./pages/Orders.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const Cart = lazy(() => import("./pages/Cart.jsx"));
const Contact = lazy(() => import("./pages/Contact.jsx"));
const Login = lazy(() => import("./pages/Login.jsx"));
const PlaceOrder = lazy(() => import("./pages/PlaceOrder.jsx"));
const Product = lazy(() => import("./pages/Product.jsx"));
const Verify = lazy(() => import("./pages/Verify.jsx"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy.jsx"));
const Terms = lazy(() => import("./pages/Terms.jsx"));

initErrorMonitoring();

const withSuspense = (element) => (
  <Suspense
    fallback={
      <div className="flex min-h-[50vh] items-center justify-center">
        <Spinner size="lg" label="Loading page" />
      </div>
    }
  >
    {element}
  </Suspense>
);

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<App />}>
      <Route path="/" element={<Home />} />
      <Route path="/collection" element={withSuspense(<Collection />)} />
      <Route path="/orders" element={withSuspense(<Orders />)} />
      <Route path="/About" element={withSuspense(<About />)} />
      <Route path="/cart" element={withSuspense(<Cart />)} />
      <Route path="/Contact" element={withSuspense(<Contact />)} />
      <Route path="/Login" element={withSuspense(<Login />)} />
      <Route path="/place-order" element={withSuspense(<PlaceOrder />)} />
      <Route path="/product/:productId" element={withSuspense(<Product />)} />
      <Route path="/verify" element={withSuspense(<Verify />)} />
      <Route path="/privacy-policy" element={withSuspense(<PrivacyPolicy />)} />
      <Route path="/terms" element={withSuspense(<Terms />)} />
    </Route>
  )
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>
    </ErrorBoundary>
  </StrictMode>
);
