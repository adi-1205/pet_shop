import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"

interface Adoption {
  id: string;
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

export function Adoptions() {
  const [adoptions, setAdoptions] = useState<Adoption[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // If not logged in, immediately redirect
    const token = localStorage.getItem("token");
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchAdoptions = async () => {
      try {
        const response = await api.get('/adoption/records', {
          params: { page: 1, limit: 50 }
        })
        if (response.data?.success) {
          setAdoptions(response.data.data.items || [])
        }
      } catch (error) {
        console.error("Failed to fetch adoptions", error)
      } finally {
        setLoading(false)
      }
    }

    fetchAdoptions()
  }, [navigate])

  return (
    <div className="flex-1 p-6 md:p-10 bg-muted/20 min-h-[calc(100svh-4rem)]">
      <main className="max-w-5xl mx-auto w-full">
        <h1 className="text-3xl font-bold tracking-tight mb-8">My Adoptions</h1>
        
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : adoptions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {adoptions.map(item => (
              <div key={item.id} className="bg-background border rounded-xl overflow-hidden shadow-sm flex flex-col transition-all hover:shadow-md">
                <div className="h-32 bg-green-100/50 dark:bg-green-900/20 relative flex items-center justify-center border-b">
                  <span className="text-4xl">🎉</span>
                  <div className="absolute top-3 right-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold shadow-sm bg-green-500 text-white">
                      ADOPTED
                    </span>
                  </div>
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  {item.pet ? (
                    <>
                      <h3 className="text-xl font-semibold tracking-tight mb-1 truncate">{item.pet.name}</h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Adopted on {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                      
                      <div className="space-y-1.5 text-sm flex-1">
                        <p className="flex justify-between border-b pb-1.5">
                          <span className="text-muted-foreground">Age</span> 
                          <span className="font-medium">{item.pet.age} {item.pet.age === 1 ? 'year' : 'years'}</span>
                        </p>
                        <p className="flex justify-between border-b pb-1.5 pt-1">
                          <span className="text-muted-foreground">Gender</span> 
                          <span className="font-medium capitalize">{item.pet.gender.toLowerCase()}</span>
                        </p>
                        <p className="flex justify-between border-b pb-1.5 pt-1">
                          <span className="text-muted-foreground">Species</span> 
                          <span className="font-medium">{item.pet.species?.name || 'Unknown'}</span>
                        </p>
                        <p className="flex justify-between border-b pb-1.5 pt-1">
                          <span className="text-muted-foreground">Breed</span> 
                          <span className="font-medium">{item.pet.breed?.name || 'Unknown'}</span>
                        </p>
                      </div>
                    </>
                  ) : (
                    <div className="flex-1 flex items-center justify-center italic text-muted-foreground text-sm">
                      Pet details unavailable.
                    </div>
                  )}
                </div>
                
                {item.pet && (
                  <div className="p-3 bg-muted/20 border-t mt-auto">
                    <Button asChild className="w-full cursor-pointer h-9 text-sm" variant="secondary">
                      <Link to={`/pet/${item.pet.id}`}>View Pet Details</Link>
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-background rounded-xl border border-dashed shadow-sm">
            <div className="text-5xl mb-4">🏆</div>
            <h2 className="text-xl font-medium text-foreground mb-2">No finalized adoptions yet</h2>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm mx-auto">
              You haven't completed any adoptions. Check your requests page or browse available pets to apply!
            </p>
            <Button asChild className="cursor-pointer">
              <Link to="/">Browse Pets</Link>
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}
