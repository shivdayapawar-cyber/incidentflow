
import { useState } from "react";
import {
  BookOpen,
  AlertTriangle,
  Server,
  BarChart3,
  ShieldCheck,
  Clock,
  Search,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
} from "lucide-react";

const documentationSections = [
  {
    id: "getting-started",
    title: "Getting Started",
    description: "Learn the basics of IncidentFlow.",
    icon: BookOpen,
    color: "purple",
    intro:
      "IncidentFlow is an incident management platform that helps teams monitor services, manage incidents, and track resolution efficiently.",
    steps: [
      "Log in using your registered email and password.",
      "Explore the Overview dashboard to understand incident and service metrics.",
      "Navigate through the sidebar to access different modules.",
      "Use the Incidents section to create and manage incidents.",
      "Visit Analytics to review reports and SLA performance.",
    ],
  },
  {
    id: "incidents",
    title: "Incident Management",
    description: "Create, track and resolve incidents.",
    icon: AlertTriangle,
    color: "orange",
    intro:
      "The Incident Management module helps teams report, investigate, assign, and resolve application incidents.",
    steps: [
      "Open the Incidents page from the sidebar.",
      "Click Create Incident to report a new issue.",
      "Enter the incident title, description, severity, and affected service.",
      "Open an incident to view its complete details.",
      "Add comments and update the status as the issue progresses.",
      "Admins can assign incidents to available engineers.",
    ],
  },
  {
    id: "sla",
    title: "SLA Management",
    description: "Understand response and resolution targets.",
    icon: Clock,
    color: "blue",
    intro:
      "Service Level Agreements (SLAs) help teams monitor whether incidents are being responded to and resolved within defined time limits.",
    steps: [
      "First Response SLA tracks the time taken to respond to an incident.",
      "Resolution SLA tracks the time taken to resolve an incident.",
      "On Track means the SLA target is currently being met.",
      "At Risk means the remaining time is running low.",
      "Breached means the target time has been exceeded.",
      "Met means the response or resolution target was achieved.",
    ],
  },
  {
    id: "services",
    title: "Service Health",
    description: "Monitor service availability and performance.",
    icon: Server,
    color: "green",
    intro:
      "The Service Health module monitors configured application services and provides visibility into their availability and performance.",
    steps: [
      "Open Service Health from the sidebar.",
      "View the current status of monitored services.",
      "Monitor uptime, response time, and error rate.",
      "Review monitoring history for previous checks.",
      "Use the refresh option to update monitoring data manually.",
      "A service going Down can automatically generate a Critical incident.",
    ],
  },
  {
    id: "analytics",
    title: "Analytics & Reports",
    description: "Understand incidents through reports.",
    icon: BarChart3,
    color: "pink",
    intro:
      "The Analytics module provides visual insights into incident trends, severity distribution, and service performance.",
    steps: [
      "Open Analytics from the sidebar.",
      "Review incident statistics and charts.",
      "Analyze incidents by severity and status.",
      "Review SLA performance metrics.",
      "Use Export CSV to download incident data.",
    ],
  },
  {
    id: "roles",
    title: "User Roles",
    description: "Understand permissions and responsibilities.",
    icon: ShieldCheck,
    color: "cyan",
    intro:
      "IncidentFlow provides role-based access to ensure users can access the features required for their responsibilities.",
    steps: [
      "Admin: Can access all application modules.",
      "Admin: Can manage users and assign incidents to engineers.",
      "Engineer: Can view and work on incidents.",
      "Engineer: Can update incident status and participate in discussions.",
      "Engineer: Cannot access User Management.",
    ],
  },
];

function DocumentationPage() {
  const [activeSection, setActiveSection] = useState("getting-started");
  const [search, setSearch] = useState("");

  const activeDoc = documentationSections.find(
    (section) => section.id === activeSection
  );

  const filteredSections = documentationSections.filter((section) => {
  const query = search.trim().toLowerCase();

  if (!query) return true;

  const searchableText = [
    section.title,
    section.description,
    section.intro,
    ...section.steps,
  ]
    .join(" ")
    .toLowerCase();

  return searchableText.includes(query);
});

  const handleSectionClick = (id) => {
    setActiveSection(id);
    setSearch("");
  };

  return (
    <div className="documentation-page">
      <div className="doc-hero">
        <div className="doc-hero-content">
          <div className="doc-eyebrow">
            <BookOpen size={15} />
            HELP & DOCUMENTATION
          </div>

          <h1>How can we help you?</h1>

          <p>
            Everything you need to know about managing incidents,
            monitoring services, and using IncidentFlow.
          </p>

          <div className="doc-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search documentation..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                Clear
              </button>
            )}
          </div>

          
        </div>

        <div className="doc-hero-decoration">
          <div className="doc-hero-icon">
            <BookOpen size={55} strokeWidth={1.4} />
          </div>
          <div className="doc-decoration-circle circle-one" />
          <div className="doc-decoration-circle circle-two" />
        </div>
      </div>

      <div className="doc-section-heading">
        <div>
          <span>EXPLORE</span>
          <h2>Documentation categories</h2>
          <p>Choose a topic to find the information you need.</p>
        </div>
      </div>

      
<div className="doc-category-grid">
  {filteredSections.length > 0 ? (
    filteredSections.map((section) => {
      const Icon = section.icon;
      const isActive = activeSection === section.id;

      return (
        <button
          key={section.id}
          className={`doc-category-card ${section.color} ${
            isActive ? "selected" : ""
          }`}
          onClick={() => handleSectionClick(section.id)}
        >
          <div className="doc-category-top">
            <div className="doc-category-icon">
              <Icon size={21} />
            </div>

            <ArrowRight size={18} className="doc-card-arrow" />
          </div>

          <h3>{section.title}</h3>
          <p>{section.description}</p>

          <span className="doc-read-link">
            Explore guide <ArrowRight size={14} />
          </span>
        </button>
      );
    })
  ) : (
    <div className="doc-no-results">
      <Search size={24} />
      <h3>No documentation found</h3>
      <p>
        Try another keyword, such as incidents, SLA,
        services, analytics or roles.
      </p>
    </div>
  )}
</div>


      <div className="doc-article-section">
        <div className="doc-article-heading">
          <div>
            <span>DOCUMENTATION GUIDE</span>
            <h2>{activeDoc.title}</h2>
            <p>{activeDoc.intro}</p>
          </div>

          <div className={`doc-article-icon ${activeDoc.color}`}>
            <activeDoc.icon size={26} />
          </div>
        </div>

        <div className="doc-steps-container">
          <h3>
            <LayoutDashboard size={18} />
            {activeDoc.id === "getting-started"
              ? "How to get started"
              : "Step-by-step guide"}
          </h3>

          <div className="doc-steps-list">
            {activeDoc.steps.map((step, index) => (
              <div className="doc-step" key={step}>
                <div className="doc-step-number">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <p>{step}</p>

                <CheckCircle2 size={17} className="doc-step-check" />
              </div>
            ))}
          </div>
        </div>

        <div className="doc-article-footer">
          <ShieldCheck size={17} />
          <span>
            IncidentFlow documentation · Reliability Operations
          </span>
        </div>
      </div>
    </div>
  );
}

export default DocumentationPage;
