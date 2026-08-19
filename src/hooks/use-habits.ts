import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { HabitCreate } from "@/lib/api/types";

export function useHabits() {
  const queryClient = useQueryClient();

  const { data: habits = [], isLoading } = useQuery({
    queryKey: ["habits"],
    queryFn: apiClient.habits.getAll,
  });

  const { data: allLogs = [] } = useQuery({
    queryKey: ["habit-logs"],
    queryFn: apiClient.habits.getAllLogs,
  });

  const createHabit = useMutation({
    mutationFn: (data: HabitCreate) => apiClient.habits.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["habits"] }),
  });

  const deleteHabit = useMutation({
    mutationFn: (id: string) => apiClient.habits.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["habits"] });
      queryClient.invalidateQueries({ queryKey: ["habit-logs"] });
    },
  });

  const toggleHabit = useMutation({
    mutationFn: (id: string) => apiClient.habits.toggle(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["habit-logs"] }),
  });

  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const isCheckedToday = (habitId: string) =>
    allLogs.some((l) => l.habit_id === habitId && l.date === today && l.done);

  const getStreak = (habitId: string): number => {
    const logs = allLogs
      .filter((l) => l.habit_id === habitId && l.done)
      .map((l) => l.date)
      .sort()
      .reverse();

    if (logs.length === 0) return 0;

    let streak = 0;
    let checkDate = new Date();
    for (const logDate of logs) {
      const d = new Date(checkDate);
      d.setDate(d.getDate() - streak);
      const expected = d.toISOString().split("T")[0];
      if (logDate === expected) {
        streak++;
      } else {
        break;
      }
    }
    return streak;
  };

  return {
    habits,
    allLogs,
    isLoading,
    createHabit: createHabit.mutateAsync,
    deleteHabit: deleteHabit.mutateAsync,
    toggleHabit: toggleHabit.mutateAsync,
    isCheckedToday,
    getStreak,
  };
}
