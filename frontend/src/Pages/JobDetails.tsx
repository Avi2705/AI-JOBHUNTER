import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import JobDetailsCard   from "../components/JobDetails/JobDetailsCard";
import JobDescription   from "../components/JobDetails/JobDescription";
import SimilerJobsSidebar from "../components/JobDetails/SimilerJobsSidebar";
import DisclaimerBanner from "../components/Common/DisclaimerBanner";
import { contentService } from "../services/contentService";
import type { AnyJob } from "../types";

export default function JobDetails() {
  const { id } = useParams<{ id: string }>();
  const [jobData, setJobData] = useState<AnyJob | null>(null);

  useEffect(() => {
    if (!id) return;
    contentService.getSingleJob(id)
      .then((res) => setJobData(res.data ?? null))
      .catch(console.error);
  }, [id]);

  return (
    <div className="mt-16">
      <DisclaimerBanner />
      <div className="px-4 sm:px-10 flex gap-8 lg:gap-14 flex-col md:flex-row">
        <div className="w-full md:w-2/3 flex flex-col gap-6">
          {jobData && <JobDetailsCard jobData={jobData} />}
          {jobData && <JobDescription jobData={jobData} />}
        </div>
        <div className="w-full md:w-1/3 sticky top-20 h-screen overflow-auto">
          <SimilerJobsSidebar />
        </div>
      </div>
    </div>
  );
}
