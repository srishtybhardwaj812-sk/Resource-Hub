import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useListSubjects } from "@workspace/api-client-react";
import { Scale, ArrowRight, Search, BookMarked } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";

export default function Subjects() {
  const { data: subjects, isLoading } = useListSubjects();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSubjects = useMemo(() => {
    if (!subjects) return [];
    if (!searchQuery) return subjects;
    const lowerQuery = searchQuery.toLowerCase();
    return subjects.filter(
      s => s.name.toLowerCase().includes(lowerQuery) || 
           s.code.toLowerCase().includes(lowerQuery) ||
           s.description.toLowerCase().includes(lowerQuery)
    );
  }, [subjects, searchQuery]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />
      
      <div className="bg-background py-16 border-b border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1600&q=80')] opacity-10 bg-cover bg-center" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Subject Directory</h1>
            <p className="text-xl text-gray-300 mb-8 font-light">
              Browse our comprehensive collection of legal study materials organized by subject.
            </p>
            
            <div className="relative max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input 
                type="search" 
                placeholder="Search subjects..." 
                className="w-full h-14 pl-12 bg-white/10 border-white/20 text-white placeholder:text-gray-400 rounded-xl focus-visible:ring-primary focus-visible:border-primary text-lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 h-48 animate-pulse">
                <div className="h-12 w-12 bg-gray-200 rounded-lg mb-4"></div>
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-5/6"></div>
              </div>
            ))}
          </div>
        ) : filteredSubjects.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
            <BookMarked className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-900 mb-2">No subjects found</h3>
            <p className="text-gray-500">Try adjusting your search criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredSubjects.map(subject => (
              <Link key={subject.id} href={`/subjects/${subject.id}`}>
                <div className="group h-full bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 cursor-pointer flex flex-col relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                    <Scale className="h-24 w-24 -mr-4 -mt-4 text-primary" />
                  </div>
                  
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-12 w-12 shrink-0 rounded-lg bg-background text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors duration-300">
                      <Scale className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="text-xs font-bold text-gray-400 tracking-wider uppercase">{subject.code}</span>
                      <div className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-0.5 rounded inline-block ml-2">
                        Sem {subject.semester}
                      </div>
                    </div>
                  </div>
                  
                  <h3 className="font-serif text-xl font-bold text-gray-900 mb-2 group-hover:text-primary transition-colors leading-tight">
                    {subject.name}
                  </h3>
                  
                  <p className="text-sm text-gray-500 mb-6 line-clamp-3 flex-grow">
                    {subject.description}
                  </p>
                  
                  <div className="flex items-center justify-between text-sm font-medium mt-auto pt-4 border-t border-gray-100">
                    <div className="flex items-center text-primary bg-primary/5 px-3 py-1 rounded-md">
                      <BookMarked className="h-4 w-4 mr-1.5" />
                      {subject.resourceCount} Resources
                    </div>
                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
