import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const FEATURES = [
  { icon: "fa-users",            color: "text-blue-500",   bg: "bg-blue-50",   title: "8M+ Candidates",       desc: "Access millions of startup-ready candidates with verified profiles." },
  { icon: "fa-rocket",           color: "text-orange-500", bg: "bg-orange-50", title: "Setup in 10 Minutes",  desc: "Get job posts, company branding and HR tools live — for free." },
  { icon: "fa-table-columns",    color: "text-green-600",  bg: "bg-green-50",  title: "Free ATS Included",    desc: "Built-in applicant tracking or integrate your existing ATS." },
  { icon: "fa-wand-magic-sparkles", color: "text-purple-500", bg: "bg-purple-50", title: "AI Resume Ranking", desc: "Let AI rank applicants by fit so you focus on the best candidates." },
];

export default function HomeRecruiters() {
  const { userData } = useSelector((s) => s.auth);
  const navigate = useNavigate();

  return (
    <section className="bg-white py-20">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row-reverse gap-16 items-center">

          {/* Right — illustration placeholder */}
          <div className="lg:w-5/12 flex justify-center">
            <div className="w-64 h-64 rounded-3xl bg-gradient-to-br from-blue-600 to-blue-700 flex flex-col items-center justify-center shadow-xl gap-4">
              <i className="fa-solid fa-building text-7xl text-white/40" />
              <p className="text-white/80 font-semibold text-sm">For Recruiters</p>
            </div>
          </div>

          {/* Left — features */}
          <div className="lg:w-7/12">
            <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">Need Talent?</p>
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Why recruiters love us</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
              {FEATURES.map((f) => (
                <div key={f.title} className="flex items-start gap-4 bg-base-200 rounded-xl p-4">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${f.bg}`}>
                    <i className={`fa-solid ${f.icon} ${f.color}`} />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{f.title}</p>
                    <p className="text-gray-500 text-xs mt-0.5">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <Link to="/company-onboarding" className="btn btn-primary text-white px-6">
                Post a Job — Free
              </Link>
              <button
                onClick={() => navigate(userData?._id ? "/dashboard/home" : "/login")}
                className="btn btn-outline btn-primary px-6"
              >
                View Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
