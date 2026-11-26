import { useState, type FormEvent } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useToast } from "../hooks/useToast";

interface ManageCitiesModalProps {
  cities: string[];
  activeCity: string;
  onClose: () => void;
  onAdd: (name: string) => void;
  onRename: (oldName: string, newName: string) => void;
  onRemove: (name: string) => void;
}

export function ManageCitiesModal({
  cities,
  activeCity,
  onClose,
  onAdd,
  onRename,
  onRemove,
}: ManageCitiesModalProps) {
  const { toast } = useToast();
  const [newCity, setNewCity] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const [pendingRemove, setPendingRemove] = useState<string | null>(null);

  function handleAdd(e: FormEvent) {
    e.preventDefault();
    const trimmed = newCity.trim();
    if (!trimmed) return;
    if (cities.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      toast("That city already exists");
      return;
    }
    onAdd(trimmed);
    setNewCity("");
    toast(`Added ${trimmed}`);
  }

  function startRename(city: string) {
    setEditing(city);
    setEditValue(city);
  }

  function commitRename() {
    if (!editing) return;
    const trimmed = editValue.trim();
    if (!trimmed) {
      setEditing(null);
      return;
    }
    if (
      trimmed !== editing &&
      cities.some((c) => c.toLowerCase() === trimmed.toLowerCase())
    ) {
      toast("That city already exists");
      return;
    }
    onRename(editing, trimmed);
    setEditing(null);
  }

  function confirmRemove() {
    if (!pendingRemove) return;
    if (cities.length <= 1) {
      toast("Keep at least one city");
      setPendingRemove(null);
      return;
    }
    onRemove(pendingRemove);
    setPendingRemove(null);
  }

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage cities</DialogTitle>
            <DialogDescription>
              Add a territory, rename it, or remove it from the city switcher.
              Existing leads keep their city name.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleAdd}>
            <FieldGroup>
              <Field orientation="horizontal">
                <FieldLabel htmlFor="new-city" className="sr-only">
                  City name
                </FieldLabel>
                <Input
                  id="new-city"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="Add a city"
                />
                <Button type="submit">Add</Button>
              </Field>
            </FieldGroup>
          </form>

          <ul className="flex max-h-72 flex-col gap-2 overflow-y-auto">
            {cities.map((city) => (
              <li
                key={city}
                className="flex items-center gap-2 rounded-lg border px-3 py-2"
              >
                {editing === city ? (
                  <>
                    <Input
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename();
                        if (e.key === "Escape") setEditing(null);
                      }}
                      aria-label={`Rename ${city}`}
                      autoFocus
                    />
                    <Button type="button" size="sm" onClick={commitRename}>
                      Save
                    </Button>
                  </>
                ) : (
                  <>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {city}
                      {city === activeCity ? (
                        <span className="ml-2 text-xs font-normal text-primary">
                          Active
                        </span>
                      ) : null}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => startRename(city)}
                    >
                      Rename
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setPendingRemove(city)}
                    >
                      Remove
                    </Button>
                  </>
                )}
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={pendingRemove !== null}
        onOpenChange={(open) => !open && setPendingRemove(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {pendingRemove}?</AlertDialogTitle>
            <AlertDialogDescription>
              Leads in this city keep their city name, but the city disappears
              from filters and the switcher.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={confirmRemove}>
              Remove city
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
