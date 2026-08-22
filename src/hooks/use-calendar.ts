import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export type TimeBlock = {
  id: string;
  title: string;
  description: string;
  start_time: string; // ISO string
  end_time: string;   // ISO string
  color: string;
  task_id: string | null;
};

export function useCalendar() {
  const queryClient = useQueryClient();

  const { data: blocks = [], isLoading, error } = useQuery<TimeBlock[]>({
    queryKey: ["calendar-blocks"],
    queryFn: async () => {
      const res = await fetch("http://localhost:8000/api/v1/calendar/blocks");
      if (!res.ok) throw new Error("Failed to fetch calendar blocks");
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
  });

  const createBlock = useMutation({
    mutationFn: async (newBlock: Omit<TimeBlock, "id">) => {
      const res = await fetch("http://localhost:8000/api/v1/calendar/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBlock),
      });
      if (!res.ok) throw new Error("Failed to create block");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar-blocks"] });
    },
  });

  const deleteBlock = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`http://localhost:8000/api/v1/calendar/blocks/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete block");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["calendar-blocks"] });
    },
  });

  return {
    blocks,
    isLoading,
    error,
    createBlock: createBlock.mutateAsync,
    deleteBlock: deleteBlock.mutateAsync,
  };
}
