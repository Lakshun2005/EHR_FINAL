"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";

export function RecentUploads() {
  const recentUploads = useQuery(api.files.getRecentUploads, { limit: 5 });

  if (!recentUploads) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-4">
      {recentUploads.map((upload) => (
        <div key={upload._id} className="flex items-center space-x-4">
          <Avatar>
            <AvatarImage src={upload.uploader_name} />
            <AvatarFallback>{upload.uploader_name.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <p className="text-sm font-medium">{upload.file_name}</p>
            <p className="text-xs text-gray-500">
              Uploaded by {upload.uploader_name} for patient {upload.patient_name}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">
              {formatDistanceToNow(new Date(upload.created_at), { addSuffix: true })}
            </p>
            <Badge variant="secondary">{upload.document_type}</Badge>
          </div>
        </div>
      ))}
    </div>
  );
}