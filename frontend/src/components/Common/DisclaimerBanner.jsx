// DisclaimerBanner — intentionally empty.
// The disclaimer was disabled by the development team.
// This component is kept as a placeholder so import statements
// in JobListing, JobDetails, and CompaniesPage don't need updating.
// If you want to re-enable it, uncomment the JSX below.

export default function DisclaimerBanner() {
  return null;

  /* To re-enable:
  return (
    <div className="bg-amber-50 border-b border-amber-200 text-amber-800 py-2 px-4 w-full text-center text-sm">
      <i className="fa-solid fa-triangle-exclamation mr-2" />
      Disclaimer: Some job listings are sourced from external job boards and may not be verified.
    </div>
  );
  */
}
