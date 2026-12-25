import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import Home from "./pages/Home.jsx";
import Loader from "./components/Loader.jsx";
import ErrorBoundary from "./components/ui/ErrorBoundary.jsx";

const AddProduct = lazy(() => import("./pages/AddProduct.jsx"));
const ListProduct = lazy(() => import("./pages/ListProduct.jsx"));
const Orders = lazy(() => import("./pages/Orders.jsx"));

const withSuspense = (element) => (
  <Suspense fallback={<Loader label="Loading page" />}>{element}</Suspense>
);

const router = createBrowserRouter(
  createRoutesFromElements(
    <Route path="/" element={<App />}>
      <Route path="/" element={<Home />} />
      <Route path="/add" element={withSuspense(<AddProduct />)} />
      <Route path="/list" element={withSuspense(<ListProduct />)} />
      <Route path="/orders" element={withSuspense(<Orders />)} />
    </Route>
  )
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>
);
