import React, { useState, useEffect } from "react";
import InputField from "./FormComponents/InputField";
import { externalApiServices } from "../../services/externalApiServices";
import { userService } from "../../services/userService";

function SkillsSearch({ selectedSkills, setSelectedSkills, profile }) {
  const [searchTerm,    setSearchTerm]    = useState("");
  const [skillsApiData, setSkillsApiData] = useState([]);
  const [isSearching,   setIsSearching]   = useState(false);
  const [isLoading,     setIsLoading]     = useState(false);

  useEffect(() => {
    if (!isSearching) return;

    setIsLoading(true);
    const timeoutId = setTimeout(async () => {
      if (searchTerm.trim()) {
        try {
          const data = await externalApiServices.searchSkills(searchTerm);
          setSkillsApiData(data.filter((skill) => !selectedSkills.has(skill.name)));
        } catch {
          setSkillsApiData([]);
        }
      } else {
        setSkillsApiData([]);
      }
      setIsSearching(false);
      setIsLoading(false);
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, isSearching, selectedSkills]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setIsSearching(true);
  };

  const handleSkillSelect = (skill) => {
    if (profile) makeAddSkillRequest(skill);

    const updated = new Map(selectedSkills);
    if (updated.has(skill)) {
      updated.delete(skill);
    } else {
      updated.set(skill, true);
    }
    setSelectedSkills(updated);
    setSearchTerm("");
    setIsSearching(false);
    setSkillsApiData([]);
  };

  const handleRemoveSkill = (skill) => {
    if (profile) makeRemoveSkillRequest(skill);
    const updated = new Map(selectedSkills);
    updated.delete(skill);
    setSelectedSkills(updated);
  };

  const makeAddSkillRequest = async (skill) => {
    try {
      await userService.addSkill(skill);
    } catch (error) {
      console.error("Failed to add skill:", error);
    }
  };

  const makeRemoveSkillRequest = async (skill) => {
    try {
      await userService.removeSkill(skill);
    } catch (error) {
      console.error("Failed to remove skill:", error);
    }
  };

  return (
    <div>
      {/* Selected skills chips */}
      {selectedSkills.size > 0 && (
        <div className="flex flex-wrap gap-2 my-3">
          {Array.from(selectedSkills.keys()).map((skill, index) => (
            <div
              key={index}
              className="flex items-center gap-2 bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30 py-1 px-3 rounded-lg text-sm font-semibold"
            >
              <span>{skill}</span>
              <button
                type="button"
                onClick={() => handleRemoveSkill(skill)}
                className="text-white/60 hover:text-[#F59E0B] transition"
                aria-label={`Remove ${skill}`}
              >
                <i className="fa-solid fa-xmark text-xs" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Search input */}
      <div className="relative">
        <InputField
          id="skills"
          placeholder="e.g. Python, React, Data Analysis"
          onChange={handleSearch}
          value={searchTerm}
        />

        {/* Dropdown suggestions */}
        {searchTerm && (
          <div className="absolute z-20 left-0 right-0 bg-[#1E293B] border border-white/12 rounded-xl shadow-xl mt-1 overflow-hidden">
            {isLoading ? (
              <div className="flex items-center gap-2 px-4 py-3 text-sm text-white/60">
                <span className="loading loading-spinner loading-xs" />
                Searching…
              </div>
            ) : skillsApiData.length > 0 ? (
              <ul>
                {skillsApiData.map((skill) => (
                  <li
                    key={skill.id}
                    className="px-4 py-2.5 text-sm text-white hover:bg-[#0F172A] hover:text-[#F59E0B] cursor-pointer transition-colors"
                    onMouseDown={(e) => {
                      // mousedown fires before blur — prevents input blur closing dropdown first
                      e.preventDefault();
                      handleSkillSelect(skill.name);
                    }}
                  >
                    <i className="fa-solid fa-plus text-xs mr-2 text-[#F59E0B]" />
                    {skill.name}
                  </li>
                ))}
              </ul>
            ) : (
              <div
                className="px-4 py-2.5 text-sm text-white hover:bg-[#0F172A] hover:text-[#F59E0B] cursor-pointer transition-colors font-medium"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSkillSelect(searchTerm.trim());
                }}
              >
                <i className="fa-solid fa-plus text-xs mr-2 text-[#F59E0B]" />
                Add &quot;{searchTerm}&quot; as a custom skill
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SkillsSearch;
