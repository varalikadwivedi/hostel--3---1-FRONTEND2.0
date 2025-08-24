import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { useContext } from "react"
import { AuthContext } from "./context/AuthContext"
import HostelDashboard from "./pages/HostelDashboard"
import Allotments from "./pages/Allotments"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Trainees from "./pages/Trainees"
import Rooms from "./pages/Rooms"
import Amenities from "./pages/Amenities"
import Reports from "./pages/Reports"
import NotFound from "./pages/NotFound"

function App() {
  const { isAuthenticated } = useContext(AuthContext)

  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect to login if not authenticated */}
        <Route path="/" element={isAuthenticated ? <HostelDashboard /> : <Navigate to="/login" replace />} />
        <Route path="/allotments" element={isAuthenticated ? <Allotments /> : <Navigate to="/login" replace />} />
        <Route path="/trainees" element={isAuthenticated ? <Trainees /> : <Navigate to="/login" replace />} />
        <Route path="/rooms" element={isAuthenticated ? <Rooms /> : <Navigate to="/login" replace />} />
        <Route path="/amenities" element={isAuthenticated ? <Amenities /> : <Navigate to="/login" replace />} />
        <Route path="/reports" element={isAuthenticated ? <Reports /> : <Navigate to="/login" replace />} />
        
        {/* Login and register routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Fallback routes */}
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
