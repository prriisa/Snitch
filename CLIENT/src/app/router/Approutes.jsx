import { createBrowserRouter, RouterProvider } from "react-router";
import { lazy, Suspense } from "react";
import AuthLayout from "../../features/auth/ui/layouts/AuthLayout";
import MainLayout from "../../features/product/ui/layouts/MainLayout";
import PrivateRoute from "./PrivateRoute";
import PublicRoute from "./PublicRoute";
import SellerRoute from "./SellerRoute";
import { useAuthSession } from "../../features/auth/hooks/useAuthSession";

const Login = lazy(() => import("../../features/auth/ui/components/Login"));
const Register = lazy(() => import("../../features/auth/ui/components/Register"));
const MainPage = lazy(() => import("../../features/product/ui/pages/MainPage"));
const CartPage = lazy(() => import("../../features/cart/ui/pages/CartPage"));
const WishListPage = lazy(() => import("../../features/wishlist/ui/pages/WishListPage"));
const ShopPage = lazy(() => import("../../features/product/ui/pages/ShopPage"));
const SingleProductPage = lazy(() => import("../../features/product/ui/pages/SingleProductPage"));
const Me = lazy(() => import("../../features/user/ui/components/Me"));
const SellerProductsPage = lazy(() => import("../../features/product/ui/pages/SellerProductsPage"));
const SellerNotificationsPage = lazy(() => import("../../features/user/ui/pages/SellerNotificationsPage"));
const SellerOrderDetailPage = lazy(() => import("../../features/user/ui/pages/SellerOrderDetailPage"));
const ProductFormPage = lazy(() => import("../../features/product/ui/pages/ProductFormPage"));
const CheckoutPage = lazy(() => import("../../features/cart/ui/pages/CheckoutPage"));
const OrdersPage = lazy(() => import("../../features/user/ui/pages/OrdersPage"));
const OrderDetailPage = lazy(() => import("../../features/user/ui/pages/OrderDetailPage"));
const PersonalInformationPage = lazy(() => import("../../features/user/ui/pages/PersonalInformationPage"));
const SavedAddressesPage = lazy(() => import("../../features/user/ui/pages/SavedAddressesPage"));

const renderPage = (Page) => (
  <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center bg-white text-xs uppercase tracking-[0.2em] text-neutral-500">Loading...</div>}>
    <Page />
  </Suspense>
)

const router = createBrowserRouter([
  {
    path: "",
    element: <MainLayout />,
    children: [
      { index: true, element: renderPage(MainPage) },
      { path: "/cart", element: renderPage(CartPage) },
      { path: "/wishlist", element: renderPage(WishListPage) },
      { path: "shop", element: renderPage(ShopPage) },
      { path: "product/:id", element: renderPage(SingleProductPage) },

      // private route
      {
        element: <PrivateRoute />,
        children: [
          { path: "me", element: renderPage(Me) },
          { path: "account/profile", element: renderPage(PersonalInformationPage) },
          { path: "account/addresses", element: renderPage(SavedAddressesPage) },
          { path: "checkout", element: renderPage(CheckoutPage) },
          { path: "orders", element: renderPage(OrdersPage) },
          { path: "orders/:orderId", element: renderPage(OrderDetailPage) },
          { path: "order", element: renderPage(OrdersPage) },
          {
            element: <SellerRoute />,
            children: [
              { path: "seller/products", element: renderPage(SellerProductsPage) },
              { path: "seller/notifications", element: renderPage(SellerNotificationsPage) },
              { path: "seller/orders/:orderId", element: renderPage(SellerOrderDetailPage) },
              { path: "seller/create-product", element: renderPage(ProductFormPage) },
              { path: "seller/products/:id/edit", element: renderPage(ProductFormPage) }
            ]
          }
        ],
      },
    ],
  },

  {
    element: <PublicRoute />,
    children: [
      {
        path: "",
        element: <AuthLayout />,
        children: [
          { path: "login", element: renderPage(Login) },
          { path: "register", element: renderPage(Register) }
        ],
      },
    ]
  }

]);

const AppRoutes = () => {
  useAuthSession()

  return <RouterProvider router={router} />;
}

export default AppRoutes;