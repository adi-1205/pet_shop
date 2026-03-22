import { useState, useEffect } from "react"
import { api } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"
import { 
  Check, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Calendar,
  User as UserIcon,
  PawPrint
} from "lucide-react"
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
type Breed = { id: string; name: string }
type Pet = {
  id: string;
  name: string;
  species: Species;
  breed: Breed;
}
type User = {
  id: string;
  name: string;
  email: string;
}
type AdoptionRequest = {
  id: string;
  status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";
  createdAt: string;
  pet: Pet;
  user: User;
}

export function AdminAdoptions() {
  const [requests, setRequests] = useState<AdoptionRequest[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalItems, setTotalItems] = useState(0)
  const itemsPerPage = 10
  const [loading, setLoading] = useState(true)

  // Status for AlertDialog
  const [rejectingId, setRejectingId] = useState<string | null>(null)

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
    } catch {
      toast.error("Failed to load adoption requests")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchRequests()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage])

  const handleUpdateStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    try {
      await api.patch(`/adoption/${id}/status`, { status })
      toast.success(`Request ${status.toLowerCase()} successfully`)
      fetchRequests()
    } catch (e: any) {
      // Error handled by interceptor
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Adoption Requests</h1>
          <p className="text-muted-foreground">Review, approve, or reject adoption requests.</p>
        </div>
      </div>

      <div className="border rounded-lg overflow-x-auto bg-background shadow-sm">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
            <tr>
              <th className="px-6 py-4 font-medium">Pet</th>
              <th className="px-6 py-4 font-medium">Applicant</th>
              <th className="px-6 py-4 font-medium text-center">Date</th>
              <th className="px-6 py-4 font-medium text-center">Status</th>
              <th className="px-6 py-4 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div></td></tr>
            ) : requests.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-muted-foreground font-medium italic">No adoption requests found</td></tr>
            ) : (
              requests.map((request) => (
                <tr key={request.id} className="border-t hover:bg-muted/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-0.5">
                      <div className="font-semibold flex items-center gap-1.5 text-foreground">
                        <PawPrint size={14} className="text-primary" /> {request.pet?.name}
                      </div>
                      <div className="text-xs text-muted-foreground pl-5">
                        {request.pet?.species?.name} • {request.pet?.breed?.name}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col gap-0.5">
                      <div className="font-medium flex items-center gap-1.5">
                        <UserIcon size={14} className="text-muted-foreground" /> {request.user?.name}
                      </div>
                      <div className="text-xs text-muted-foreground pl-5">{request.user?.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-1.5 text-muted-foreground text-xs font-medium">
                      <Calendar size={13} /> {new Date(request.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] tracking-wider font-bold uppercase ring-1 ring-inset
                        ${request.status === 'APPROVED' ? 'bg-green-100 text-green-700 ring-green-600/20 dark:bg-green-900/30 dark:text-green-400' :
                          request.status === 'REJECTED' ? 'bg-red-100 text-red-700 ring-red-600/20 dark:bg-red-900/30 dark:text-red-400' :
                            request.status === 'PENDING' ? 'bg-blue-100 text-blue-700 ring-blue-600/20 dark:bg-blue-900/30 dark:text-blue-400' :
                            'bg-muted text-muted-foreground active:ring-muted-foreground/20'}`}>
                        {request.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {request.status === 'PENDING' && (
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleUpdateStatus(request.id, "APPROVED")} 
                          className="hover:bg-green-100 dark:hover:bg-green-900/40 text-green-600 dark:text-green-500 p-2 rounded-full transition-all cursor-pointer border border-transparent hover:border-green-200" 
                          title="Approve Request"
                        >
                          <Check size={18} strokeWidth={2.5} />
                        </button>
                        <button 
                          onClick={() => setRejectingId(request.id)} 
                          className="hover:bg-red-100 dark:hover:bg-red-900/40 text-red-600 dark:text-red-500 p-2 rounded-full transition-all cursor-pointer border border-transparent hover:border-red-200" 
                          title="Reject Request"
                        >
                          <X size={18} strokeWidth={2.5} />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-end gap-4 py-4 px-1">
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

      {/* Rejection Confirmation Dialog */}
      <AlertDialog open={!!rejectingId} onOpenChange={(open) => !open && setRejectingId(null)}>
        <AlertDialogContent className="sm:max-w-[420px] rounded-xl shadow-xl overflow-hidden animate-in zoom-in-95 duration-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl font-bold">Reject Adoption Request?</AlertDialogTitle>
            <AlertDialogDescription className="text-sm leading-relaxed pt-1">
              Are you sure you want to reject this adoption request? This action cannot be undone and the applicant will be notified of the decision.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="pt-2 gap-2 sm:gap-0">
            <AlertDialogCancel className="cursor-pointer font-medium hover:bg-muted/80 rounded-lg transition-colors border-muted-foreground/20 mr-2">Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive hover:bg-destructive/90 text-destructive-foreground cursor-pointer font-bold rounded-lg transition-all shadow-md active:scale-[0.98]"
              onClick={() => {
                if (rejectingId) handleUpdateStatus(rejectingId, "REJECTED")
                setRejectingId(null)
              }}
            >
              Confirm Rejection
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
