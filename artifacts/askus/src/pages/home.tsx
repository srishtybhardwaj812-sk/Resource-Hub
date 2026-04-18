import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { useGetStats, useListLatestResources, useListSubjects } from "@workspace/api-client-react";
import { ResourceCard } from "@/components/ResourceCard";
import { Scale, Users, BookOpen, DownloadCloud, ArrowRight, ShieldCheck, BookMarked, Search, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function Home() {
  const { data: stats } = useGetStats();
  const { data: latestResources } = useListLatestResources({ limit: 6 });
  const { data: subjects } = useListSubjects();

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const query = formData.get("q") as string;
    if (query) {
      window.location.href = `/search?q=${encodeURIComponent(query)}`;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative bg-background pt-24 pb-32 overflow-hidden border-b border-white/5">
          <div className="absolute inset-0 z-0">
            <div className="absolute inset-0 bg-background/90 z-10" />
            <img 
              src="https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1600&q=80" 
              alt="Classic Law Library" 
              className="w-full h-full object-cover opacity-30 mix-blend-overlay"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent z-10" />
          </div>
          
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-20">
            <div className="max-w-4xl mx-auto text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8">
                <ShieldCheck className="h-4 w-4" />
                <span>The Trusted Academic Resource for Law Students</span>
              </div>
              <h1 className="text-5xl md:text-7xl font-serif font-bold text-white tracking-tight leading-[1.1] mb-6">
                Where Law Students <br />
                <span className="text-primary italic">Find Everything.</span>
              </h1>
              <p className="text-xl md:text-2xl text-gray-300 font-light max-w-2xl mx-auto mb-10 leading-relaxed">
                A prestigious, meticulously organized library of notes, case laws, previous year papers, and bare acts for BA LLB, LLB, and LLM scholars.
              </p>
              
              <div className="max-w-2xl mx-auto mb-12">
                <form onSubmit={handleSearch} className="relative flex items-center">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-6 w-6 text-gray-400" />
                  </div>
                  <Input 
                    name="q"
                    type="search" 
                    placeholder="Search subjects, topics, or case names..." 
                    className="w-full h-16 pl-12 pr-32 text-lg bg-white border-0 text-gray-900 rounded-xl shadow-2xl focus-visible:ring-2 focus-visible:ring-primary"
                  />
                  <Button type="submit" size="lg" className="absolute right-2 top-2 bottom-2 rounded-lg font-bold text-base px-6">
                    Search
                  </Button>
                </form>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4">
                <Button asChild size="lg" variant="outline" className="bg-white/5 border-white/20 text-white hover:bg-white/10 hover:text-white h-14 px-8 text-base">
                  <Link href="/subjects">Browse by Subject</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Section */}
        {stats && (
          <section className="py-12 bg-[#08111e] border-y border-white/5">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 divide-x divide-white/10">
                <div className="text-center px-4">
                  <div className="flex justify-center mb-3 text-primary">
                    <BookMarked className="h-8 w-8" />
                  </div>
                  <p className="text-3xl font-serif font-bold text-white mb-1">{stats.totalSubjects.toLocaleString()}+</p>
                  <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Law Subjects</p>
                </div>
                <div className="text-center px-4">
                  <div className="flex justify-center mb-3 text-primary">
                    <FileText className="h-8 w-8" />
                  </div>
                  <p className="text-3xl font-serif font-bold text-white mb-1">{stats.totalResources.toLocaleString()}+</p>
                  <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Study Resources</p>
                </div>
                <div className="text-center px-4">
                  <div className="flex justify-center mb-3 text-primary">
                    <DownloadCloud className="h-8 w-8" />
                  </div>
                  <p className="text-3xl font-serif font-bold text-white mb-1">{stats.totalDownloads.toLocaleString()}+</p>
                  <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Total Downloads</p>
                </div>
                <div className="text-center px-4">
                  <div className="flex justify-center mb-3 text-primary">
                    <Users className="h-8 w-8" />
                  </div>
                  <p className="text-3xl font-serif font-bold text-white mb-1">{stats.totalStudents.toLocaleString()}+</p>
                  <p className="text-sm text-gray-400 font-medium uppercase tracking-wider">Students Helped</p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Subjects Grid */}
        <section className="py-24 bg-gray-50">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-4">Browse by Subject</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Comprehensive study materials organized by core legal disciplines.
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {subjects?.slice(0, 8).map(subject => (
                <Link key={subject.id} href={`/subjects/${subject.id}`}>
                  <div className="group h-full bg-white rounded-xl p-6 border border-gray-200 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300 cursor-pointer flex flex-col">
                    <div className="h-12 w-12 rounded-lg bg-background text-primary flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                      <Scale className="h-6 w-6" />
                    </div>
                    <h3 className="font-serif text-xl font-bold text-gray-900 mb-2 group-hover:text-primary transition-colors">{subject.name}</h3>
                    <p className="text-sm text-gray-500 mb-4 line-clamp-2 flex-grow">{subject.description}</p>
                    <div className="flex items-center justify-between text-sm font-medium mt-auto pt-4 border-t border-gray-100">
                      <span className="text-primary">{subject.resourceCount} Resources</span>
                      <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            
            <div className="text-center mt-12">
              <Button asChild variant="outline" size="lg" className="border-gray-300 text-gray-700 hover:bg-gray-100">
                <Link href="/subjects">View All Subjects <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Latest Resources */}
        <section className="py-24 bg-white border-y border-gray-200">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
              <div>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 mb-4">Latest Additions</h2>
                <p className="text-lg text-gray-600 max-w-2xl">
                  Fresh study materials recently verified and added to the library.
                </p>
              </div>
              <Button asChild variant="ghost" className="text-primary hover:text-primary hover:bg-primary/10">
                <Link href="/resources">Browse All Resources <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {latestResources?.map(resource => (
                <ResourceCard key={resource.id} resource={resource} />
              ))}
            </div>
          </div>
        </section>
        
        {/* How it works */}
        <section className="py-24 bg-background">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">Academic Excellence, Simplified</h2>
              <p className="text-lg text-gray-400 max-w-2xl mx-auto">
                Built specifically for the rigors of Indian legal education.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 text-center max-w-5xl mx-auto">
              <div className="space-y-4">
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6 ring-1 ring-primary/20">
                  <Search className="h-8 w-8" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white">Find</h3>
                <p className="text-gray-400">Search across thousands of verified documents by subject, topic, or case name instantly.</p>
              </div>
              <div className="space-y-4 relative">
                <div className="hidden md:block absolute top-8 left-1/2 w-full border-t-2 border-dashed border-white/10" />
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center text-primary mb-6 ring-1 ring-primary/20 relative z-10">
                  <BookOpen className="h-8 w-8" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white">Study</h3>
                <p className="text-gray-400">Access high-quality notes, landmark judgments, and previous year papers curated by experts.</p>
              </div>
              <div className="space-y-4 relative">
                <div className="hidden md:block absolute top-8 left-1/2 w-full border-t-2 border-dashed border-white/10" />
                <div className="mx-auto w-16 h-16 rounded-full bg-primary flex items-center justify-center text-background mb-6 ring-1 ring-primary relative z-10">
                  <DownloadCloud className="h-8 w-8" />
                </div>
                <h3 className="font-serif text-xl font-bold text-white">Succeed</h3>
                <p className="text-gray-400">Download resources directly without barriers and prepare thoroughly for your examinations.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
