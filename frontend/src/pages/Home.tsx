import { useEffect, useState } from "react"
import { api } from "@/lib/api"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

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
}

export function Home() {
  const [pets, setPets] = useState<Pet[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const itemsPerPage = 15

  // Filter states
  const [speciesList, setSpeciesList] = useState<{ id: string, name: string }[]>([])
  const [breedList, setBreedList] = useState<{ id: string, name: string, speciesId: string }[]>([])
  const [search, setSearch] = useState('')
  const [selectedSpecies, setSelectedSpecies] = useState('all')
  const [selectedBreed, setSelectedBreed] = useState('all')
  const [ageRange, setAgeRange] = useState('all')

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    const fetchPets = async () => {
      setLoading(true)
      try {
        const params: any = { 
          page: currentPage, 
          limit: itemsPerPage,
          status: 'AVAILABLE'
        }

        if (search) params.search = search
        if (selectedSpecies !== 'all') params.speciesId = selectedSpecies
        if (selectedBreed !== 'all') params.breedId = selectedBreed
        if (ageRange !== 'all') params.ageRange = ageRange

        const response = await api.get('/pet', { params })
        if (response.data?.success) {
          setPets(response.data.data.items || [])
          setTotalItems(response.data.data.meta?.total || 0)
        }
      } catch (error) {
        console.error("Failed to fetch pets", error)
      } finally {
        setLoading(false)
      }
    }

    const timer = setTimeout(fetchPets, search ? 400 : 0)
    return () => clearTimeout(timer)
  }, [currentPage, search, selectedSpecies, selectedBreed, ageRange])

  const fetchInitialData = async () => {
    try {
      const [speciesRes, breedRes] = await Promise.all([
        api.get("/pet/species"),
        api.get("/pet/breed")
      ])
      setSpeciesList(speciesRes.data?.data || [])
      setBreedList(breedRes.data?.data || [])
    } catch (e: any) {
      console.error("Failed to load metadata", e)
    }
  }

  const resetFilters = () => {
    setSearch('')
    setSelectedSpecies('all')
    setSelectedBreed('all')
    setAgeRange('all')
    setCurrentPage(1)
  }

  const filteredBreeds = breedList.filter(b => selectedSpecies === 'all' || b.speciesId === selectedSpecies)

  return (
    <div className="flex-1 p-6 bg-muted/20 min-h-[calc(100svh-4rem)]">
      <main className="max-w-7xl mx-auto w-full space-y-8">
        {/* Search and Filters - Single Row */}
        <div className="bg-background border rounded-2xl p-4 shadow-sm">
          <div className="flex flex-col lg:flex-row items-center gap-4">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <Input
                placeholder="Search pets by name or breed..."
                className="pl-10 h-10 rounded-lg bg-muted/50 border-transparent focus:bg-background transition-all"
                value={search}
                onChange={e => {
                  setSearch(e.target.value)
                  setCurrentPage(1)
                }}
              />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full lg:w-auto lg:min-w-[500px]">
              <Select value={selectedSpecies} onValueChange={(val) => {
                setSelectedSpecies(val)
                setSelectedBreed('all')
                setCurrentPage(1)
              }}>
                <SelectTrigger className="h-10 rounded-lg bg-muted/50 border-transparent transition-all hover:bg-muted font-medium">
                  <SelectValue placeholder="All Species" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Species</SelectItem>
                  {speciesList.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={selectedBreed} onValueChange={(val) => {
                setSelectedBreed(val)
                setCurrentPage(1)
              }}>
                <SelectTrigger className="h-10 rounded-lg bg-muted/50 border-transparent transition-all hover:bg-muted font-medium">
                  <SelectValue placeholder="All Breeds" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Breeds</SelectItem>
                  {filteredBreeds.map(b => <SelectItem key={b.id} value={b.id}>{b.name}</SelectItem>)}
                </SelectContent>
              </Select>

              <Select value={ageRange} onValueChange={(val) => {
                setAgeRange(val)
                setCurrentPage(1)
              }}>
                <SelectTrigger className="h-10 rounded-lg bg-muted/50 border-transparent transition-all hover:bg-muted font-medium">
                  <SelectValue placeholder="All Ages" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ages</SelectItem>
                  <SelectItem value="0-1">0-1 Year</SelectItem>
                  <SelectItem value="1-2">1-2 Years</SelectItem>
                  <SelectItem value="2-3">2-3 Years</SelectItem>
                  <SelectItem value=">3">3+ Years</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(search || selectedSpecies !== 'all' || selectedBreed !== 'all' || ageRange !== 'all') && (
              <Button variant="ghost" size="sm" onClick={resetFilters} className="text-muted-foreground hover:text-foreground h-10 px-3">
                <X size={16} className="mr-1" /> Reset
              </Button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-background rounded-2xl border border-dashed border-muted-foreground/20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary mb-4"></div>
            <p className="text-muted-foreground font-medium">Finding pets for you...</p>
          </div>
        ) : pets.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {pets.map(pet => (
                <div key={pet.id} className="group bg-background border rounded-2xl overflow-hidden shadow-sm flex flex-col transition-all hover:shadow-xl hover:-translate-y-1 border-transparent hover:border-primary/20">
                  <div className="h-40 sm:h-56 bg-muted/50 relative flex items-center justify-center border-b group-hover:bg-primary/5 transition-colors overflow-hidden">
                    {pet.imageUrl ? (
                      <img 
                        src={pet.imageUrl} 
                        alt={pet.name} 
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" 
                      />
                    ) : (
                      <span className="text-4xl group-hover:scale-110 transition-transform duration-300">🐾</span>
                    )}
                    <div className="absolute top-3 right-3 opacity-90 group-hover:opacity-100 transition-opacity">
                      <Badge className={`${
                        pet.status === 'AVAILABLE' ? 'bg-green-500 hover:bg-green-600' : 'bg-yellow-500 hover:bg-yellow-600'
                      } text-white border-none shadow-sm capitalize`}>
                        {pet.status.toLowerCase()}
                      </Badge>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="mb-4 flex-1">
                      <h3 className="text-xl font-bold tracking-tight mb-1 truncate group-hover:text-primary transition-colors">{pet.name}</h3>
                      <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-3">
                        {pet.species?.name} • {pet.breed?.name}
                      </p>
                      
                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground bg-muted/30 p-2.5 rounded-xl border border-muted/50">
                        <div className="space-y-0.5">
                          <span className="font-bold text-foreground opacity-30 text-[9px] uppercase">Age</span>
                          <p className="font-semibold text-foreground/80">{pet.age} {pet.age === 1 ? 'mo' : 'mos'}</p>
                        </div>
                        <div className="space-y-0.5">
                          <span className="font-bold text-foreground opacity-30 text-[9px] uppercase">Gender</span>
                          <p className="font-semibold text-foreground/80 capitalize">{pet.gender.toLowerCase()}</p>
                        </div>
                      </div>

                      {pet.description && (
                        <p className="mt-4 text-xs text-muted-foreground line-clamp-2 leading-relaxed h-8">
                          {pet.description}
                        </p>
                      )}
                    </div>

                    <Button asChild className="w-full cursor-pointer h-10 text-sm font-bold rounded-xl transition-all shadow-sm hover:shadow-md" variant="secondary">
                      <Link to={`/pet/${pet.id}`}>View Details</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {totalItems > itemsPerPage && (
              <div className="flex items-center justify-end gap-4 py-8">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 cursor-pointer rounded-xl hover:bg-primary hover:text-white transition-all shadow-sm active:scale-95"
                  onClick={() => {
                    setCurrentPage(prev => Math.max(1, prev - 1))
                  }}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft size={20} />
                </Button>

                <div className="flex items-center justify-center p-2.5 min-w-[3.5rem] bg-background border rounded-xl shadow-inner font-bold text-sm text-primary">
                  {currentPage} <span className="mx-1 text-muted-foreground font-normal">/</span> {Math.ceil(totalItems / itemsPerPage) || 1}
                </div>

                <Button
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 cursor-pointer rounded-xl hover:bg-primary hover:text-white transition-all shadow-sm active:scale-95"
                  onClick={() => {
                    setCurrentPage(prev => Math.min(Math.ceil(totalItems / itemsPerPage), prev + 1))
                  }}
                  disabled={currentPage >= Math.ceil(totalItems / itemsPerPage) || totalItems === 0}
                >
                  <ChevronRight size={20} />
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-20 bg-background rounded-2xl border border-dashed border-muted-foreground/20 flex flex-col items-center">
            <h2 className="text-xl font-bold text-foreground mb-4">No pets found</h2>
            {(search || selectedSpecies !== 'all' || selectedBreed !== 'all' || ageRange !== 'all') && (
              <Button onClick={resetFilters} variant="secondary" className="font-bold rounded-xl h-9 px-6 cursor-pointer shadow-sm active:scale-[0.98]">
                Clear All Filters
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  )
}
