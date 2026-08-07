import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const FEATURES = [
  { icon: "fa-star",        color: "text-yellow-500", bg: "bg-yellow-50", title: "Exclusive Opportunities", desc: "Jobs at top startups and tech companies you won't find anywhere else." },
  { icon: "fa-bolt",        color: "text-blue-500",   bg: "bg-blue-50",   title: "One-Click Apply",         desc: "Your profile is all you need — no cover letters, no hassle." },
  { icon: "fa-indian-rupee-sign", color: "text-green-600", bg: "bg-green-50", title: "Salary Transparency",  desc: "See salary and stock options upfront before you apply." },
  { icon: "fa-link",        color: "text-purple-500", bg: "bg-purple-50", title: "Direct Connect",          desc: "Connect directly with founders — no third-party recruiters." },
];

export default function JobSeekers() {
  const { userData } = useSelector((s) => s.auth);
  const navigate = useNavigate();

  return (
    <section className="bg-base-200 py-20">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex flex-col lg:flex-row gap-16 items-center">

          {/* Left — illustration placeholder */}
          <div className="lg:w-5/12 flex justify-center">
            <div className="w-64 h-64 rounded-3xl bg-gradient-to-br from-blue-100 to-blue-50 flex flex-col items-center justify-center shadow-inner gap-4">
              <i className="fa-solid fa-user-tie text-7xl text-blue-300" />
              <p className="text-blue-400 font-semibold text-sm">For Job Seekers</p>
            </div>
          </div>

          {/* Right — features */}
          <div className="lg:w-7/12">
            <p className="text-primary font-semibold text-sm uppercase tracking-wider mb-2">Got Talent?</p>
            <h2 className="text-3xl font-bold text-gray-900 mb-8">Why job seekers love us</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
              {FEATURES.map((f) => (
                <div key={f.title} className="flex items-start gap-4 bg-white rounded-xl p-4 shadow-sm">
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
              <button
                onClick={() => navigate(userData?._id ? "/jobs" : "/login")}
                className="btn btn-primary text-black px-6"
              >
                Browse Jobs
              </button>
              <Link to="/signup" className="btn btn-outline btn-primary px-6">
                Create Profile
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
