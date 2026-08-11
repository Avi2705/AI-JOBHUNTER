import React, { useEffect, useState } from "react";
import SelectInput   from "../components/Common/FormComponents/SelectInput";
import DynamicInputForm from "../components/Common/FormComponents/DynamicInputForm";
import InputField    from "../components/Common/FormComponents/InputField";
import Checkbox      from "../components/Common/FormComponents/Checkbox";
import SubmissionButton from "../components/Common/Buttons/SubmissionButton";
import RadioButton   from "../components/Common/FormComponents/RadioButton";
import SkillsSearch  from "../components/Common/SkillsSearch";
import TextEditor    from "../components/Common/FormComponents/TextEditor";
import Dialogbox     from "../components/Dialogbox";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { companyService } from "../services/companyService";
import type { RootState } from "../store/store";

interface DialogState { isOpen: boolean; title: string; message: string; buttonText: string; onClose?: () => void; }

interface FormData {
  title: string; description: string; responsibilities: string[];
  requirements: string[]; skills: string[]; education: string;
  experience: string; salaryRange: { from: number; to: number };
  type: string; location: string; benefits: string[];
  applicationDeadline: string; workMode: string;
  additionalRequirements: string; urgent: boolean;
  numberOfOpenings: number; primaryRole: string;
}

export default function JobPosting() {
  const navigate   = useNavigate();
  const { userData } = useSelector((s: RootState) => s.auth);

  // Extra client-side guard — AllRoutes already enforces employer role
  // but this handles direct URL access edge cases
  if (userData && userData.role !== "employer") {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-center px-4">
        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center">
          <i className="fa-solid fa-ban text-red-500 text-2xl" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800">Access Restricted</h2>
        <p className="text-gray-500 text-sm max-w-xs">
          Only employers can post jobs. You are logged in as a job seeker.
        </p>
        <button onClick={() => navigate("/jobs")}
          className="btn bg-blue-600 text-white border-0 hover:bg-blue-700 btn-sm mt-2">
          Browse Jobs
        </button>
      </div>
    );
  }

  // Check if employer has completed onboarding
  if (userData && userData.role === "employer" && !(userData.userProfile as any)?.doneOnboarding) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4 text-center px-4">
        <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center">
          <i className="fa-solid fa-triangle-exclamation text-amber-500 text-2xl" />
        </div>
        <h2 className="text-xl font-semibold text-gray-800">Complete Your Profile First</h2>
        <p className="text-gray-500 text-sm max-w-xs">
          You need to complete your company profile before posting a job.
        </p>
        <button onClick={() => navigate("/company-onboarding")}
          className="btn bg-blue-600 text-white border-0 hover:bg-blue-700 btn-sm mt-2">
          Complete Profile
        </button>
      </div>
    );
  }
  const [selectedSkills, setSelectedSkills] = useState<Map<string, boolean>>(new Map());
  const [generatingDescription, setGeneratingDescription] = useState<boolean | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [dialog, setDialog] = useState<DialogState>({ isOpen: false, title: "", message: "", buttonText: "" });

  const [formData, setFormData] = useState<FormData>({
    title: "", description: "", responsibilities: [], requirements: [],
    skills: [], education: "", experience: "0",
    salaryRange: { from: 0, to: 0 }, type: "Full-time", location: "",
    benefits: [], applicationDeadline: "", workMode: "",
    additionalRequirements: "", urgent: false, numberOfOpenings: 0,
    primaryRole: "software_engineer",
  });

  useEffect(() => {
    setFormData((p) => ({ ...p, skills: Array.from(selectedSkills.keys()) }));
  }, [selectedSkills]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((p) => ({ ...p, [e.target.name]: e.target.checked }));
  };

  const handleSalaryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = parseFloat(e.target.value);
    setFormData((p) => ({ ...p, salaryRange: { ...p.salaryRange, [e.target.id]: isNaN(v) ? 0 : v } }));
  };

  const handleArrayInput = (name: string, index: number, event: string[] | React.ChangeEvent<HTMLInputElement>) => {
    if (Array.isArray(event)) { setFormData((p) => ({ ...p, [name]: event })); return; }
    setFormData((p) => {
      const arr = [...(p[name as keyof FormData] as string[])];
      arr[index] = event.target.value;
      return { ...p, [name]: arr };
    });
  };

  const handleGenerate = async () => {
    const { description: _d, urgent: _u, ...payload } = formData as any;
    payload.employer = (userData?.userProfile as any)?.companyName;
    const required = ["title","type","primaryRole","experience","location","workMode"];
    const missing  = required.filter((f) => !payload[f]);
    if (missing.length) {
      setDialog({ isOpen: true, title: "Incomplete Form", message: `Please fill: ${missing.join(", ")}`, buttonText: "OK" });
      return;
    }
    setGeneratingDescription(true);
    try {
      const res = await companyService.generateJobDescription(payload);
      setFormData((p) => ({ ...p, description: res.data as string }));
    } catch (error: any) {
      const msg = error?.message || "Something went wrong";
      setDialog({ isOpen: true, title: msg.includes("Quota") ? "Quota Exceeded" : "Error", message: msg, buttonText: "OK" });
    }
    setGeneratingDescription(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await companyService.postNewJob({ ...formData, employer: userData?._id });
      setDialog({ isOpen: true, title: "Job Posted!", message: "Your job has been posted successfully.", buttonText: "Got it!", onClose: () => navigate("/dashboard/home") });
    } catch (error: any) {
      setDialog({ isOpen: true, title: "Error", message: error?.message || "Something went wrong", buttonText: "Okay" });
    }
    setSubmitting(false);
  };

  const jobTypeOptions = [
    { value: "default", label: "Select Job Type" },
    { value: "Full-time", label: "Full-time" },
    { value: "Part-time", label: "Part-time" },
    { value: "Internship", label: "Internship" },
    { value: "Freelance", label: "Freelance" },
  ];
  const roleOptions = [
    { label: "Technical", options: [{ value: "software_engineer", label: "Software Engineer" }, { value: "data_scientist", label: "Data Scientist" }] },
    { label: "Management", options: [{ value: "project_manager", label: "Project Manager" }, { value: "product_manager", label: "Product Manager" }] },
    { label: "Design", options: [{ value: "ui_designer", label: "UI Designer" }, { value: "ux_designer", label: "UX Designer" }] },
  ];
  const expOptions = [
    { value: "0", label: "< 1 year" }, { value: "1", label: "1 year" },
    { value: "2", label: "2 years"  }, { value: "3", label: "3 years" },
    { value: "4", label: "4 years"  }, { value: "5", label: "5 years" },
    { value: "6", label: "5+ years" },
  ];

  return (
    <div className="py-3 px-2 md:px-8 lg:px-20">
      <div className="my-5"><h2 className="font-semibold text-2xl">New Job Posting</h2></div>
      <div className="border rounded">
        <div className="p-3 font-medium text-lg px-5 border-b">1. Job Details</div>
        <div className="p-5">
          <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
            <InputField label="Title" isRequired placeholder="e.g. Software Engineer" id="title" name="title" value={formData.title} onChange={handleInputChange} />
            <SelectInput label="Type of position" isRequired id="type" name="type" value={formData.type} options={jobTypeOptions} onChange={handleInputChange} />
            <SelectInput label="Primary role" isRequired id="primaryRole" name="primaryRole" value={formData.primaryRole} options={roleOptions} optgroup onChange={handleInputChange} />
            <SelectInput label="Years of experience" isRequired id="experience" name="experience" value={formData.experience} options={expOptions} onChange={handleInputChange} />
            <div>
              <label className="font-medium">Skills <span className="text-gray-500">*</span></label>
              <SkillsSearch selectedSkills={selectedSkills} setSelectedSkills={setSelectedSkills} profile={undefined} />
            </div>
            <InputField label="Education" id="education" name="education" value={formData.education} onChange={handleInputChange} placeholder="e.g. B.Tech Computer Science" />
            <InputField label="Location" id="location" name="location" value={formData.location} onChange={handleInputChange} placeholder="e.g. Bengaluru, India" />
            <InputField label="Application Deadline" isRequired id="applicationDeadline" name="applicationDeadline" type="date" value={formData.applicationDeadline} onChange={handleInputChange} />
            <div className="flex flex-col gap-2">
              <span className="font-semibold">Work Mode</span>
              <div className="flex gap-4">
                {["Onsite","Hybrid","Remote"].map((m) => (
                  <RadioButton key={m} id={m.toLowerCase()} name="workMode" value={m} checked={formData.workMode === m} onChange={handleInputChange} label={m} />
                ))}
              </div>
            </div>
            <div className="py-3 font-medium text-lg border-b">2. Additional Details</div>
            <DynamicInputForm label="Responsibilities" name="responsibilities" values={formData.responsibilities} handleInputChange={handleArrayInput} placeholder="e.g. Manage team meetings" />
            <DynamicInputForm label="Requirements"     name="requirements"     values={formData.requirements}     handleInputChange={handleArrayInput} placeholder="e.g. 5 years experience" />
            <DynamicInputForm label="Benefits"         name="benefits"         values={formData.benefits}         handleInputChange={handleArrayInput} placeholder="e.g. Health insurance" />
            <InputField label="Additional Requirements" id="additionalRequirements" value={formData.additionalRequirements} onChange={handleInputChange} />
            <InputField label="Number of Openings" id="numberOfOpenings" type="number" value={String(formData.numberOfOpenings)} onChange={handleInputChange} />
            <div className="flex gap-4">
              <InputField label="Salary From" id="from" type="number" value={String(formData.salaryRange.from)} onChange={handleSalaryChange} />
              <InputField label="Salary To"   id="to"   type="number" value={String(formData.salaryRange.to)}   onChange={handleSalaryChange} />
            </div>
            <Checkbox label="Urgent?" id="urgent" name="urgent" checked={formData.urgent} onChange={handleCheckboxChange} />
            <TextEditor label="Description" isRequired id="description" name="description" value={formData.description}
              onChange={handleInputChange} aiButton handleGenerate={handleGenerate} generatingDescription={generatingDescription ?? false} />
            <SubmissionButton
              label={submitting ? "Submitting…" : "Post Job"}
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={submitting}
              onClick={() => undefined}
            />
          </form>
        </div>
        <Dialogbox isOpen={dialog.isOpen} setIsOpen={(v: boolean) => setDialog((d) => ({ ...d, isOpen: v }))}
          title={dialog.title} message={dialog.message} buttonText={dialog.buttonText} onClose={dialog.onClose} />
      </div>
    </div>
  );
}
