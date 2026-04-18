import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ResourceCard } from "@/components/ResourceCard";
import { useGetSubject, useListSubjectResources, getGetSubjectQueryKey, ListSubjectResourcesCategory } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Scale, BookMarked, Filter } from "lucide-react";
import { useState } from "react";

const CATEGORIES = [
  { id: "all", label: "All Resources" },
  { id: "notes", label: "Notes" },
  { id: "case_laws", label: "Case Laws" },
  { id: "previous_papers", label: "Previous Papers" },
  { id: "important_questions", label: "Questions" },
  { id: "bare_acts", label: "Bare Acts" },
  { id: "assignments", label: "Assignments" }
];

export default function SubjectDetail() {
  const params = useParams();
  const subjectId = parseInt(params.id || "0", 10);
  
  const [activeTab, setActiveTab] = useState("notes");

  const { data: subject, isLoading: isLoadingSubject } = useGetSubject(subjectId, { 
    query: { enabled: !!subjectId, queryKey: getGetSubjectQueryKey(subjectId) } 
  });

  // Fetch resources based on tab
  const categoryParam = activeTab === "all" ? undefined : activeTab as ListSubjectResourcesCategory;
  const { data: resources, isLoading: isLoadingResources } = useListSubjectResources(
    subjectId, 
    { category: categoryParam }, 
    { query: { enabled: !!subjectId } }
  );

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      {isLoadingSubject ? (
        <div className="bg-background py-16 border-b border-white/5">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="animate-pulse flex flex-col space-y-4 max-w-3xl">
              <div className="h-4 bg-white/20 rounded w-24 mb-4"></div>
              <div className="h-10 bg-white/20 rounded w-3/4"></div>
              <div className="h-4 bg-white/20 rounded w-full"></div>
              <div className="h-4 bg-white/20 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      ) : subject ? (
        <div className="bg-background py-16 border-b border-white/5 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1600&q=80')] opacity-10 bg-cover bg-center" />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-4xl">
              <div className="flex items-center gap-3 mb-6">
                <span className="text-sm font-bold text-primary tracking-wider uppercase bg-primary/10 border border-primary/20 px-3 py-1 rounded-full">
                  {subject.code}
                </span>
                <span className="text-sm font-medium text-white bg-white/10 px-3 py-1 rounded-full">
                  Semester {subject.semester}
                </span>
                <span className="text-sm font-medium text-white bg-white/10 px-3 py-1 rounded-full">
                  {subject.course}
                </span>
              </div>
              
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-6 leading-tight">
                {subject.name}
              </h1>
              
              <p className="text-lg text-gray-300 font-light leading-relaxed max-w-3xl">
                {subject.description}
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Tabs defaultValue="notes" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-gray-200 pb-4">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <h2 className="text-lg font-bold text-gray-900">Filter by Resource Type</h2>
            </div>
            
            <TabsList className="bg-gray-100 p-1 flex-wrap h-auto w-full md:w-auto">
              {CATEGORIES.map(cat => (
                <TabsTrigger 
                  key={cat.id} 
                  value={cat.id}
                  className="data-[state=active]:bg-white data-[state=active]:text-primary data-[state=active]:shadow-sm rounded-md px-4 py-2"
                >
                  {cat.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="mt-8">
            {isLoadingResources ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 h-64 animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-full mb-4"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-8"></div>
                    <div className="mt-auto h-10 bg-gray-200 rounded w-full"></div>
                  </div>
                ))}
              </div>
            ) : resources && resources.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {resources.map(resource => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
                <BookMarked className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-900 mb-2">No resources found</h3>
                <p className="text-gray-500">There are currently no {CATEGORIES.find(c => c.id === activeTab)?.label.toLowerCase()} available for this subject.</p>
              </div>
            )}
          </div>
        </Tabs>
      </main>

      <Footer />
    </div>
  );
}
