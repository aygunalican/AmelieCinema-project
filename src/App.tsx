import { BrowserRouter, Route, Routes } from "react-router";

import CurtainStage from "./components/CurtainStage";
import RouteTransition from "./components/PageLeader";
import Backdrop from "./components/Backdrop";

import Layout from "./layout/Layout";

import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import FAQ from "./pages/FAQ";
import Tickets from "./pages/Tickets";
import Productdetails from "./pages/Ticketdetails";
import Basket from "./pages/Basket";
import Wishlist from "./pages/Wishlist";
import Checkout from "./pages/Checkout";
import Account from "./pages/Account";
import Blog from "./pages/Blog";
import Blogdetails from "./pages/Blogdetails";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import Booking from "./pages/Booking";

import Login from "./auth/Login";
import Register from "./auth/Register";
import ProtectedRoute from "./auth/ProtectedRoute";
import AdminRoute from "./auth/AdminRoute";

import { ShopProvider } from "./store/ShopContext";

export default function App() {
  return (
    <ShopProvider>
      <BrowserRouter>
        <RouteTransition />
        <CurtainStage onReveal={() => document.documentElement.classList.add("site-lit")} />
        <Backdrop />

        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/tickets" element={<Tickets />} />
            <Route path="/product/:id" element={<Productdetails />} />
            <Route path="/basket" element={<Basket />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/booking" element={<Booking />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<Blogdetails />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
            <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
            <Route path="/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />

            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ShopProvider>
  );
}