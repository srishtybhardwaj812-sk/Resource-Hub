import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ResourceCard } from "@/components/ResourceCard";
import { useSearchResources } from "@workspace/api-client-react";
import { Search as SearchIcon, BookMarked } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { useLocation } from "wouter";

export default function Search() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const initialQuery = searchParams.get("q") || "";
  
  const [query, setQuery] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);

  const { data: results, isLoading } = useSearchResources(
    activeQuery ? { q: activeQuery } : undefined,
    { query: { enabled: !!activeQuery } }
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setActiveQuery(query.trim());
      // Update URL without reload
      window.history.pushState({}, '', `/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  // Sync state if URL changes
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q && q !== activeQuery) {
      setQuery(q);
      setActiveQuery(q);
    }
  }, [location]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <div className="bg-background py-12 border-b border-white/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-white mb-6">Search Resources</h1>
            
            <form onSubmit={handleSearch} className="relative flex items-center shadow-xl">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <SearchIcon className="h-6 w-6 text-gray-400" />
              </div>
              <Input 
                type="search" 
                placeholder="Search by title, subject, tags..." 
                className="w-full h-16 pl-12 pr-32 text-lg bg-white border-0 text-gray-900 rounded-xl focus-visible:ring-2 focus-visible:ring-primary"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <Button type="submit" size="lg" className="absolute right-2 top-2 bottom-2 rounded-lg font-bold text-base px-6">
                Search
              </Button>
            </form>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {activeQuery && (
          <div className="mb-8">
            <h2 className="text-xl text-gray-700">
              Showing results for <span className="font-bold text-gray-900">"{activeQuery}"</span>
            </h2>
          </div>
        )}

        {!activeQuery ? (
          <div className="text-center py-32">
            <SearchIcon className="h-16 w-16 text-gray-300 mx-auto mb-6" />
            <h3 className="text-2xl font-serif font-bold text-gray-900 mb-2">Ready to search</h3>
            <p className="text-gray-500 max-w-md mx-auto">Enter a keyword above to find notes, case laws, and study materials.</p>
          </div>
        ) : isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 h-64 animate-pulse">
                <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded w-full mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-8"></div>
                <div className="mt-auto h-10 bg-gray-200 rounded w-full"></div>
              </div>
            ))}
          </div>
        ) : results && results.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {results.map(resource => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <BookMarked className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No results found</h3>
            <p className="text-gray-500">We couldn't find anything matching "{activeQuery}". Try using different keywords.</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
