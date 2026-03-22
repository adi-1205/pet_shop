import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { Login } from "./pages/Login"
import { Register } from "./pages/Register"
import { Home } from "./pages/Home"
import { PetDetail } from "./pages/PetDetail"
import { MyRequests } from "./pages/MyRequests"
import { Adoptions } from "./pages/Adoptions"
import { Toaster } from "@/components/ui/sonner"
import { Navbar } from "@/components/Navbar"
import { AdminRoute } from "./components/AdminRoute"
import { AdminLayout } from "./pages/admin/AdminLayout"
import { AdminPets } from "./pages/admin/AdminPets"
import { AdminAdoptions } from "./pages/admin/AdminAdoptions";
import { AdminSpeciesBreeds } from "./pages/admin/AdminSpeciesBreeds";

export function App() {
  return (
    <>
      <BrowserRouter>
        <div className="flex flex-col min-h-svh">
          <Navbar />
          <div className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/pet/:id" element={<PetDetail />} />
              <Route path="/my-requests" element={<MyRequests />} />
              <Route path="/adoptions" element={<Adoptions />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin" element={<AdminRoute />}>
                <Route element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/pets" replace />} />
                  <Route path="pets" element={<AdminPets />} />
                  <Route path="adoptions" element={<AdminAdoptions />} />
                  <Route path="species-breeds" element={<AdminSpeciesBreeds />} />
                  </Route>
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
      <Toaster />
    </>
  )
}

export default App
