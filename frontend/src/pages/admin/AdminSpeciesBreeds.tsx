import { useState, useEffect } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Plus, Trash2, X } from "lucide-react";

// Types
type Species = { id: string; name: string };
type Breed = { id: string; name: string; speciesId: string; species?: Species };

export function AdminSpeciesBreeds() {
  const [speciesList, setSpeciesList] = useState<Species[]>([]);
  const [breedList, setBreedList] = useState<Breed[]>([]);

  const [isSpeciesModalOpen, setIsSpeciesModalOpen] = useState(false);
  const [speciesName, setSpeciesName] = useState("");

  const [isBreedModalOpen, setIsBreedModalOpen] = useState(false);
  const [breedName, setBreedName] = useState("");
  const [breedSpeciesId, setBreedSpeciesId] = useState("");

  const fetchData = async () => {
    try {
      const [speciesRes, breedRes] = await Promise.all([
        api.get("/pet/species"),
        api.get("/pet/breed"),
      ]);
      setSpeciesList(speciesRes.data?.data || []);
      setBreedList(breedRes.data?.data || []);
    } catch (e: any) {
      toast.error("Failed to load species or breeds");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Species handlers
  const handleCreateSpecies = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/pet/species", { name: speciesName });
      toast.success("Species created");
      setSpeciesName("");
      setIsSpeciesModalOpen(false);
      fetchData();
    } catch (e) {}
  };

  const handleDeleteSpecies = async (id: string) => {
    if (!confirm("Delete this species? This will also remove related breeds.")) return;
    try {
      await api.delete(`/pet/species/${id}`);
      toast.success("Species deleted");
      fetchData();
    } catch (e) {}
  };

  // Breed handlers
  const handleCreateBreed = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/pet/breed", { name: breedName, speciesId: breedSpeciesId });
      toast.success("Breed created");
      setBreedName("");
      setBreedSpeciesId("");
      setIsBreedModalOpen(false);
      fetchData();
    } catch (e) {}
  };

  const handleDeleteBreed = async (id: string) => {
    if (!confirm("Delete this breed?")) return;
    try {
      await api.delete(`/pet/breed/${id}`);
      toast.success("Breed deleted");
      fetchData();
    } catch (e) {}
  };

  return (
    <div className="space-y-8">
      {/* Species Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Species Management</h2>
          <Button onClick={() => setIsSpeciesModalOpen(true)} className="gap-2">
            <Plus size={16} /> Add Species
          </Button>
        </div>
        <div className="border rounded-lg overflow-x-auto bg-background shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {speciesList.map(s => (
                <tr key={s.id} className="border-t hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-3">{s.name}</td>
                  <td className="px-6 py-3 text-right">
                    <button onClick={() => handleDeleteSpecies(s.id)} className="text-muted-foreground hover:text-destructive transition-colors p-2" aria-label="Delete species">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Breed Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-bold">Breed Management</h2>
          <Button onClick={() => setIsBreedModalOpen(true)} className="gap-2">
            <Plus size={16} /> Add Breed
          </Button>
        </div>
        <div className="border rounded-lg overflow-x-auto bg-background shadow-sm">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
              <tr>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Species</th>
                <th className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {breedList.map(b => (
                <tr key={b.id} className="border-t hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-3">{b.name}</td>
                  <td className="px-6 py-3">{b.species?.name || speciesList.find(s => s.id === b.speciesId)?.name || ""}</td>
                  <td className="px-6 py-3 text-right">
                    <button onClick={() => handleDeleteBreed(b.id)} className="text-muted-foreground hover:text-destructive transition-colors p-2" aria-label="Delete breed">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Species Modal */}
      {isSpeciesModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-background border rounded-xl w-full max-w-md p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Add New Species</h3>
              <button onClick={() => setIsSpeciesModalOpen(false)} className="text-muted-foreground hover:bg-muted p-2 rounded-full">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateSpecies} className="space-y-3">
              <input
                required
                placeholder="Species name"
                value={speciesName}
                onChange={e => setSpeciesName(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsSpeciesModalOpen(false)}>Cancel</Button>
                <Button type="submit">Create</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Breed Modal */}
      {isBreedModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-background border rounded-xl w-full max-w-md p-6 space-y-4 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Add New Breed</h3>
              <button onClick={() => setIsBreedModalOpen(false)} className="text-muted-foreground hover:bg-muted p-2 rounded-full">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleCreateBreed} className="space-y-3">
              <input
                required
                placeholder="Breed name"
                value={breedName}
                onChange={e => setBreedName(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <select
                required
                value={breedSpeciesId}
                onChange={e => setBreedSpeciesId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="" disabled>Select species</option>
                {speciesList.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsBreedModalOpen(false)}>Cancel</Button>
                <Button type="submit">Create</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
