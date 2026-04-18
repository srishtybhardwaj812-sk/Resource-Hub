import { format } from "date-fns";
import { Download, FileText, CheckCircle, Star, File as FileIcon, Presentation, FileType } from "lucide-react";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Resource } from "@workspace/api-client-react";

interface ResourceCardProps {
  resource: Resource;
}

const CATEGORY_LABELS: Record<string, string> = {
  notes: "Notes",
  case_laws: "Case Laws",
  previous_papers: "Previous Year Papers",
  important_questions: "Important Questions",
  bare_acts: "Bare Acts",
  assignments: "Assignments",
};

export function ResourceCard({ resource }: ResourceCardProps) {
  const getFileIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'PDF':
        return <FileText className="h-4 w-4 text-red-500" />;
      case 'DOCX':
      case 'DOC':
        return <FileIcon className="h-4 w-4 text-blue-500" />;
      case 'PPT':
      case 'PPTX':
        return <Presentation className="h-4 w-4 text-orange-500" />;
      default:
        return <FileType className="h-4 w-4 text-gray-500" />;
    }
  };

  const getFileBadgeColor = (type: string) => {
    switch (type.toUpperCase()) {
      case 'PDF':
        return 'bg-red-500/10 text-red-600 border-red-500/20';
      case 'DOCX':
      case 'DOC':
        return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
      case 'PPT':
      case 'PPTX':
        return 'bg-orange-500/10 text-orange-600 border-orange-500/20';
      default:
        return 'bg-gray-500/10 text-gray-600 border-gray-500/20';
    }
  };

  return (
    <Card className="flex flex-col h-full bg-white transition-all duration-300 hover:shadow-lg hover:-translate-y-1 border-gray-200">
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start mb-2 gap-2">
          <Badge variant="outline" className="font-medium bg-gray-50 text-gray-700 border-gray-200 rounded-sm px-2.5 py-0.5">
            {CATEGORY_LABELS[resource.category] || resource.category}
          </Badge>
          <div className="flex gap-1.5 shrink-0">
            {resource.isVerified && (
              <Badge variant="secondary" className="bg-primary/10 text-primary border-primary/20 flex items-center gap-1 rounded-sm px-2">
                <CheckCircle className="h-3 w-3" />
                <span>Verified</span>
              </Badge>
            )}
            {resource.isTopperNote && (
              <Badge variant="secondary" className="bg-blue-500/10 text-blue-700 border-blue-500/20 flex items-center gap-1 rounded-sm px-2">
                <Star className="h-3 w-3" />
                <span>Topper</span>
              </Badge>
            )}
          </div>
        </div>
        <h3 className="font-serif text-lg font-bold leading-tight text-gray-900 line-clamp-2" title={resource.title}>
          {resource.title}
        </h3>
        <p className="text-sm font-medium text-primary mt-1">{resource.subjectName}</p>
      </CardHeader>
      
      <CardContent className="flex-grow pb-4">
        <p className="text-sm text-gray-600 line-clamp-2 mb-4" title={resource.description}>
          {resource.description}
        </p>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {resource.tags.slice(0, 3).map(tag => (
            <span key={tag} className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-600">
              #{tag}
            </span>
          ))}
        </div>
        
        <div className="flex items-center justify-between text-xs text-gray-500 mt-auto pt-4 border-t border-gray-100">
          <div className="flex items-center gap-1.5">
            <span className={`px-2 py-1 rounded border flex items-center gap-1 ${getFileBadgeColor(resource.fileType)}`}>
              {getFileIcon(resource.fileType)}
              <span className="font-semibold">{resource.fileType}</span>
            </span>
            <span>• {resource.fileSize}</span>
          </div>
          <div className="flex items-center gap-1">
            <Download className="h-3.5 w-3.5" />
            <span>{resource.downloadCount.toLocaleString()}</span>
          </div>
        </div>
      </CardContent>
      
      <CardFooter className="pt-0">
        <Button asChild className="w-full font-semibold shadow-sm" variant="default">
          <a href={resource.downloadUrl} download target="_blank" rel="noopener noreferrer">
            <Download className="mr-2 h-4 w-4" /> Download Resource
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}
