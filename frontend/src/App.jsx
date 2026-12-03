import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Marketplace from "./pages/Marketplace";
import ProductDetail from "./pages/ProductDetail";
import Community from "./pages/Community";
import Chat from "./pages/Chat";
import ChatThread from "./pages/ChatThread";
import UserPage from "./pages/UserPage";
import Login from "./pages/Login";
import Register from "./pages/Register";

function NotFound() {
  return (
    <div className="py-24 text-center">
      <h1 className="text-5xl font-extrabold text-gray-800">404</h1>
      <p className="mt-2 text-gray-500">That page doesn’t exist.</p>
      <Link to="/" className="mt-4 inline-block text-teal-600 hover:underline">Back to the marketplace</Link>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <main className="app-main">
        <Routes>
          <Route path="/" element={<Marketplace />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/community" element={<Community />} />
          <Route path="/users/:userId" element={<UserPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/chat" element={<Chat />} />
            <Route path="/chat/:productId/:userId" element={<ChatThread />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}
