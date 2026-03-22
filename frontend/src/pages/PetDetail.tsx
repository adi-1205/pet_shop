import { useEffect, useState } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface Pet {
  id: string;
  name: string;
  age: number;
  gender: string;
  description: string | null;
  status: string;
  speciesId: string;
  species?: { id: string, name: string };
  breedId: string;
  breed?: { id: string, name: string };
  imageUrl?: string;
  createdAt: string;
}

export function PetDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [pet, setPet] = useState<Pet | null>(null)
  const [loading, setLoading] = useState(true)
  const [adopting, setAdopting] = useState(false)
  
  const isLoggedIn = !!localStorage.getItem("token")

  const handleAdopt = async () => {
    if (!id) return;
    setAdopting(true);
    try {
      const response = await api.post('/adoption', { petId: id });
      if (response.data?.success) {
        toast.success(response.data.message || "Adoption request submitted!");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to submit adoption request");
    } finally {
      setAdopting(false);
    }
  };

  useEffect(() => {
    const fetchPet = async () => {
      try {
        const response = await api.get(`/pet/${id}`);
        if (response.data?.success) {
          setPet(response.data.data);
        }
      } catch (error) {
        console.error("Failed to fetch pet details", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPet();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-svh bg-muted/20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="flex flex-col items-center justify-center min-h-svh bg-muted/20 p-6 text-center">
        <div className="text-4xl mb-4">😿</div>
        <h2 className="text-2xl font-bold mb-2">Pet not found</h2>
        <p className="text-muted-foreground mb-6">The pet you are looking for does not exist or has been removed.</p>
        <Link to="/">
          <Button>Back to Home</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-muted/20 p-6 md:p-10">
      <div className="max-w-4xl mx-auto w-full">
        <div className="mb-6 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate(-1)} className="cursor-pointer">&larr; Back</Button>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            pet.status === 'AVAILABLE' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' :
            'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
          }`}>
            {pet.status}
          </span>
        </div>

        <div className="bg-background rounded-2xl overflow-hidden shadow-sm border md:flex">
          <div className="md:w-1/3 aspect-[4/5] md:aspect-auto bg-muted/40 relative flex items-center justify-center border-b md:border-b-0 md:border-r overflow-hidden">
             {pet.imageUrl ? (
               <img 
                 src={pet.imageUrl} 
                 alt={pet.name} 
                 className="h-full w-full object-cover" 
               />
             ) : (
               <span className="text-6xl">🐾</span>
             )}
          </div>
          
          <div className="p-6 md:w-2/3 flex flex-col">
            <h1 className="text-3xl font-bold tracking-tight mb-6">{pet.name}</h1>
            
            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Age</p>
                <p className="font-medium">{pet.age} {pet.age === 1 ? 'year' : 'years'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Gender</p>
                <p className="font-medium capitalize">{pet.gender.toLowerCase()}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Species</p>
                <p className="font-medium">{pet.species?.name || 'Unknown'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Breed</p>
                <p className="font-medium">{pet.breed?.name || 'Unknown'}</p>
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Added On</p>
                <p className="font-medium">{new Date(pet.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            <div className="mb-8 flex-1">
              <h3 className="text-lg font-semibold mb-2">About {pet.name}</h3>
              {pet.description ? (
                <p className="text-muted-foreground leading-relaxed text-sm">{pet.description}</p>
              ) : (
                <p className="text-muted-foreground italic text-sm">No description provided for this pet yet.</p>
              )}
            </div>

            <div className="mt-auto pt-6 border-t flex flex-col sm:flex-row gap-4">
              {pet.status !== 'AVAILABLE' ? (
                <Button className="flex-1 cursor-pointer h-12 text-base sm:h-10 sm:text-sm" disabled>
                  Currently Unavailable
                </Button>
              ) : isLoggedIn ? (
                <Button 
                  className="flex-1 cursor-pointer h-12 text-base sm:h-10 sm:text-sm" 
                  disabled={adopting}
                  onClick={handleAdopt}
                >
                  {adopting ? 'Applying...' : 'Adopt Me!'}
                </Button>
              ) : (
                <Button variant="outline" className="flex-1 cursor-pointer h-12 text-base sm:h-10 sm:text-sm" onClick={() => navigate('/login')}>
                  Login to Adopt
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
