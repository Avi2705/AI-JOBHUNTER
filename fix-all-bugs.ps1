# Fix Learn More buttons to check authentication status

Write-Host "Fixing Learn More button redirects..." -ForegroundColor Green

# Fix JobSeekers.jsx
$file = "frontend\src\components\Home\JobSeekers.jsx"
$content = Get-Content $file -Raw

# Add useSelector import
$content = $content -replace 'import React from "react";', 'import React from "react";
import { useSelector } from "react-redux";'

# Add useNavigate import
$content = $content -replace 'import \{ Link \} from "react-router-dom";', 'import { Link, useNavigate } from "react-router-dom";'

# Add authentication check in the component
$content = $content -replace '(function JobSeekers\(\) \{)', '$1
  const { userData } = useSelector((store) => store.auth);
  const navigate = useNavigate();

  const handleLearnMore = () => {
    if (userData && userData._id) {
      navigate("/jobs");
    } else {
      navigate("/login");
    }
  };'

# Replace Learn More button
$content = $content -replace '<Link to="/login">\s+<button className="border border-gray-300 text-black font-medium py-2 px-5 rounded-xl md:shadow hover:bg-green-300 hover:border-green-500 duration-500 mr-5 md:hover:scale-105">\s+Learn more\s+</button>\s+</Link>', '<button
              onClick={handleLearnMore}
              className="border border-gray-300 text-black font-medium py-2 px-5 rounded-xl md:shadow hover:bg-green-300 hover:border-green-500 duration-500 mr-5 md:hover:scale-105"
            >
              Learn more
            </button>'

Set-Content $file $content
Write-Host "✓ Fixed JobSeekers.jsx Learn More button" -ForegroundColor Yellow

# Fix HomeRecruiters.jsx
$file = "frontend\src\components\Home\HomeRecruiters.jsx"
$content = Get-Content $file -Raw

# Add useSelector import
$content = $content -replace 'import React from "react";', 'import React from "react";
import { useSelector } from "react-redux";'

# Add useNavigate import
$content = $content -replace 'import \{ Link \} from "react-router-dom";', 'import { Link, useNavigate } from "react-router-dom";'

# Add authentication check in the component
$content = $content -replace '(function HomeRecruiters\(\) \{)', '$1
  const { userData } = useSelector((store) => store.auth);
  const navigate = useNavigate();

  const handleLearnMore = () => {
    if (userData && userData._id) {
      navigate("/jobs");
    } else {
      navigate("/login");
    }
  };'

# Replace Learn More button
$content = $content -replace '<Link to="/login">\s+<button className="border border-gray-300 text-black font-medium py-2 px-5 rounded-xl md:shadow hover:bg-green-300 hover:border-green-500 duration-500 mr-5 md:hover:scale-105">\s+Learn more\s+</button>\s+</Link>', '<button
              onClick={handleLearnMore}
              className="border border-gray-300 text-black font-medium py-2 px-5 rounded-xl md:shadow hover:bg-green-300 hover:border-green-500 duration-500 mr-5 md:hover:scale-105"
            >
              Learn more
            </button>'

Set-Content $file $content
Write-Host "✓ Fixed HomeRecruiters.jsx Learn More button" -ForegroundColor Yellow

Write-Host "`nLearn More buttons fixed! Now they redirect to /jobs when logged in." -ForegroundColor Green
