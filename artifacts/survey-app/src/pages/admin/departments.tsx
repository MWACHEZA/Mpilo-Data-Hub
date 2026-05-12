import { useState } from "react";
import {
  useListDepartments,
  getListDepartmentsQueryKey,
  useCreateDepartment,
  useDeleteDepartment,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/AdminLayout";
import { useToast } from "@/hooks/use-toast";

export default function AdminDepartmentsPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { data: departments = [], isLoading } = useListDepartments({
    query: { queryKey: getListDepartmentsQueryKey() },
  });

  const createDept = useCreateDepartment();
  const deleteDept = useDeleteDepartment();

  const [newName, setNewName] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      await createDept.mutateAsync({ data: { name: newName.trim() } });
      queryClient.invalidateQueries({ queryKey: getListDepartmentsQueryKey() });
      setNewName("");
      toast({ title: "Department added", description: newName.trim() });
    } catch {
      toast({ title: "Failed to add department", variant: "destructive" });
    }
  }

  async function handleDelete(id: number, name: string) {
    setDeletingId(id);
    try {
      await deleteDept.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListDepartmentsQueryKey() });
      toast({ title: "Department removed", description: name });
    } catch {
      toast({ title: "Failed to remove department", variant: "destructive" });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <AdminLayout>
      <div className="px-8 py-7 max-w-2xl">
        <div className="mb-7">
          <h1 className="text-xl font-bold text-foreground">Departments</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage the departments that appear in the survey dropdown.
          </p>
        </div>

        {/* Add new */}
        <div className="bg-card border border-card-border rounded-lg p-6 shadow-sm mb-6">
          <h2 className="text-sm font-semibold text-foreground mb-4 uppercase tracking-wide">
            Add Department
          </h2>
          <form onSubmit={handleCreate} className="flex gap-3">
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Department name, e.g. Radiology"
              className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              required
            />
            <button
              type="submit"
              disabled={createDept.isPending || !newName.trim()}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {createDept.isPending ? "Adding..." : "Add"}
            </button>
          </form>
        </div>

        {/* Department list */}
        <div className="bg-card border border-card-border rounded-lg shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-card-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              {departments.length} department{departments.length !== 1 ? "s" : ""}
            </p>
          </div>
          {isLoading ? (
            <div className="px-5 py-8 text-sm text-muted-foreground">Loading...</div>
          ) : departments.length === 0 ? (
            <div className="px-5 py-8 text-sm text-muted-foreground text-center">
              No departments yet. Add one above.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {departments.map((d) => (
                <li key={d.id} className="flex items-center justify-between px-5 py-3">
                  <span className="text-sm font-medium text-foreground">{d.name}</span>
                  <button
                    onClick={() => handleDelete(d.id, d.name)}
                    disabled={deletingId === d.id}
                    className="text-xs text-destructive hover:underline disabled:opacity-50 font-medium transition-opacity"
                  >
                    {deletingId === d.id ? "Removing..." : "Remove"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          Removing a department does not delete existing survey responses linked to it.
        </p>
      </div>
    </AdminLayout>
  );
}
