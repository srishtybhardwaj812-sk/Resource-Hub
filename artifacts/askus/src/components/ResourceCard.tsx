import { format } from "date-fns";
import { Download, FileText, CheckCircle, Star, File as FileIcon, Presentation, Calendar, Users } from "lucide-react";
import type { Resource } from "@workspace/api-client-react";

interface ResourceCardProps {
  resource: Resource;
  compact?: boolean;
}

const CATEGORY_CONFIG: Record<string, { label: string; color: string }> = {
  notes: { label: "Notes", color: "bg-blue-50 text-blue-700 border-blue-200" },
  case_laws: { label: "Case Laws", color: "bg-purple-50 text-purple-700 border-purple-200" },
  previous_papers: { label: "Prev. Year Papers", color: "bg-amber-50 text-amber-700 border-amber-200" },
  important_questions: { label: "Important Q&A", color: "bg-green-50 text-green-700 border-green-200" },
  bare_acts: { label: "Bare Acts", color: "bg-red-50 text-red-700 border-red-200" },
  assignments: { label: "Assignments", color: "bg-gray-50 text-gray-700 border-gray-200" },
};

export function ResourceCard({ resource, compact = false }: ResourceCardProps) {
  const category = CATEGORY_CONFIG[resource.category] ?? { label: resource.category, color: "bg-gray-50 text-gray-700 border-gray-200" };

  const fileIcon = resource.fileType === "DOCX" || resource.fileType === "DOC"
    ? <FileIcon className="h-5 w-5 text-blue-600" />
    : resource.fileType === "PPT" || resource.fileType === "PPTX"
    ? <Presentation className="h-5 w-5 text-orange-600" />
    : <FileText className="h-5 w-5 text-red-600" />;

  const fileBg = resource.fileType === "DOCX" || resource.fileType === "DOC"
    ? "bg-blue-50 border-blue-200"
    : resource.fileType === "PPT" || resource.fileType === "PPTX"
    ? "bg-orange-50 border-orange-200"
    : "bg-red-50 border-red-200";

  return (
    <div className="group bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-[#C9A227]/40 hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      {/* Top bar */}
      <div className="px-5 pt-4 pb-3 border-b border-gray-100">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className={`inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-full border ${category.color}`}>
            {category.label}
          </span>
          <div className="flex items-center gap-1.5">
            {resource.isUserUploaded && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Users className="h-3 w-3" />
                Community
              </span>
            )}
            {resource.isTopperNote && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-yellow-50 text-yellow-700 border border-yellow-200">
                <Star className="h-3 w-3 fill-yellow-500 text-yellow-500" />
                Topper
              </span>
            )}
            {resource.isVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle className="h-3 w-3" />
                Verified
              </span>
            )}
          </div>
        </div>
        <h3 className="font-bold text-gray-900 text-base leading-snug line-clamp-2 group-hover:text-[#0a1628] transition-colors">
          {resource.title}
        </h3>
        <p className="text-xs font-semibold text-[#C9A227] mt-1 uppercase tracking-wide">{resource.subjectName}</p>
      </div>

      {/* Body */}
      <div className="px-5 py-3 flex-1 flex flex-col gap-3">
        {!compact && (
          <p className="text-sm text-gray-600 leading-relaxed line-clamp-2">
            {resource.description}
          </p>
        )}

        {/* Tags */}
        {resource.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {resource.tags.slice(0, 3).map(tag => (
              <span key={tag} className="text-[11px] font-medium px-2 py-0.5 bg-gray-100 text-gray-500 rounded-full">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Meta row */}
        <div className="flex items-center justify-between mt-auto pt-3 border-t border-gray-100">
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border ${fileBg}`}>
            {fileIcon}
            <span className="text-xs font-bold text-gray-700">{resource.fileType}</span>
            <span className="text-xs text-gray-400">• {resource.fileSize}</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-gray-400">
            {resource.isUserUploaded && resource.uploadedBy ? (
              <span className="flex items-center gap-1 text-indigo-500 font-medium truncate max-w-[120px]">
                <Users className="h-3.5 w-3.5 flex-shrink-0" />
                {resource.uploadedBy}
              </span>
            ) : (
              <>
                <span className="flex items-center gap-1">
                  <Download className="h-3.5 w-3.5" />
                  {resource.downloadCount.toLocaleString()}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" />
                  {format(new Date(resource.uploadedAt), "MMM yyyy")}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Download button */}
      <div className="px-5 pb-4">
        <a
          href={resource.downloadUrl}
          download={`${resource.title}.pdf`}
          className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-[#0a1628] hover:bg-[#132044] text-white text-sm font-semibold rounded-lg transition-all duration-200 group-hover:bg-[#C9A227] group-hover:text-white"
          onClick={(e) => {
            // Allow the default anchor behavior to trigger download
          }}
        >
          <Download className="h-4 w-4" />
          Download PDF
        </a>
      </div>
    </div>
  );
}
