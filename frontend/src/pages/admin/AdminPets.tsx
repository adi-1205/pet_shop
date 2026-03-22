import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { Plus, Edit, Trash2, X, ChevronLeft, ChevronRight } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

// Types
type Species = { id: string; name: string }
type Breed = { id: string; name: string; speciesId: string }
type Pet = {
  id: string;
  name: string;
  age: number;
  gender: "MALE" | "FEMALE";
  status: "AVAILABLE" | "PENDING" | "ADOPTED" | "UNAVAILABLE";
  description: string;
  species: Species;
  breed: Breed;
  speciesId: string;
  breedId: string;
  imageUrl?: string;
}

export function AdminPets() {
  const [pets, setPets] = useState<Pet[]>([])
  const [speciesList, setSpeciesList] = useState<Species[]>([])
  const [breedList, setBreedList] = useState<Breed[]>([])

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "MALE",
    speciesId: "",
    breedId: "",
    description: "",
    status: "AVAILABLE",
    imageUrl: ""
  })

  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 10
  const [totalItems, setTotalItems] = useState(0)


  const fetchInitialData = async () => {
    try {
      const [specRes, breedRes] = await Promise.all([
        api.get("/pet/species"),
        api.get("/pet/breed")
      ])
      setSpeciesList(specRes.data?.data || [])
      setBreedList(breedRes.data?.data || [])
    } catch {
      toast.error("Failed to load metadata")
    }
  }

  const fetchPets = async () => {
    try {
      const response = await api.get(`/pet?page=${currentPage}&limit=${itemsPerPage}`)
      setPets(response.data?.data?.items || [])
      setTotalItems(response.data?.data?.meta?.total || 0)
    } catch {
      toast.error("Failed to load pets")
    }
  }

  useEffect(() => {
    fetchInitialData()
  }, [])

  useEffect(() => {
    fetchPets()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage, itemsPerPage])


  const handleOpenModal = (pet?: Pet) => {
    setImageFile(null)
    if (pet) {
      setEditingId(pet.id)
      setFormData({
        name: pet.name,
        age: pet.age.toString(),
        gender: pet.gender,
        speciesId: pet.speciesId || pet.species?.id || "",
        breedId: pet.breedId || pet.breed?.id || "",
        description: pet.description || "",
        status: pet.status,
        imageUrl: pet.imageUrl || ""
      })
    } else {
      setEditingId(null)
      setFormData({
        name: "",
        age: "",
        gender: "MALE",
        speciesId: speciesList[0]?.id || "",
        breedId: "",
        description: "",
        status: "AVAILABLE",
        imageUrl: ""
      })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const payload = new FormData()
      payload.append("name", formData.name)
      payload.append("age", formData.age)
      payload.append("gender", formData.gender)
      payload.append("speciesId", formData.speciesId)
      payload.append("breedId", formData.breedId)
      payload.append("description", formData.description)
      
      if (imageFile) {
        payload.append("image", imageFile)
      } else if (formData.imageUrl) {
        payload.append("imageUrl", formData.imageUrl)
      }

      const config = {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      }

      if (editingId) {
        // Edit flow
        await api.patch(`/pet/${editingId}`, payload, config)

        // Update status separately if needed
        const currentPet = pets.find(p => p.id === editingId);
        if (currentPet && currentPet.status !== formData.status) {
          await api.patch(`/pet/${editingId}/status`, { status: formData.status })
        }
        toast.success("Pet updated successfully")
      } else {
        // Create flow
        await api.post("/pet", payload, config)
        toast.success("Pet created successfully")
      }
      setIsModalOpen(false)
      if (!editingId) {
        setCurrentPage(1)
      } else {
        fetchPets()
      }
    } catch {
      // Error is handled by api interceptor
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/pet/${id}`)
      toast.success("Pet deleted")
      if (pets.length === 1 && currentPage > 1) {
        setCurrentPage(prev => prev - 1)
      } else {
        fetchPets()
      }
    } catch { 
      // Error handled by interceptor
    }
  }

  const filteredBreeds = breedList.filter(b => b.speciesId === formData.speciesId)

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pets Management</h1>
          <p className="text-muted-foreground">Add, update or delete pets.</p>
        </div>
        <Button onClick={() => handleOpenModal()} className="gap-2 cursor-pointer">
          <Plus size={16} /> Add New Pet
        </Button>
      </div>

      <div className="border rounded-lg overflow-x-auto bg-background shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
            <tr>
              <th className="px-6 py-4 font-medium">Name</th>
              <th className="px-6 py-4 font-medium">Species & Breed</th>
              <th className="px-6 py-4 font-medium">Age & Gender</th>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {pets.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No pets found</td></tr>
            ) : (
              pets.map((pet) => (
                <tr key={pet.id} className="border-t hover:bg-muted/50 transition-colors text-nowrap">
                  <td className="px-6 py-4 font-medium">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full overflow-hidden bg-muted flex-shrink-0">
                        {pet.imageUrl ? (
                          <img src={pet.imageUrl} alt={pet.name} className="h-full w-full object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-muted-foreground text-[10px]">No Image</div>
                        )}
                      </div>
                      {pet.name}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {pet.species?.name} <span className="text-muted-foreground px-1">•</span> {pet.breed?.name}
                  </td>
                  <td className="px-6 py-4">
                    {pet.age} mos <span className="text-muted-foreground px-1">•</span> {pet.gender}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] tracking-wider font-bold uppercase
                      ${pet.status === 'AVAILABLE' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                        pet.status === 'ADOPTED' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                          'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'}`}>
                      {pet.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => handleOpenModal(pet)} className="text-muted-foreground hover:text-primary transition-colors p-2 cursor-pointer" aria-label="Edit pet">
                        <Edit size={18} />
                      </button>
                      <button onClick={() => setDeletingId(pet.id)} className="text-muted-foreground hover:text-destructive transition-colors p-2 cursor-pointer" aria-label="Delete pet">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      <div className="flex items-center justify-end gap-4 py-4">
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-0">
          <div className="bg-background border shadow-lg rounded-xl w-full max-w-2xl max-h-[90svh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-xl font-semibold">{editingId ? 'Edit Pet' : 'Add New Pet'}</h2>
              <button type="button" onClick={() => setIsModalOpen(false)} className="text-muted-foreground hover:bg-muted p-2 rounded-full transition-colors cursor-pointer">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <input required value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="Max" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Age (Years)</label>
                  <input required type="number" min="0" value={formData.age} onChange={e => setFormData({ ...formData, age: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50" placeholder="2" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Species</label>
                  <select required value={formData.speciesId} onChange={e => setFormData({ ...formData, speciesId: e.target.value, breedId: "" })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background cursor-pointer">
                    <option value="" disabled>Select species</option>
                    {speciesList.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Breed</label>
                  <select required value={formData.breedId} onChange={e => setFormData({ ...formData, breedId: e.target.value })} disabled={!formData.speciesId} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:bg-muted cursor-pointer">
                    <option value="" disabled>Select breed</option>
                    {filteredBreeds.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Gender</label>
                  <select required value={formData.gender} onChange={e => setFormData({ ...formData, gender: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background cursor-pointer">
                    <option value="MALE">Male</option>
                    <option value="FEMALE">Female</option>
                  </select>
                </div>
                {editingId && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Status</label>
                    <select required value={formData.status} onChange={e => setFormData({ ...formData, status: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background cursor-pointer">
                      <option value="AVAILABLE">Available</option>
                      <option value="PENDING">Pending</option>
                      <option value="ADOPTED">Adopted</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Description</label>
                <textarea rows={4} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="Friendly and energetic..."></textarea>
              </div>

              <div className="space-y-4 pt-2 border-t">
                <label className="text-sm font-medium">Pet Image</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground">Upload from device</label>
                    <input type="file" accept="image/*" onChange={e => setImageFile(e.target.files?.[0] || null)} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm file:border-0 file:bg-transparent file:text-sm file:font-medium cursor-pointer" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-muted-foreground">Or paste image link</label>
                    <input value={formData.imageUrl} onChange={e => setFormData({ ...formData, imageUrl: e.target.value })} className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="https://example.com/image.jpg" />
                  </div>
                </div>
                { (imageFile || formData.imageUrl) && (
                  <div className="mt-2 h-32 w-32 rounded-lg border overflow-hidden bg-muted">
                    <img 
                      src={imageFile ? URL.createObjectURL(imageFile) : formData.imageUrl} 
                      alt="Preview" 
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="pt-4 flex items-center justify-end gap-2 border-t mt-6">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} className="cursor-pointer">Cancel</Button>
                <Button type="submit" className="cursor-pointer">{editingId ? 'Save Changes' : 'Create Pet'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingId} onOpenChange={(open) => !open && setDeletingId(null)}>
        <AlertDialogContent className="sm:max-w-[420px] rounded-xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">Delete Pet?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed pt-1">
              Are you sure you want to delete this pet? This action cannot be undone and all associated data will be permanently removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-2 gap-2 sm:gap-0">
            <AlertDialogCancel className="cursor-pointer font-medium hover:bg-muted/80 rounded-lg transition-colors border-muted-foreground/20 mr-2">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground cursor-pointer font-bold rounded-lg transition-all shadow-md active:scale-[0.98]"
              onClick={() => {
                if (deletingId) handleDelete(deletingId)
                setDeletingId(null)
              }}
            >
              Delete Pet
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
