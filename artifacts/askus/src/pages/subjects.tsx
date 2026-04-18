import { Link } from "wouter";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useListSubjects } from "@workspace/api-client-react";
import {
  Scale, ArrowRight, Search, BookOpen, Gavel, Shield, Users, Building,
  AlertTriangle, Briefcase, HardHat, Monitor, Lightbulb, Brain, Calculator,
  Leaf, FileText, BookMarked
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState, useMemo } from "react";

const ICON_MAP: Record<string, React.ReactNode> = {
  Scale: <Scale className="h-6 w-6" />,
  FileText: <FileText className="h-6 w-6" />,
  Shield: <Shield className="h-6 w-6" />,
  Users: <Users className="h-6 w-6" />,
  Gavel: <Gavel className="h-6 w-6" />,
  BookOpen: <BookOpen className="h-6 w-6" />,
  Search: <Search className="h-6 w-6" />,
  Building: <Building className="h-6 w-6" />,
  AlertTriangle: <AlertTriangle className="h-6 w-6" />,
  Briefcase: <Briefcase className="h-6 w-6" />,
  HardHat: <HardHat className="h-6 w-6" />,
  Monitor: <Monitor className="h-6 w-6" />,
  Lightbulb: <Lightbulb className="h-6 w-6" />,
  Brain: <Brain className="h-6 w-6" />,
  Calculator: <Calculator className="h-6 w-6" />,
  Leaf: <Leaf className="h-6 w-6" />,
};

const COURSE_COLORS: Record<string, string> = {
  "BA LLB": "bg-blue-50 text-blue-700 border-blue-200",
  "LLB": "bg-purple-50 text-purple-700 border-purple-200",
  "LLM": "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function Subjects() {
  const { data: subjects, isLoading } = useListSubjects();
  const [searchQuery, setSearchQuery] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");

  const courses = useMemo(() => {
    if (!subjects) return ["All"];
    const unique = [...new Set(subjects.map(s => s.course))];
    return ["All", ...unique];
  }, [subjects]);

  const filteredSubjects = useMemo(() => {
    if (!subjects) return [];
    return subjects.filter(s => {
      const matchesSearch = !searchQuery ||
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCourse = courseFilter === "All" || s.course === courseFilter;
      return matchesSearch && matchesCourse;
    });
  }, [subjects, searchQuery, courseFilter]);

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: "#f8f7f4" }}>
      <Navbar />

      {/* Hero */}
      <div className="bg-[#0a1628] py-14 border-b border-white/5 relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-10"
          style={{ backgroundImage: "url('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1600&q=80')" }}
        />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-[#C9A227] text-sm font-semibold mb-4 uppercase tracking-wider">
              <Scale className="h-4 w-4" />
              AskUs Subject Library
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4 leading-tight">
              Browse All Subjects
            </h1>
            <p className="text-lg text-gray-300 mb-8 font-light">
              {subjects ? `${subjects.length} law subjects with ${subjects.reduce((a, s) => a + s.resourceCount, 0)} resources` : "All your law subjects in one place."}
            </p>
            <div className="relative max-w-xl">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="search"
                placeholder="Search by subject name or code..."
                className="w-full h-12 pl-12 bg-white/10 border-white/20 text-white placeholder:text-gray-400 rounded-xl focus-visible:ring-[#C9A227] focus-visible:border-[#C9A227] text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Course filter tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {courses.map(course => (
            <button
              key={course}
              onClick={() => setCourseFilter(course)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-all duration-200 ${
                courseFilter === course
                  ? "bg-[#0a1628] text-white border-[#0a1628] shadow-md"
                  : "bg-white text-gray-600 border-gray-200 hover:border-[#0a1628]/30 hover:text-[#0a1628]"
              }`}
            >
              {course}
              {course !== "All" && subjects && (
                <span className={`ml-2 text-xs px-1.5 py-0.5 rounded-full ${courseFilter === course ? "bg-white/20 text-white" : "bg-gray-100 text-gray-500"}`}>
                  {subjects.filter(s => s.course === course).length}
                </span>
              )}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl p-6 border border-gray-200 h-52 animate-pulse">
                <div className="h-12 w-12 bg-gray-200 rounded-lg mb-4" />
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-3" />
                <div className="h-4 bg-gray-200 rounded w-full mb-2" />
                <div className="h-4 bg-gray-200 rounded w-5/6" />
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredSubjects.map(subject => (
              <Link key={subject.id} href={`/subjects/${subject.id}`}>
                <div className="group h-full bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-xl hover:border-[#C9A227]/50 transition-all duration-300 cursor-pointer flex flex-col overflow-hidden">
                  {/* Card top stripe */}
                  <div className="h-1.5 bg-gradient-to-r from-[#0a1628] to-[#C9A227] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className="h-11 w-11 shrink-0 rounded-lg bg-[#0a1628]/5 text-[#0a1628] flex items-center justify-center group-hover:bg-[#0a1628] group-hover:text-[#C9A227] transition-all duration-300">
                        {ICON_MAP[subject.iconName] ?? <BookOpen className="h-6 w-6" />}
                      </div>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${COURSE_COLORS[subject.course] ?? "bg-gray-50 text-gray-600 border-gray-200"}`}>
                        {subject.course}
                      </span>
                    </div>

                    <div className="mb-1">
                      <span className="text-[10px] font-bold text-gray-400 tracking-widest uppercase mr-2">{subject.code}</span>
                      <span className="text-[10px] text-gray-400">Sem {subject.semester}</span>
                    </div>

                    <h3 className="font-serif text-base font-bold text-gray-900 mb-2 group-hover:text-[#0a1628] leading-snug">
                      {subject.name}
                    </h3>

                    <p className="text-xs text-gray-500 mb-4 line-clamp-2 flex-grow leading-relaxed">
                      {subject.description}
                    </p>

                    <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-[#C9A227]">
                        <BookMarked className="h-4 w-4" />
                        <span>{subject.resourceCount} resources</span>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-300 group-hover:text-[#C9A227] group-hover:translate-x-1 transition-all duration-200" />
                    </div>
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
