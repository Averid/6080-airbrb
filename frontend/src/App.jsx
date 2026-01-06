import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Listings from './pages/Listings';
import ListingView from './pages/ListingView';
import HostedListings from './pages/HostedListings';
import ListingForm from './pages/ListingForm';
import BookingRequests from './pages/BookingRequests';
import PublishListing from './pages/PublishListing';
import Login from './pages/Login';
import Register from './pages/Register';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <main id="main" tabIndex={-1}>
          <Routes>
            <Route path="/" element={<Navigate to="/listings" replace />} />
            <Route path="/listings" element={<Listings />} />
            <Route path="/listing/:id" element={<ListingView />} />

            <Route path="/host/listings" element={<PrivateRoute><HostedListings /></PrivateRoute>} />
            <Route path="/host/create" element={<PrivateRoute><ListingForm mode="create" /></PrivateRoute>} />
            <Route path="/host/edit/:id" element={<PrivateRoute><ListingForm mode="edit" /></PrivateRoute>} />
            <Route path="/host/requests/:id" element={<PrivateRoute><BookingRequests /></PrivateRoute>} />
            <Route path="/host/publish/:id" element={<PrivateRoute><PublishListing /></PrivateRoute>} />

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Routes>
        </main>
      </BrowserRouter>
    </AuthProvider>
  );
}

