import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useListSubjects } from "@workspace/api-client-react";
import { useState, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { Upload, FileText, CheckCircle2, AlertCircle, ArrowRight, X, BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const CATEGORIES = [
  { value: "notes", label: "Notes" },
  { value: "case_laws", label: "Case Laws" },
  { value: "previous_papers", label: "Previous Year Papers" },
  { value: "important_questions", label: "Important Questions" },
  { value: "bare_acts", label: "Bare Acts" },
  { value: "assignments", label: "Assignments" },
];

type UploadStep = "form" | "uploading" | "success" | "error";

interface FormState {
  title: string;
  description: string;
  category: string;
  subjectId: string;
  tags: string;
  uploadedBy: string;
}

export default function UploadPage() {
  const [, setLocation] = useLocation();
  const { data: subjects } = useListSubjects();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<UploadStep>("form");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");
  const [successResourceId, setSuccessResourceId] = useState<number | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [form, setForm] = useState<FormState>({
    title: "",
    description: "",
    category: "",
    subjectId: "",
    tags: "",
    uploadedBy: "",
  });

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type === "application/pdf") {
      setSelectedFile(file);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const formatBytes = (bytes: number) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedFile) return;
    if (!form.title.trim() || !form.description.trim() || !form.category || !form.subjectId) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    setStep("uploading");
    setUploadProgress(10);
    setErrorMessage("");

    try {
      const urlRes = await fetch("/api/storage/uploads/request-url", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: selectedFile.name,
          size: selectedFile.size,
          contentType: "application/pdf",
        }),
      });

      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      setUploadProgress(30);

      const xhr = new XMLHttpRequest();
      await new Promise<void>((resolve, reject) => {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            const pct = 30 + Math.round((e.loaded / e.total) * 55);
            setUploadProgress(pct);
          }
        };
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(`Upload failed: ${xhr.status}`)));
        xhr.onerror = () => reject(new Error("Network error during upload"));
        xhr.open("PUT", uploadURL);
        xhr.setRequestHeader("Content-Type", "application/pdf");
        xhr.send(selectedFile);
      });

      setUploadProgress(90);

      const tags = form.tags
        .split(",")
        .map((t) => t.trim().toLowerCase().replace(/\s+/g, "-"))
        .filter(Boolean)
        .map((t) => (t.startsWith("#") ? t : `#${t}`));

      const createRes = await fetch("/api/uploads/resources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          subjectId: parseInt(form.subjectId),
          tags,
          uploadedBy: form.uploadedBy.trim() || "Anonymous Student",
          objectPath,
          fileSize: formatBytes(selectedFile.size),
        }),
      });

      if (!createRes.ok) throw new Error("Failed to create resource record");
      const resource = await createRes.json();

      setUploadProgress(100);
      setSuccessResourceId(resource.id);
      setStep("success");
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : "Upload failed. Please try again.");
      setStep("error");
    }
  };

  const resetForm = () => {
    setStep("form");
    setSelectedFile(null);
    setForm({ title: "", description: "", category: "", subjectId: "", tags: "", uploadedBy: "" });
    setUploadProgress(0);
    setErrorMessage("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="bg-background py-14 border-b border-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=1600&q=80')] opacity-10 bg-cover bg-center" />
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-bold text-primary tracking-wider uppercase bg-primary/10 border border-primary/20 px-3 py-1 rounded-full">
              Community
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-white mb-4">Share Your Notes</h1>
          <p className="text-lg text-gray-300 max-w-2xl">
            Help your fellow law students by uploading your notes, case summaries, previous papers, and study materials. Every contribution strengthens the community.
          </p>
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 py-12 max-w-3xl">

        {step === "success" && (
          <div className="bg-white rounded-2xl border border-green-200 shadow-sm p-10 text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-green-100 p-4 rounded-full">
                <CheckCircle2 className="h-14 w-14 text-green-600" />
              </div>
            </div>
            <h2 className="text-3xl font-serif font-bold text-gray-900 mb-3">Upload Successful!</h2>
            <p className="text-gray-500 mb-8 text-lg">
              Your resource has been published and is now available for other students to download.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              {successResourceId && (
                <Button
                  className="bg-primary text-white hover:bg-primary/90 gap-2"
                  onClick={() => setLocation(`/subjects/${form.subjectId}`)}
                >
                  <BookOpen className="h-4 w-4" />
                  View in Subject
                </Button>
              )}
              <Button variant="outline" onClick={resetForm} className="gap-2">
                <Upload className="h-4 w-4" />
                Upload Another
              </Button>
            </div>
          </div>
        )}

        {step === "error" && (
          <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-10 text-center mb-8">
            <div className="flex justify-center mb-6">
              <div className="bg-red-100 p-4 rounded-full">
                <AlertCircle className="h-14 w-14 text-red-600" />
              </div>
            </div>
            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-3">Upload Failed</h2>
            <p className="text-gray-500 mb-8">{errorMessage}</p>
            <Button onClick={resetForm} className="bg-primary text-white hover:bg-primary/90">
              Try Again
            </Button>
          </div>
        )}

        {step === "uploading" && (
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-10 text-center">
            <div className="flex justify-center mb-6">
              <div className="bg-primary/10 p-4 rounded-full animate-pulse">
                <Upload className="h-14 w-14 text-primary" />
              </div>
            </div>
            <h2 className="text-2xl font-serif font-bold text-gray-900 mb-3">Uploading...</h2>
            <p className="text-gray-500 mb-8">Please wait while we upload your file. Do not close this page.</p>
            <div className="w-full bg-gray-100 rounded-full h-3 mb-2">
              <div
                className="bg-primary h-3 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-sm text-gray-400 mt-2">{uploadProgress}% complete</p>
          </div>
        )}

        {(step === "form" || step === "error") && step !== "error" && (
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Resource Details
              </h2>

              <div className="space-y-5">
                <div>
                  <Label htmlFor="title" className="text-sm font-semibold text-gray-700 mb-1.5 block">
                    Title <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="title"
                    placeholder="e.g., Constitutional Law Complete Notes – Unit 1 to 5"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    className="border-gray-300 focus-visible:ring-primary"
                    required
                    maxLength={200}
                  />
                </div>

                <div>
                  <Label htmlFor="description" className="text-sm font-semibold text-gray-700 mb-1.5 block">
                    Description <span className="text-red-500">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Briefly describe what this resource covers..."
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                    className="border-gray-300 focus-visible:ring-primary resize-none"
                    rows={3}
                    required
                    maxLength={500}
                  />
                  <p className="text-xs text-gray-400 mt-1">{form.description.length}/500</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                      Subject <span className="text-red-500">*</span>
                    </Label>
                    <Select value={form.subjectId} onValueChange={(v) => setForm((f) => ({ ...f, subjectId: v }))}>
                      <SelectTrigger className="border-gray-300 focus:ring-primary">
                        <SelectValue placeholder="Select subject..." />
                      </SelectTrigger>
                      <SelectContent>
                        {subjects?.map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>
                            {s.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-semibold text-gray-700 mb-1.5 block">
                      Category <span className="text-red-500">*</span>
                    </Label>
                    <Select value={form.category} onValueChange={(v) => setForm((f) => ({ ...f, category: v }))}>
                      <SelectTrigger className="border-gray-300 focus:ring-primary">
                        <SelectValue placeholder="Select category..." />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => (
                          <SelectItem key={c.value} value={c.value}>
                            {c.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="tags" className="text-sm font-semibold text-gray-700 mb-1.5 block">
                    Tags <span className="text-gray-400 font-normal">(comma-separated)</span>
                  </Label>
                  <Input
                    id="tags"
                    placeholder="e.g., fundamental rights, article 21, supreme court"
                    value={form.tags}
                    onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value }))}
                    className="border-gray-300 focus-visible:ring-primary"
                  />
                </div>

                <div>
                  <Label htmlFor="uploadedBy" className="text-sm font-semibold text-gray-700 mb-1.5 block">
                    Your Name <span className="text-gray-400 font-normal">(optional)</span>
                  </Label>
                  <Input
                    id="uploadedBy"
                    placeholder="e.g., Priya Sharma (leaves as 'Anonymous Student' if blank)"
                    value={form.uploadedBy}
                    onChange={(e) => setForm((f) => ({ ...f, uploadedBy: e.target.value }))}
                    className="border-gray-300 focus-visible:ring-primary"
                    maxLength={100}
                  />
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Upload className="h-5 w-5 text-primary" />
                Upload PDF File
              </h2>

              <div
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                  isDragging
                    ? "border-primary bg-primary/5"
                    : selectedFile
                    ? "border-green-400 bg-green-50"
                    : "border-gray-300 hover:border-primary hover:bg-primary/5"
                }`}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={handleFileChange}
                />

                {selectedFile ? (
                  <div className="flex flex-col items-center gap-3">
                    <div className="bg-green-100 p-3 rounded-full">
                      <CheckCircle2 className="h-10 w-10 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900 text-lg">{selectedFile.name}</p>
                      <p className="text-sm text-gray-500 mt-1">{formatBytes(selectedFile.size)}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={(e) => { e.stopPropagation(); setSelectedFile(null); }}
                      className="text-gray-400 hover:text-red-500 gap-1 mt-1"
                    >
                      <X className="h-4 w-4" /> Remove file
                    </Button>
                  </div>
                ) : (
                  <div className="flex flex-col items-center gap-3">
                    <div className="bg-gray-100 p-4 rounded-full">
                      <Upload className="h-10 w-10 text-gray-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-700 text-lg">
                        {isDragging ? "Drop your PDF here" : "Drag & drop your PDF here"}
                      </p>
                      <p className="text-sm text-gray-400 mt-1">or click to browse</p>
                    </div>
                    <p className="text-xs text-gray-400 mt-2">PDF files only · Max 50 MB</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
              <p className="text-sm text-amber-800">
                <strong>Community Guidelines:</strong> Only upload study materials you have created or have permission to share. Do not upload copyrighted textbooks or commercial publications. By uploading, you agree to share this resource freely with the AskUs community.
              </p>
            </div>

            <Button
              type="submit"
              disabled={!selectedFile || !form.title || !form.description || !form.category || !form.subjectId}
              className="w-full bg-primary text-white hover:bg-primary/90 h-14 text-base font-semibold gap-2"
            >
              <Upload className="h-5 w-5" />
              Publish Resource
              <ArrowRight className="h-5 w-5" />
            </Button>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
