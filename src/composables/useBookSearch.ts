import { ref } from 'vue';
import {
  searchBooksOnline,
  type ExternalBookResult,
} from '../services/book-search.service';

export function useBookSearch() {
  const searchQuery = ref('');
  const searching = ref(false);
  const hasSearched = ref(false);
  const lastSearchedTerm = ref('');
  const searchResults = ref<ExternalBookResult[]>([]);

  async function executeSearch(): Promise<void> {
    const term = searchQuery.value.trim();
    if (!term) return;

    searching.value = true;
    hasSearched.value = true;
    lastSearchedTerm.value = term;
    searchResults.value = [];

    try {
      searchResults.value = await searchBooksOnline(term);
    } catch (error) {
      console.error('Erro ao buscar livros:', error);
      searchResults.value = [];
    } finally {
      searching.value = false;
    }
  }

  function clearSearch(): void {
    searchQuery.value = '';
    searching.value = false;
    hasSearched.value = false;
    lastSearchedTerm.value = '';
    searchResults.value = [];
  }

  return {
    searchQuery,
    searching,
    hasSearched,
    lastSearchedTerm,
    searchResults,
    executeSearch,
    clearSearch,
  };
}
