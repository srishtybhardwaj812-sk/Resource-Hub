import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ResourceCard } from "@/components/ResourceCard";
import { useListResources, useListSubjects } from "@workspace/api-client-react";
import { Search, Filter, BookMarked } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useMemo } from "react";
import { useLocation } from "wouter";

const CATEGORIES = [
  { id: "notes", label: "Notes" },
  { id: "case_laws", label: "Case Laws" },
  { id: "previous_papers", label: "Previous Year Papers" },
  { id: "important_questions", label: "Important Questions" },
  { id: "bare_acts", label: "Bare Acts" },
  { id: "assignments", label: "Assignments" }
];

export default function Resources() {
  const [searchParams] = useLocation();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [subjectId, setSubjectId] = useState<string>("all");

  const { data: subjects } = useListSubjects();
  
  const queryParams = {
    ...(category !== "all" ? { category } : {}),
    ...(subjectId !== "all" ? { subjectId: parseInt(subjectId, 10) } : {})
  };

  const { data: resources, isLoading } = useListResources(queryParams);

  const filteredResources = useMemo(() => {
    if (!resources) return [];
    if (!searchQuery) return resources;
    const lowerQuery = searchQuery.toLowerCase();
    return resources.filter(
      r => r.title.toLowerCase().includes(lowerQuery) || 
           r.description.toLowerCase().includes(lowerQuery) ||
           r.tags.some(t => t.toLowerCase().includes(lowerQuery))
    );
  }, [resources, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <div className="bg-background py-16 border-b border-white/5">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Resource Library</h1>
            <p className="text-xl text-gray-300 mb-8 font-light">
              Access thousands of verified legal study materials across all subjects.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-6 relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-5 w-5 text-gray-400" />
                </div>
                <Input 
                  type="search" 
                  placeholder="Search titles, descriptions, tags..." 
                  className="w-full h-12 pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400 rounded-lg focus-visible:ring-primary"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="md:col-span-3">
                <Select value={subjectId} onValueChange={setSubjectId}>
                  <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white w-full rounded-lg focus:ring-primary">
                    <SelectValue placeholder="All Subjects" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Subjects</SelectItem>
                    {subjects?.map(s => (
                      <SelectItem key={s.id} value={s.id.toString()}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-3">
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="h-12 bg-white/10 border-white/20 text-white w-full rounded-lg focus:ring-primary">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {CATEGORIES.map(c => (
                      <SelectItem key={c.id} value={c.id}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-serif font-bold text-gray-900">
            {filteredResources.length} {filteredResources.length === 1 ? 'Resource' : 'Resources'} Found
          </h2>
        </div>

        {isLoading ? (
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
        ) : filteredResources.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <BookMarked className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No resources found</h3>
            <p className="text-gray-500">Try adjusting your search criteria or filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredResources.map(resource => (
              <ResourceCard key={resource.id} resource={resource} />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
