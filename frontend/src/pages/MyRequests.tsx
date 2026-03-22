import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"

interface AdoptionRequest {
  id: string;
  status: string;
  createdAt: string;
  pet: {
    id: string;
    name: string;
    age: number;
    gender: string;
    species?: { name: string };
    breed?: { name: string };
  };
}

export function MyRequests() {
  const [requests, setRequests] = useState<AdoptionRequest[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const itemsPerPage = 12

  useEffect(() => {
    // If not logged in, immediately redirect
    const token = localStorage.getItem("token");
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchRequests = async () => {
      setLoading(true)
      try {
        const response = await api.get('/adoption', {
          params: { page: currentPage, limit: itemsPerPage }
        })
        if (response.data?.success) {
          setRequests(response.data.data.items || [])
          setTotalItems(response.data.data.meta?.total || 0)
        }
      } catch (error) {
        console.error("Failed to fetch adoption requests", error)
      } finally {
        setLoading(false)
      }
    }

    fetchRequests()
  }, [currentPage, navigate])

  return (
    <div className="flex-1 p-6 md:p-10 bg-muted/20 min-h-[calc(100svh-4rem)]">
      <main className="max-w-5xl mx-auto w-full">
        <h1 className="text-3xl font-bold tracking-tight mb-8">My Adoption Requests</h1>
        
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : requests.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {requests.map(req => (
              <div key={req.id} className="bg-background border rounded-xl overflow-hidden shadow-sm flex flex-col transition-all hover:shadow-md">
                <div className="h-32 bg-muted/40 relative flex items-center justify-center border-b">
                  <span className="text-4xl">🐾</span>
                  <div className="absolute top-3 right-3">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm ${
                      req.status === 'APPROVED' ? 'bg-green-500 text-white' :
                      req.status === 'REJECTED' ? 'bg-red-500 text-white' :
                      'bg-yellow-400 text-yellow-950'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  {req.pet ? (
                    <>
                      <h3 className="text-xl font-semibold tracking-tight mb-1 truncate">{req.pet.name}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Applied on {new Date(req.createdAt).toLocaleDateString()}
                      </p>
                      
                      <div className="space-y-1.5 text-sm flex-1">
                        <p className="flex justify-between border-b pb-1.5">
                          <span className="text-muted-foreground">Age</span> 
                          <span className="font-medium">{req.pet.age} {req.pet.age === 1 ? 'year' : 'years'}</span>
                        </p>
                        <p className="flex justify-between border-b pb-1.5 pt-1">
                          <span className="text-muted-foreground">Gender</span> 
                          <span className="font-medium capitalize">{req.pet.gender.toLowerCase()}</span>
                        </p>
                        <p className="flex justify-between border-b pb-1.5 pt-1">
                          <span className="text-muted-foreground">Species</span> 
                          <span className="font-medium">{req.pet.species?.name || 'Unknown'}</span>
                        </p>
                        <p className="flex justify-between border-b pb-1.5 pt-1">
                          <span className="text-muted-foreground">Breed</span> 
                          <span className="font-medium">{req.pet.breed?.name || 'Unknown'}</span>
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center italic text-muted-foreground text-sm">
                      Pet details unavailable.
                    </div>
                  )}
                </div>
                
                {req.pet && (
                  <div className="p-3 bg-muted/20 border-t mt-auto">
                    <Button asChild className="w-full cursor-pointer h-9 text-sm" variant="secondary">
                      <Link to={`/pet/${req.pet.id}`}>View Pet Details</Link>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-background rounded-xl border border-dashed shadow-sm">
            <div className="text-5xl mb-4">📝</div>
            <h2 className="text-xl font-medium text-foreground mb-2">No adoption requests yet</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
              You haven't submitted any adoption applications. Browse our available pets and find your new best friend!
            </p>
            <Button asChild className="cursor-pointer">
              <Link to="/">Browse Pets</Link>
            </Button>
          </div>
        )}

        {totalItems > itemsPerPage && (
          <div className="flex items-center justify-end gap-4 py-8">
            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 cursor-pointer"
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={18} />
            </Button>

            <span className="text-sm font-medium min-w-[3rem] text-center">
              {currentPage} / {Math.ceil(totalItems / itemsPerPage) || 1}
            </span>

            <Button
              variant="outline"
              size="icon"
              className="h-9 w-9 cursor-pointer"
              onClick={() => setCurrentPage(prev => Math.min(Math.ceil(totalItems / itemsPerPage), prev + 1))}
              disabled={currentPage >= Math.ceil(totalItems / itemsPerPage) || totalItems === 0}
            >
              <ChevronRight size={18} />
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
