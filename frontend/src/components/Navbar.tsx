import { Link, useNavigate, useLocation } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { Menu, X } from "lucide-react"

export function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem("token"))
  const [user, setUser] = useState<{ role?: string } | null>(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  
  useEffect(() => {
    // Basic interval to watch for token change across tabs/reloads since storage event only fires across different tabs
    const checkAuth = () => {
      setIsLoggedIn(!!localStorage.getItem("token"))
      const userData = localStorage.getItem("user")
      if (userData) {
        try {
          setUser(JSON.parse(userData))
        } catch {
          // Silent catch for invalid JSON
        }
      } else {
        setUser(null)
      }
    }
    checkAuth()
    window.addEventListener('storage', checkAuth)
    return () => window.removeEventListener('storage', checkAuth)
  }, [])

  // Close mobile menu when route changes
  const [prevPath, setPrevPath] = useState(location.pathname)
  if (location.pathname !== prevPath) {
    setPrevPath(location.pathname)
    setIsMobileMenuOpen(false)
  }

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    setIsLoggedIn(false)
    setUser(null)
    navigate('/login')
  }

  const navLinks = user?.role === "ADMIN" ? [] : [
    { name: "Home", path: "/" },
    { name: "My requests", path: "/my-requests" },
    { name: "Adoptions", path: "/adoptions" },
  ]

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex h-16 items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-6">
          <Link to={user?.role === "ADMIN" ? "/admin" : "/"} className="flex items-center space-x-2">
            <span className="text-xl font-bold tracking-tight text-primary">Adopt a Pet</span>
          </Link>
        </div>
        
        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center gap-8 flex-1 justify-center">
          {navLinks.map((link) => (
            <Link key={link.name} to={link.path} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
              {link.name}
            </Link>
          ))}
          {user?.role === "ADMIN" && (
            <Link to="/admin" className="text-sm font-medium text-primary hover:text-primary/80 transition-colors">
              Admin Dashboard
            </Link>
          )}
        </div>

        {/* Desktop Auth */}
        <div className="hidden md:flex items-center gap-4">
          {isLoggedIn ? (
            <Button variant="outline" className="cursor-pointer" onClick={handleLogout}>Logout</Button>
          ) : (
            <Link to="/login"><Button variant="outline" className="cursor-pointer bg-background">Login</Button></Link>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="flex md:hidden items-center">
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="text-foreground p-2 rounded-md hover:bg-muted/50 focus:outline-none transition-colors"
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t bg-background/95 backdrop-blur shadow-md">
          <div className="px-4 pt-2 pb-6 space-y-1 flex flex-col">
            {navLinks.map((link) => (
              <Link 
                key={link.name} 
                to={link.path} 
                className="block px-3 py-3 text-base font-medium rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            {user?.role === "ADMIN" && (
              <Link 
                to="/admin" 
                className="block px-3 py-3 text-base font-medium rounded-md hover:bg-muted text-primary hover:text-primary/80 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Admin Dashboard
              </Link>
            )}
            
            <div className="pt-4 mt-2 border-t border-border flex flex-col gap-3 px-3">
              {isLoggedIn ? (
                <Button variant="outline" className="w-full justify-center cursor-pointer h-11" onClick={handleLogout}>Logout</Button>
              ) : (
                <Link to="/login" className="w-full">
                  <Button variant="outline" className="w-full justify-center cursor-pointer bg-background h-11">Login</Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}

