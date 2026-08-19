import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { FlashcardCreate } from "@/lib/api/types";

export function useFlashcards(deckId?: string) {
  const queryClient = useQueryClient();

  const decks = useQuery({
    queryKey: ["flashcard-decks"],
    queryFn: apiClient.flashcards.getDecks,
  });

  const cards = useQuery({
    queryKey: ["flashcard-cards", deckId],
    queryFn: () => apiClient.flashcards.getCards(deckId!),
    enabled: !!deckId,
  });

  const dueCards = useQuery({
    queryKey: ["flashcard-due"],
    queryFn: apiClient.flashcards.getDueCards,
  });

  const createDeck = useMutation({
    mutationFn: (data: { name: string; description?: string }) =>
      apiClient.flashcards.createDeck(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["flashcard-decks"] }),
  });

  const deleteDeck = useMutation({
    mutationFn: (id: string) => apiClient.flashcards.deleteDeck(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["flashcard-decks"] }),
  });

  const createCard = useMutation({
    mutationFn: (data: FlashcardCreate) => apiClient.flashcards.createCard(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["flashcard-cards"] });
      queryClient.invalidateQueries({ queryKey: ["flashcard-due"] });
    },
  });

  const reviewCard = useMutation({
    mutationFn: ({ id, quality }: { id: string; quality: number }) =>
      apiClient.flashcards.reviewCard(id, quality),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["flashcard-cards"] });
      queryClient.invalidateQueries({ queryKey: ["flashcard-due"] });
    },
  });

  const deleteCard = useMutation({
    mutationFn: (id: string) => apiClient.flashcards.deleteCard(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["flashcard-cards"] }),
  });

  return {
    decks: decks.data ?? [],
    cards: cards.data ?? [],
    dueCards: dueCards.data ?? [],
    isLoading: decks.isLoading,
    createDeck: createDeck.mutateAsync,
    deleteDeck: deleteDeck.mutateAsync,
    createCard: createCard.mutateAsync,
    reviewCard: reviewCard.mutateAsync,
    deleteCard: deleteCard.mutateAsync,
  };
}
