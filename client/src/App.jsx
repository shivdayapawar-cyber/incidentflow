
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Routes,
  Route,
  Navigate,
  NavLink,
  Outlet,
  useNavigate,
  useParams,
  useLocation,
} from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Server,
  Settings,
  ShieldCheck,
  Users,
  X,
  Zap,
  ArrowUpRight,
  RefreshCw,
  MessageSquare,
  UserRound,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import api from "./api";
import "./App.css";
import DocumentationPage from "./pages/DocumentationPage";
const severityColors = {
  Critical: "#dc2626",
  High: "#ea580c",
  Medium: "#d97706",
  Low: "#16a34a",
};

const statusColors = {
  Open: "blue",
  Investigating: "purple",
  Monitoring: "orange",
  Resolved: "green",
  Operational: "green",
  Degraded: "orange",
  Down: "red",
  Maintenance: "gray",
};

function getErrorMessage(error) {
  return (
    error.response?.data?.message ||
    error.message ||
    "Something went wrong. Please try again."
  );
}

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function Badge({ children, type = "gray" }) {
  return <span className={`badge badge-${type.toLowerCase()}`}>{children}</span>;
}

function StatusBadge({ value }) {
  return <Badge type={statusColors[value] || "gray"}>{value || "Unknown"}</Badge>;
}

function SeverityBadge({ value }) {
  return <Badge type={severityColors[value] ? value : "gray"}>{value || "—"}</Badge>;
}

function SlaStatusBadge({ status }) {
  const tones = {
    "On Track": "blue",
    "At Risk": "orange",
    Breached: "red",
    Met: "green",
  };

  return <Badge type={tones[status] || "gray"}>{status || "Unavailable"}</Badge>;
}

function formatSlaDuration(milliseconds) {
  const totalMinutes = Math.floor(Math.abs(milliseconds || 0) / 60000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days) return `${days}d ${hours}h`;
  if (hours) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function getSlaCountdown(slaItem) {
  if (!slaItem) return "SLA information unavailable";
  if (slaItem.status === "Met") return "Target achieved";
  if (slaItem.remainingMs < 0 || slaItem.status === "Breached") {
    return `Overdue by ${formatSlaDuration(slaItem.remainingMs)}`;
  }
  return `Due in ${formatSlaDuration(slaItem.remainingMs)}`;
}

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-logo"><Activity size={26} /></div>
      <div className="spinner" />
      <p>Loading IncidentFlow...</p>
    </div>
  );
}

function AuthPage({ onLogin, showToast }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const endpoint = mode === "login" ? "/auth/login" : "/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password };

      const response = await api.post(endpoint, payload);
      const { token, user } = response.data;

      if (!token || !user) {
        throw new Error("The server did not return a valid login response.");
      }

      localStorage.setItem("incidentflow_token", token);
onLogin(user);

showToast(
  mode === "login"
    ? "Welcome back! Login successful."
    : "Account created successfully!"
);

navigate("/");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-decoration">
        <div className="auth-brand">
          <div className="brand-mark"><Activity size={25} /></div>
          <span>IncidentFlow</span>
        </div>
        <div className="auth-promo">
          <Badge type="green">RELIABILITY OPERATIONS</Badge>
          <h1>Stay ahead of incidents. Keep your services running.</h1>
          <p>
            A unified workspace for incident response, service health,
            collaboration and root cause analysis.
          </p>
          <div className="promo-points">
            <div><ShieldCheck size={19} /> Structured incident response</div>
            <div><Activity size={19} /> Service health visibility</div>
            <div><Zap size={19} /> Faster root cause analysis</div>
          </div>
        </div>
        <div className="auth-footer">IncidentFlow · DevOps Incident Management</div>
      </div>

      <div className="auth-form-area">
        <form className="auth-card" onSubmit={handleSubmit}>
          <div className="auth-mobile-brand">
            <div className="brand-mark"><Activity size={22} /></div>
            <strong>IncidentFlow</strong>
          </div>
          <span className="eyebrow">WELCOME {mode === "login" ? "BACK" : "ABOARD"}</span>
          <h2>{mode === "login" ? "Sign in to your account" : "Create your account"}</h2>
          <p className="muted">
            {mode === "login"
              ? "Enter your details to access your workspace."
              : "Register to start managing incidents."}
          </p>

          {error && <div className="alert alert-error">{error}</div>}

          {mode === "register" && (
            <label className="field">
              Full name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                required
              />
            </label>
          )}

          <label className="field">
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="field">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              minLength={mode === "register" ? 8 : 1}
              required
            />
          </label>

          <button className="btn btn-primary btn-full" disabled={loading}>
            {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
          </button>

          <p className="auth-switch">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}
            <button
              type="button"
              className="text-button"
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError("");
              }}
            >
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
          <p className="auth-note">
            Registration creates an Engineer account. Administrator access
            is managed separately.
          </p>
        </form>
      </div>
    </div>
  );
}

function Sidebar({ user, onLogout, mobileOpen, closeMobile }) {
  const navItems = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/incidents", label: "Incidents", icon: AlertTriangle },
  { to: "/services", label: "Service health", icon: Server },
  { to: "/analytics", label: "Analytics", icon: BarChart3 },
  ...(user?.role === "Admin"
    ? [{ to: "/users", label: "Users", icon: Users }]
    : []),
];
  return (
    <>
      {mobileOpen && <div className="sidebar-overlay" onClick={closeMobile} />}
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-mark"><Activity size={23} /></div>
          <div>
            <strong>IncidentFlow</strong>
            <small>RELIABILITY PLATFORM</small>
          </div>
          <button className="icon-button sidebar-close" onClick={closeMobile}>
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <nav className="sidebar-nav">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={closeMobile}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-section-label">SUPPORT</div>
        <NavLink
  to="/documentation"
  className={({ isActive }) =>
    `sidebar-static-link ${isActive ? "active" : ""}`
  }
  onClick={closeMobile}
>
  <CircleHelp size={19} />
  Documentation
</NavLink>
        
<NavLink
  to="/settings"
  onClick={closeMobile}
  className={({ isActive }) =>
    `sidebar-static-link sidebar-settings-link ${isActive ? "active" : ""}`
  }
>
  <Settings size={19} /> Settings
</NavLink>


        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="avatar">{user?.name?.charAt(0)?.toUpperCase() || "U"}</div>
            <div className="user-info">
              <strong>{user?.name || "User"}</strong>
              <small>{user?.role || "Engineer"}</small>
            </div>
            <button className="icon-button logout-button" title="Sign out" onClick={onLogout}>
              <LogOut size={17} />
            </button>
          </div>
          <div className="sidebar-version">IncidentFlow v1.0</div>
        </div>
      </aside>
    </>
  );
}


function AppLayout({ user, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [readIds, setReadIds] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const storageKey = `incidentflow_read_notifications_${user?._id}`;

  useEffect(() => {
    setMobileOpen(false);
    setShowNotifications(false);
  }, [location.pathname]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      setReadIds(Array.isArray(saved) ? saved : []);
    } catch {
      setReadIds([]);
    }
  }, [storageKey]);
  useEffect(() => {
  if (!showNotifications) return;

  function handleOutsideClick(event) {
    if (
      notificationRef.current &&
      !notificationRef.current.contains(event.target)
    ) {
      setShowNotifications(false);
    }
  }

  function handleEscape(event) {
    if (event.key === "Escape") {
      setShowNotifications(false);
    }
  }

  document.addEventListener("mousedown", handleOutsideClick);
  document.addEventListener("keydown", handleEscape);

  return () => {
    document.removeEventListener("mousedown", handleOutsideClick);
    document.removeEventListener("keydown", handleEscape);
  };
}, [showNotifications]);

  useEffect(() => {
    let active = true;

    async function loadNotifications() {
      try {
        const response = await api.get("/incidents");

        if (active) {
          const latest = (response.data.incidents || [])
            .sort(
              (a, b) =>
                new Date(b.createdAt) - new Date(a.createdAt)
            )
            .slice(0, 8);

          setNotifications(latest);
        }
      } catch (error) {
        console.error("Unable to load notifications:", error);
      }
    }

    loadNotifications();
    const interval = setInterval(loadNotifications, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const unreadCount = notifications.filter(
    (item) => !readIds.includes(item._id)
  ).length;

  function markAllRead() {
    const ids = notifications.map((item) => item._id);
    setReadIds(ids);
    localStorage.setItem(storageKey, JSON.stringify(ids));
  }

  function openNotification(incident) {
    if (!readIds.includes(incident._id)) {
      const updated = [...readIds, incident._id];
      setReadIds(updated);
      localStorage.setItem(storageKey, JSON.stringify(updated));
    }

    setShowNotifications(false);
    navigate(`/incidents/${incident._id}`);
  }

  const pageTitle = {
    "/": "Overview",
    "/incidents": "Incident management",
    "/services": "Service health",
    "/analytics": "Analytics & reports",
    "/settings": "Profile & Settings",
    "/documentation": "Documentation",
  }[location.pathname] || "Incident details";

  return (
    <div className="app-shell">
      <Sidebar
        user={user}
        onLogout={onLogout}
        mobileOpen={mobileOpen}
        closeMobile={() => setMobileOpen(false)}
      />

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <div className="breadcrumb">
                WORKSPACE <span>/</span> {pageTitle.toUpperCase()}
              </div>
              <h1>{pageTitle}</h1>
            </div>
          </div>

          <div className="topbar-right">
            <div className="notification-wrapper" ref={notificationRef}>
              <button
                className="notification-trigger"
                onClick={() => setShowNotifications((prev) => !prev)}
                aria-label="Open notifications"
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="notification-count">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="notification-panel">
                  <div className="notification-header">
                    <div>
                      <strong>Notifications</strong>
                      <small>{unreadCount} unread</small>
                    </div>

                    <button
                      className="notification-mark"
                      onClick={markAllRead}
                      disabled={unreadCount === 0}
                    >
                      Mark all read
                    </button>
                  </div>

                  <div className="notification-list">
                    {notifications.length === 0 ? (
                      <div className="notification-empty">
                        <Bell size={23} />
                        <strong>No notifications yet</strong>
                        <span>New incident activity will appear here.</span>
                      </div>
                    ) : (
                      notifications.map((incident) => (
                        <button
                          key={incident._id}
                          className={`notification-item ${
                            !readIds.includes(incident._id)
                              ? "notification-unread"
                              : ""
                          }`}
                          onClick={() => openNotification(incident)}
                        >
                          <span className="notification-icon">
                            <AlertTriangle size={17} />
                          </span>

                          <span className="notification-content">
                            <strong>{incident.title}</strong>
                            <span>
                              {incident.service?.name || "Service"} ·{" "}
                              {incident.severity} · {incident.status}
                            </span>
                            <small>{formatDate(incident.createdAt)}</small>
                          </span>

                          {!readIds.includes(incident._id) && (
                            <span className="notification-dot" />
                          )}
                        </button>
                      ))
                    )}
                  </div>

                  <button
                    className="notification-footer"
                    onClick={() => {
                      setShowNotifications(false);
                      navigate("/incidents");
                    }}
                  >
                    View all incidents
                  </button>
                </div>
              )}
            </div>

            <div className="system-status">
              <span className="live-dot" /> API workspace
            </div>

            <div className="topbar-avatar" title={user?.name}>
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <span>IncidentFlow · Reliability Operations</span>
          <span>Built for better incident response</span>
        </footer>
      </div>
    </div>
  );
}


function PageHeading({ title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({ label, value, note, icon: Icon, tone = "blue" }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className={`stat-icon stat-${tone}`}><Icon size={19} /></div>
      </div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </div>
  );
}

function EmptyState({ icon: Icon = FileText, title, description }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={25} /></div>
      <strong>{title}</strong>
      <p>{description}</p>
    </div>
  );
}


function IncidentTable({ incidents, compact = false }) {
  if (!incidents.length) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="No incidents found"
        description="Try changing your filters or create a new incident."
      />
    );
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Incident</th>
            <th>Service</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Resolution SLA</th>
            {!compact && <th>Assignee</th>}
            <th>Created</th>
          </tr>
        </thead>

        <tbody>
          {incidents.map((incident) => (
            <tr key={incident._id}>
              <td>
                <NavLink
                  className="incident-title-link"
                  to={`/incidents/${incident._id}`}
                >
                  {incident.title}
                </NavLink>
                <small className="table-subtitle">
                  #{incident._id.slice(-6).toUpperCase()}
                </small>
              </td>

              <td>{incident.service?.name || "—"}</td>
              <td><SeverityBadge value={incident.severity} /></td>
              <td><StatusBadge value={incident.status} /></td>
              <td><SlaStatusBadge status={incident.sla?.resolution?.status} /></td>

              {!compact && (
                <td>{incident.assignedTo?.name || "Unassigned"}</td>
              )}

              <td className="date-cell">
                {formatDate(incident.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}



function Dashboard() {
  const navigate = useNavigate();

  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
  try {
    setLoading(true);
    setError("");

    const [incidentRes, serviceRes] = await Promise.all([
      api.get("/incidents"),
      api.get("/services"),
    ]);

    setIncidents(incidentRes.data.incidents || []);
    setServices(serviceRes.data.services || []);
  } catch (err) {
    setError(
      err.response?.data?.message || "Unable to load dashboard data."
    );
  } finally {
    setLoading(false);
  }
};
  const openIncidents = incidents.filter(
    (incident) => incident.status !== "Resolved"
  );

  const criticalIncidents = incidents.filter(
    (incident) => incident.severity === "Critical" &&
      incident.status !== "Resolved"
  );

  const slaBreachedIncidents = openIncidents.filter((incident) =>
    incident.sla?.response?.status === "Breached" ||
    incident.sla?.resolution?.status === "Breached"
  );

  const slaAtRiskIncidents = openIncidents.filter((incident) =>
    incident.sla?.response?.status === "At Risk" ||
    incident.sla?.resolution?.status === "At Risk"
  );

  const resolvedIncidents = incidents.filter(
    (incident) => incident.status === "Resolved"
  );

  const unhealthyServices = services.filter(
    (service) => ["Down", "Degraded"].includes(service.status)
  );

  const operationalServices = services.filter(
    (service) => service.status === "Operational"
  );

  const severityData = [
    {
      name: "Critical",
      value: incidents.filter((i) => i.severity === "Critical").length,
      color: "#fb5475",
    },
    {
      name: "High",
      value: incidents.filter((i) => i.severity === "High").length,
      color: "#ff9b55",
    },
    {
      name: "Medium",
      value: incidents.filter((i) => i.severity === "Medium").length,
      color: "#f4c45e",
    },
    {
      name: "Low",
      value: incidents.filter((i) => i.severity === "Low").length,
      color: "#4ca8ff",
    },
  ].filter((item) => item.value > 0);

  const responseData = services.map((service) => ({
    name: service.name?.length > 13
      ? `${service.name.substring(0, 13)}...`
      : service.name,
    responseTime: Number(service.responseTime || 0),
  }));

  const recentIncidents = [...incidents]
    .sort(
      (a, b) =>
        new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    )
    .slice(0, 5);

  const healthPercentage = services.length
    ? Math.round((operationalServices.length / services.length) * 100)
    : 0;

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="loading-orb"></div>
        <p>Preparing your operations overview...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <div className="dashboard-eyebrow">
            <span className="live-indicator"></span>
            INCIDENTFLOW CONTROL CENTER
          </div>
          <h1>Operations <span>Overview</span></h1>
          <p>
            Monitor incidents, track service health, and stay ahead of
            operational issues.
          </p>
        </div>

        <div className="dashboard-actions">
          <button
            className="dashboard-refresh"
            onClick={loadData}
            title="Refresh dashboard"
          >
            <Activity size={16} />
            Refresh
          </button>

          <button
            className="dashboard-create"
            onClick={() => navigate("/incidents")}
          >
            <Plus size={17} />
            Manage incidents
          </button>
        </div>
      </div>

      {error && (
        <div className="dashboard-error">
          <AlertTriangle size={18} />
          {error}
          <button onClick={loadData}>Retry</button>
        </div>
      )}

      <div className="dashboard-section-label">
        <span>LIVE METRICS</span>
        <span className="dashboard-updated">
          <span className="live-indicator"></span>
          Current system overview
        </span>
      </div>

      <div className="dashboard-stats">
        <StatCard
          label="Open Incidents"
          value={openIncidents.length}
          note="Require attention"
          icon={AlertTriangle}
          tone="orange"
        />
        <StatCard
          label="Critical Incidents"
          value={criticalIncidents.length}
          note="High priority issues"
          icon={Zap}
          tone="red"
        />
        <StatCard
          label="Resolved Incidents"
          value={resolvedIncidents.length}
          note="Successfully resolved"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Unhealthy Services"
          value={unhealthyServices.length}
          note="Down or degraded"
          icon={Server}
          tone="blue"
        />
      </div>

      <section className="panel sla-overview-panel">
        <div className="panel-heading">
          <div>
            <h3>SLA overview</h3>
            <p>Live response and resolution target monitoring</p>
          </div>
          <ShieldCheck size={19} />
        </div>
        <div className="sla-overview-grid">
          <div className="sla-overview-item">
            <span>Active SLA breaches</span>
            <strong className={slaBreachedIncidents.length ? "sla-value-danger" : ""}>
              {slaBreachedIncidents.length}
            </strong>
            <small>Incidents past at least one SLA deadline</small>
          </div>
          <div className="sla-overview-item">
            <span>At-risk incidents</span>
            <strong className={slaAtRiskIncidents.length ? "sla-value-warning" : ""}>
              {slaAtRiskIncidents.length}
            </strong>
            <small>Incidents with 20% or less time remaining</small>
          </div>
          <div className="sla-overview-item">
            <span>Active incidents monitored</span>
            <strong>{openIncidents.length}</strong>
            <small>Open, investigating, and monitoring</small>
          </div>
        </div>
      </section>

      <div className="dashboard-health-banner">
        <div className="health-banner-icon">
          <Activity size={23} />
        </div>

        <div className="health-banner-content">
          <span>OVERALL SERVICE HEALTH</span>
          <h2>{healthPercentage}% <small>operational</small></h2>
          <p>
            {operationalServices.length} of {services.length} services
            currently operational
          </p>
        </div>

        <div className="health-banner-progress">
          <div className="health-banner-track">
            <div
              className="health-banner-fill"
              style={{ width: `${healthPercentage}%` }}
            ></div>
          </div>
          <span>
            {unhealthyServices.length} service
            {unhealthyServices.length !== 1 ? "s" : ""} need attention
          </span>
        </div>

        <button
          className="health-banner-link"
          onClick={() => navigate("/services")}
        >
          View services <ArrowUpRight size={16} />
        </button>
      </div>

      <div className="dashboard-charts-grid">
        <div className="panel dashboard-chart-panel">
          <div className="dashboard-panel-heading">
            <div>
              <span className="panel-kicker">INCIDENT BREAKDOWN</span>
              <h3>Severity distribution</h3>
              <p>Incidents grouped by priority level</p>
            </div>
            <div className="chart-heading-icon">
              <Activity size={18} />
            </div>
          </div>

          {severityData.length > 0 ? (
            <div className="severity-chart-layout">
              <div className="severity-chart">
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={severityData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={62}
                      outerRadius={88}
                      paddingAngle={5}
                      stroke="none"
                    >
                      {severityData.map((entry, index) => (
                        <Cell key={index} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#111b2c",
                        border: "1px solid #293950",
                        borderRadius: "10px",
                        color: "#fff",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>

                <div className="severity-chart-center">
                  <strong>{incidents.length}</strong>
                  <span>Total</span>
                </div>
              </div>

              <div className="severity-legend">
                {[
                  { name: "Critical", color: "#fb5475" },
                  { name: "High", color: "#ff9b55" },
                  { name: "Medium", color: "#f4c45e" },
                  { name: "Low", color: "#4ca8ff" },
                ].map((item) => {
                  const count = incidents.filter(
                    (i) => i.severity === item.name
                  ).length;

                  return (
                    <div className="severity-legend-row" key={item.name}>
                      <span
                        className="severity-legend-dot"
                        style={{ background: item.color }}
                      ></span>
                      <span>{item.name}</span>
                      <strong>{count}</strong>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="dashboard-empty-chart">
              <Activity size={30} />
              <p>No incident data available yet.</p>
            </div>
          )}
        </div>

        <div className="panel dashboard-chart-panel">
          <div className="dashboard-panel-heading">
            <div>
              <span className="panel-kicker">PERFORMANCE MONITORING</span>
              <h3>Service response time</h3>
              <p>Current response time across services</p>
            </div>
            <div className="chart-heading-icon cyan">
              <Clock3 size={18} />
            </div>
          </div>

          {responseData.length > 0 ? (
            <div className="response-chart">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart
                  data={responseData}
                  margin={{ top: 10, right: 8, left: -18, bottom: 5 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#253247"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="name"
                    stroke="#8392a8"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#8392a8"
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(73, 174, 255, 0.07)" }}
                    contentStyle={{
                      background: "#111b2c",
                      border: "1px solid #293950",
                      borderRadius: "10px",
                      color: "#fff",
                    }}
                    formatter={(value) => [`${value} ms`, "Response time"]}
                  />
                  <Bar
                    dataKey="responseTime"
                    fill="#42b9e9"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-empty-chart">
              <Server size={30} />
              <p>No service data available yet.</p>
            </div>
          )}
        </div>
      </div>

      <div className="dashboard-bottom-grid">
        <div className="panel dashboard-recent-panel">
          <div className="dashboard-panel-heading">
            <div>
              <span className="panel-kicker">LATEST ACTIVITY</span>
              <h3>Recent incidents</h3>
              <p>Your latest reported operational issues</p>
            </div>

            <button
              className="dashboard-text-link"
              onClick={() => navigate("/incidents")}
            >
              View all <ArrowUpRight size={15} />
            </button>
          </div>

          {recentIncidents.length > 0 ? (
  <div className="dashboard-recent-list">
    {recentIncidents.map((incident) => (
      <div
        className="dashboard-recent-item"
        key={incident._id}
        onClick={() => navigate(`/incidents/${incident._id}`)}
      >
        <div className="dashboard-recent-info">
          <strong>{incident.title}</strong>
          <span>
            {incident.severity} Priority ·{" "}
            {incident.status}
          </span>
        </div>

        <div className="dashboard-recent-right">
          <span>
            {incident.createdAt
              ? new Date(incident.createdAt).toLocaleDateString()
              : "Recently"}
          </span>
          <ArrowUpRight size={15} />
        </div>
      </div>
    ))}
  </div>
) : (
  <div className="dashboard-empty-chart">
    <CheckCircle2 size={30} />
    <p>No incidents reported yet.</p>
  </div>
)}
        </div>

        <div className="panel dashboard-service-panel">
          <div className="dashboard-panel-heading">
            <div>
              <span className="panel-kicker">INFRASTRUCTURE</span>
              <h3>Service status</h3>
              <p>Current health of monitored services</p>
            </div>

            <button
              className="dashboard-text-link"
              onClick={() => navigate("/services")}
            >
              Details <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="dashboard-service-list">
            {services.length > 0 ? (
              services.slice(0, 6).map((service) => (
                <div className="dashboard-service-item" key={service._id}>
                  <div className="dashboard-service-symbol">
                    <Server size={17} />
                  </div>

                  <div className="dashboard-service-info">
                    <strong>{service.name}</strong>
                    <span>{service.responseTime || 0} ms response</span>
                  </div>

                  <span
                    className={`dashboard-service-status ${
                      service.status?.toLowerCase()
                    }`}
                  >
                    <span></span>
                    {service.status}
                  </span>
                </div>
              ))
            ) : (
              <div className="dashboard-empty-chart">
                <Server size={30} />
                <p>No services found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function IncidentsPage() {
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [severity, setSeverity] = useState("");
  const [showCreate, setShowCreate] = useState(false);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const [incidentRes, serviceRes] = await Promise.all([
        api.get("/incidents"),
        api.get("/services"),
      ]);
      setIncidents(incidentRes.data.incidents || []);
      setServices(serviceRes.data.services || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filtered = useMemo(() => incidents.filter((incident) => {
    const matchesSearch =
      incident.title?.toLowerCase().includes(search.toLowerCase()) ||
      incident.description?.toLowerCase().includes(search.toLowerCase()) ||
      incident.service?.name?.toLowerCase().includes(search.toLowerCase());
    return matchesSearch &&
      (!status || incident.status === status) &&
      (!severity || incident.severity === severity);
  }), [incidents, search, status, severity]);

  async function createIncident(payload) {
    await api.post("/incidents", payload);
    setShowCreate(false);
    await loadData();
  }

  return (
  <div className="incidents-page">
      <PageHeading
        title="Incident management"
        description="Track, investigate and resolve service disruptions."
        action={<button className="btn btn-primary" onClick={() => setShowCreate(true)}><Plus size={17} /> Create incident</button>}
      />

      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel">
        <div className="filter-toolbar">
          <div className="search-box">
            <Search size={17} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search incidents..." />
          </div>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            <option>Open</option>
            <option>Investigating</option>
            <option>Monitoring</option>
            <option>Resolved</option>
          </select>
          <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
            <option value="">All severities</option>
            <option>Critical</option>
            <option>High</option>
            <option>Medium</option>
            <option>Low</option>
          </select>
          <button
  className="dashboard-refresh"
  onClick={loadData}
  disabled={loading}
  title="Refresh incidents"
>
  <RefreshCw
    size={16}
    className={loading ? "refresh-spinning" : ""}
  />
  {loading ? "Refreshing..." : "Refresh"}
</button>
        </div>
        <div className="table-heading">
          <strong>All incidents</strong>
          <span>{filtered.length} records</span>
        </div>
        {loading ? <LoadingScreen /> : <IncidentTable incidents={filtered} />}
      </div>

      {showCreate && (
        <CreateIncidentModal
          services={services}
          onClose={() => setShowCreate(false)}
          onCreate={createIncident}
        />
      )}
    </div>
);
}

function CreateIncidentModal({ services, onClose, onCreate }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    service: services[0]?._id || "",
    severity: "Medium",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(e) {
  e.preventDefault();

  if (!form.title.trim() || !form.description.trim() || !form.service) {
    setError("Please fill in all required fields.");
    return;
  }

  setLoading(true);
    setError("");
    try {
      await onCreate(form);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div><h3>Create new incident</h3><p>Record a service issue for investigation.</p></div>
          <button className="icon-button" onClick={onClose}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="alert alert-error">{error}</div>}
          <label className="field">Incident title
            <input value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Payment API latency" required />
          </label>
          <label className="field">Description
            <textarea value={form.description} onChange={(e) => update("description", e.target.value)} rows="4" placeholder="Describe the issue and its impact..." required />
          </label>
          <div className="form-two-col">
            <label className="field">Affected service
              <select value={form.service} onChange={(e) => update("service", e.target.value)} required>
                <option value="">Select service</option>
                {services.map((service) => <option key={service._id} value={service._id}>{service.name}</option>)}
              </select>
            </label>
            <label className="field">Severity
              <select value={form.severity} onChange={(e) => update("severity", e.target.value)}>
                <option>Low</option><option>Medium</option><option>High</option><option>Critical</option>
              </select>
            </label>
          </div>
          {!services.length && <div className="alert alert-error">No services are available. Add a service before creating an incident.</div>}
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" disabled={loading || !services.length}>{loading ? "Creating..." : "Create incident"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function IncidentDetailPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comment, setComment] = useState("");
  const [commentLoading, setCommentLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    setError("");
    try {
      const incidentRes = await api.get(`/incidents/${id}`);

setIncident(incidentRes.data.incident);

if (user?.role === "Admin") {
  const userRes = await api.get("/users");
  setUsers(userRes.data.users || []);
} else {
  setUsers([]);
}
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

  async function updateStatus(value) {
    setSaving(true);
    try {
      await api.patch(`/incidents/${id}`, { status: value });
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function assignEngineer(value) {
    setSaving(true);
    try {
      await api.patch(`/incidents/${id}/assign`, { assignedTo: value || null });
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function addComment(e) {
    e.preventDefault();
    if (!comment.trim()) return;
    setCommentLoading(true);
    try {
      await api.post(`/incidents/${id}/comments`, { message: comment });
      setComment("");
      await loadData();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setCommentLoading(false);
    }
  }

  if (loading) return <LoadingScreen />;
  if (error && !incident) return <div className="alert alert-error">{error}<button className="btn btn-secondary" onClick={() => navigate("/incidents")}>Back to incidents</button></div>;
  if (!incident) return <EmptyState title="Incident not found" description="This incident may have been removed." />;

  return (
    <>
      <div className="detail-back">
        <button className="text-button" onClick={() => navigate("/incidents")}>← Back to incidents</button>
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="detail-heading">
        <div>
          <div className="detail-id">INCIDENT #{id.slice(-6).toUpperCase()}</div>
          <h2>{incident.title}</h2>
          <p>{incident.description}</p>
          <div className="detail-badges"><SeverityBadge value={incident.severity} /><StatusBadge value={incident.status} /></div>
        </div>
        <div className="detail-status-control">
          <label className="field">Update status
            <select value={incident.status} disabled={saving} onChange={(e) => updateStatus(e.target.value)}>
              <option>Open</option><option>Investigating</option><option>Monitoring</option><option>Resolved</option>
            </select>
          </label>
        </div>
      </div>

      <div className="detail-grid">
        <div className="detail-main">
          <section className="panel sla-detail-panel">
            <div className="panel-heading">
              <div><h3>Service Level Agreement</h3><p>Response and resolution deadlines based on incident severity</p></div>
              <ShieldCheck size={19} />
            </div>
            <div className="sla-detail-grid">
              <div className="sla-detail-item">
                <div className="sla-detail-top">
                  <strong>First response</strong>
                  <SlaStatusBadge status={incident.sla?.response?.status} />
                </div>
                <div className="sla-detail-countdown">
                  {getSlaCountdown(incident.sla?.response)}
                </div>
                <small>Target: {incident.sla?.response?.targetMinutes ?? "—"} minutes</small>
                <small>Due: {formatDate(incident.sla?.response?.dueAt)}</small>
                <small>Responded: {formatDate(incident.sla?.response?.respondedAt)}</small>
              </div>
              <div className="sla-detail-item">
                <div className="sla-detail-top">
                  <strong>Resolution</strong>
                  <SlaStatusBadge status={incident.sla?.resolution?.status} />
                </div>
                <div className="sla-detail-countdown">
                  {getSlaCountdown(incident.sla?.resolution)}
                </div>
                <small>Target: {incident.sla?.resolution?.targetMinutes ?? "—"} minutes</small>
                <small>Due: {formatDate(incident.sla?.resolution?.dueAt)}</small>
                <small>Resolved: {formatDate(incident.sla?.resolution?.resolvedAt)}</small>
              </div>
            </div>
            <p className="sla-policy-note">
              Default targets: Critical 15m / 4h, High 30m / 8h, Medium 2h / 24h, Low 4h / 72h.
              Changing severity recalculates deadlines from the incident creation time.
            </p>
          </section>

          <section className="panel">
            <div className="panel-heading"><div><h3>Incident information</h3><p>Details and ownership</p></div></div>
            <div className="info-grid">
              <div><small>Affected service</small><strong>{incident.service?.name || "—"}</strong></div>
              <div><small>Created by</small><strong>{incident.createdBy?.name || "—"}</strong></div>
              <div><small>Created at</small><strong>{formatDate(incident.createdAt)}</strong></div>
              <div><small>Last updated</small><strong>{formatDate(incident.updatedAt)}</strong></div>
              <div><small>Resolved at</small><strong>{formatDate(incident.resolvedAt)}</strong></div>
              <div><small>Current assignee</small><strong>{incident.assignedTo?.name || "Unassigned"}</strong></div>
            </div>
            {user?.role === "Admin" && (
  <label className="field assignment-field">
    Assign engineer
    <select
      value={incident.assignedTo?._id || ""}
      disabled={saving}
      onChange={(e) => assignEngineer(e.target.value)}
    >
      <option value="">Unassigned</option>
      {users.map((member) => (
        <option key={member._id} value={member._id}>
          {member.name} ({member.role})
        </option>
      ))}
    </select>
  </label>
)}
          </section>

          <section className="panel">
            <div className="panel-heading"><div><h3>Comments & collaboration</h3><p>Discuss investigation updates</p></div><MessageSquare size={19} /></div>
            <div className="comments-list">
              {(incident.comments || []).length ? incident.comments.map((item, index) => (
                <div className="comment-item" key={item._id || index}>
                  <div className="avatar avatar-small">{item.user?.name?.charAt(0)?.toUpperCase() || "U"}</div>
                  <div><div className="comment-meta"><strong>{item.user?.name || "User"}</strong><small>{formatDate(item.createdAt)}</small></div><p>{item.message}</p></div>
                </div>
              )) : <p className="muted">No comments yet. Start the conversation.</p>}
            </div>
            <form className="comment-form" onSubmit={addComment}>
              <textarea value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write an investigation update..." rows="3" />
              <button className="btn btn-primary" disabled={commentLoading || !comment.trim()}>{commentLoading ? "Sending..." : "Add comment"}</button>
            </form>
          </section>
        </div>

        <div className="detail-side">
          <section className="panel">
            <div className="panel-heading"><div><h3>Activity timeline</h3><p>Incident history</p></div><Clock3 size={18} /></div>
            <div className="timeline">
              {(incident.activityLog || []).slice().reverse().map((item, index) => (
                <div className="timeline-item" key={item._id || index}>
                  <span className="timeline-dot" />
                  <div><strong>{item.action}</strong><p>{item.details}</p><small>{item.user?.name || "User"} · {formatDate(item.createdAt)}</small></div>
                </div>
              ))}
              {!incident.activityLog?.length && <p className="muted">No activity recorded.</p>}
            </div>
          </section>
          <section className="panel rca-shortcut">
            <div className="rca-icon"><FileText size={22} /></div>
            <h3>Root Cause Analysis</h3>
            <p>Document findings, root cause, impact and preventive actions.</p>
            <button className="btn btn-secondary btn-full" onClick={() => navigate(`/incidents/${id}/rca`)}>Open RCA report <ArrowUpRight size={15} /></button>
          </section>
        </div>
      </div>
    </>
  );
}

function RcaPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [incident, setIncident] = useState(null);
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const response = await api.get(`/incidents/${id}`);
        const data = response.data.incident;
        setIncident(data);
        setForm(data.rca || {});
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  async function saveRca(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await api.put(`/incidents/${id}/rca`, {
        summary: form.summary || "",
        rootCause: form.rootCause || "",
        impact: form.impact || "",
        findings: form.findings || "",
        resolution: form.resolution || "",
        preventiveActions: form.preventiveActions || "",
        lessonsLearned: form.lessonsLearned || "",
      });
      setMessage("RCA report saved successfully.");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingScreen />;

  const fields = [
    ["summary", "Incident summary", "Briefly summarize what happened."],
    ["rootCause", "Root cause", "What was the underlying cause of the incident?"],
    ["impact", "Impact assessment", "Describe affected users, services and business impact."],
    ["findings", "Investigation findings", "Record the evidence and findings from the investigation."],
    ["resolution", "Resolution", "Explain how the issue was resolved."],
    ["preventiveActions", "Preventive actions", "What actions will prevent this from happening again?"],
    ["lessonsLearned", "Lessons learned", "What did the team learn from this incident?"],
  ];

  return (
    <>
      <div className="detail-back"><button className="text-button" onClick={() => navigate(`/incidents/${id}`)}>← Back to incident</button></div>
      <PageHeading title="Root Cause Analysis" description={incident?.title || "Document the incident investigation."} />
      <div className="rca-intro panel">
        <div className="rca-icon"><FileText size={23} /></div>
        <div><strong>Post-incident review</strong><p>Capture what happened, why it happened and how recurrence can be prevented.</p></div>
        <Badge type="purple">RCA REPORT</Badge>
      </div>
      <form className="panel rca-form" onSubmit={saveRca}>
        {error && <div className="alert alert-error">{error}</div>}
        {message && <div className="alert alert-success">{message}</div>}
        {fields.map(([key, label, placeholder]) => (
          <label className="field rca-field" key={key}>{label}
            <textarea rows="3" value={form[key] || ""} onChange={(e) => setForm((current) => ({ ...current, [key]: e.target.value }))} placeholder={placeholder} />
          </label>
        ))}
        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={() => navigate(`/incidents/${id}`)}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? "Saving..." : "Save RCA report"}</button>
        </div>
      </form>
    </>
  );
}


function ServicesPage({ user }) {
  const [services, setServices] = useState([]);
  const [monitoring, setMonitoring] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const isAdmin = user?.role === "Admin";
  async function loadServices(showLoader = false) {
  if (showLoader) setLoading(true);
  setRefreshing(true);
  setError("");

  try {
    const response = await api.get("/services/monitoring");

    setMonitoring(response.data);
    setServices(response.data.services || []);
    setLastUpdated(new Date());
  } catch (err) {
    setError(getErrorMessage(err));
  } finally {
    setRefreshing(false);
    if (showLoader) setLoading(false);
  }
}

  useEffect(() => {
    loadServices(true);

    // Refresh the monitoring dashboard every 30 seconds.
    const interval = setInterval(() => {
      loadServices(false);
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  async function changeStatus(serviceId, status) {
    setUpdating(serviceId);
    setError("");
    setMessage("");

    try {
      const response = await api.patch(
        `/services/${serviceId}/status`,
        { status }
      );

      setMessage(
        response.data.incidentGenerated
          ? "Service marked Down. A Critical incident was generated."
          : `Service status updated to ${status}.`
      );

      await loadServices(false);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdating("");
    }
  }

  const operational = services.filter(
    (s) => s.status === "Operational"
  ).length;

  const degraded = services.filter(
    (s) => s.status === "Degraded"
  ).length;

  const down = services.filter(
    (s) => s.status === "Down"
  ).length;

  const maintenance = services.filter(
    (s) => s.status === "Maintenance"
  ).length;

  const monitored = services.filter(
    (s) => s.monitoringEnabled && s.healthCheckUrl
  ).length;

  const health =
    monitoring?.healthPercentage ??
    (services.length
      ? Math.round((operational / services.length) * 100)
      : 0);

  const averageResponse = monitoring?.averageResponseTime ?? 0;
  const averageError = monitoring?.averageErrorRate ?? 0;

  if (loading) return <LoadingScreen />;

  return (
    <>
      <PageHeading
        title="Service health"
        description="Monitor availability, performance and service reliability in real time."
        action={
          <button
  className="btn btn-secondary"
  onClick={() => loadServices(false)}
  disabled={!!updating || refreshing}
>
  <RefreshCw
    size={16}
    className={refreshing ? "refresh-spinning" : ""}
  />
  {refreshing ? "Refreshing..." : "Refresh now"}
</button>
        }
      />

      {error && <div className="alert alert-error">{error}</div>}

      {message && (
        <div className="alert alert-success">
          {message}
          <NavLink to="/incidents" className="inline-link">
            View incidents <ArrowUpRight size={15} />
          </NavLink>
        </div>
      )}

      <div className="monitoring-live-bar">
        <div className="monitoring-live-left">
          <span className="monitoring-live-dot" />
          <div>
            <strong>Automatic monitoring active</strong>
            <small>
              {monitored} of {services.length} services configured for health checks
            </small>
          </div>
        </div>

        <div className="monitoring-live-right">
          <span>
            <RefreshCw size={13} /> Refreshes every 30 seconds
          </span>
          <small>
            Last refreshed: {lastUpdated ? formatDate(lastUpdated) : "—"}
          </small>
        </div>
      </div>

      <div className="monitoring-hero panel">
        <div className="monitoring-hero-content">
          <span className="eyebrow">WORKSPACE HEALTH</span>
          <h2>{health}%</h2>
          <p>Overall service health score</p>

          <div className="uptime-track large-track">
            <span
              style={{
                width: `${Math.min(100, Math.max(0, health))}%`,
              }}
            />
          </div>

          <small>
            {operational} of {services.length} services currently operational
          </small>
        </div>

        <div className="monitoring-hero-icon">
          <Activity size={42} />
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total services"
          value={services.length}
          note="Registered services"
          icon={Server}
          tone="blue"
        />
        <StatCard
          label="Operational"
          value={operational}
          note="Running normally"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Degraded"
          value={degraded}
          note="Performance issues"
          icon={AlertTriangle}
          tone="orange"
        />
        <StatCard
          label="Down"
          value={down}
          note="Requires attention"
          icon={Zap}
          tone="red"
        />
      </div>

      <div className="monitoring-summary-grid">
        <div className="panel monitoring-mini-card">
          <div className="monitoring-mini-heading">
            <span>Average response time</span>
            <Clock3 size={17} />
          </div>
          <strong>{averageResponse} <small>ms</small></strong>
          <p>Across monitored services</p>
        </div>

        <div className="panel monitoring-mini-card">
          <div className="monitoring-mini-heading">
            <span>Average error rate</span>
            <AlertTriangle size={17} />
          </div>
          <strong>{averageError} <small>%</small></strong>
          <p>Recorded service errors</p>
        </div>

        <div className="panel monitoring-mini-card">
          <div className="monitoring-mini-heading">
            <span>Maintenance</span>
            <Settings size={17} />
          </div>
          <strong>{maintenance}</strong>
          <p>Services under maintenance</p>
        </div>
      </div>

      <section className="panel monitoring-section">
        <div className="panel-heading">
          <div>
            <h3>Service performance</h3>
            <p>
              Live health information, response times and recent monitoring activity.
            </p>
          </div>
          <Badge type="blue">LIVE MONITORING</Badge>
        </div>

        <div className="service-cards">
          {services.map((service) => {
            const isMonitored =
              service.monitoringEnabled && !!service.healthCheckUrl;

            const uptime = Math.min(
              100,
              Math.max(0, Number(service.uptime ?? 0))
            );

            const history = (service.monitoringHistory || [])
              .slice(-6)
              .reverse();

            return (
              <div
                className={`panel service-card monitoring-service-card service-status-${(service.status || "unknown").toLowerCase()}`}
                key={service._id}
              >
                <div className="service-card-top">
                  <div className="service-title-area">
                    <div className="service-large-icon">
                      <Server size={21} />
                    </div>
                    <div>
                      <h3>{service.name}</h3>
                      <small>
                        {isMonitored
                          ? "Automatic health checks enabled"
                          : "Automatic monitoring not configured"}
                      </small>
                    </div>
                  </div>

                  <StatusBadge value={service.status} />
                </div>

                <p className="service-description">
                  {service.description || "No service description provided."}
                </p>

                <div className="service-monitoring-state">
                  <span className={isMonitored ? "monitoring-enabled" : "monitoring-disabled"}>
                    <span />
                    {isMonitored ? "Monitoring enabled" : "Monitoring disabled"}
                  </span>
                </div>

                <div className="service-metrics">
                  <div>
                    <small>Uptime</small>
                    <strong>{service.uptime ?? "—"}%</strong>
                  </div>
                  <div>
                    <small>Response time</small>
                    <strong>{service.responseTime ?? "—"} ms</strong>
                  </div>
                  <div>
                    <small>Error rate</small>
                    <strong>{service.errorRate ?? "—"}%</strong>
                  </div>
                </div>

                <div className="uptime-label-row">
                  <small>Recorded uptime</small>
                  <small>{uptime}%</small>
                </div>

                <div className="uptime-track">
                  <span style={{ width: `${uptime}%` }} />
                </div>

                <div className="monitoring-last-check">
                  <Clock3 size={14} />
                  Last checked: {formatDate(service.lastChecked)}
                </div>

                {isMonitored && (
                  <div className="monitoring-endpoint">
                    <small>Health check endpoint</small>
                    <span title={service.healthCheckUrl}>
                      {service.healthCheckUrl}
                    </span>
                  </div>
                )}

                {isAdmin && (
  <div className="monitoring-controls">
    <label className="field">
      Service status
      <select
        value={service.status}
        disabled={updating === service._id || isMonitored}
        onChange={(e) =>
          changeStatus(service._id, e.target.value)
        }
      >
        <option>Operational</option>
        <option>Degraded</option>
        <option>Down</option>
        <option>Maintenance</option>
      </select>
    </label>

    {isMonitored ? (
      <small className="monitoring-control-note">
        Status is updated automatically by health checks.
      </small>
    ) : (
      <small className="monitoring-control-note">
        Manual status control is available.
      </small>
    )}

    {updating === service._id && (
      <small className="muted">Updating service...</small>
    )}
  </div>
)}

                <div className="monitoring-history">
                  <div className="monitoring-history-heading">
                    <strong>Recent monitoring activity</strong>
                    <span>{history.length} records</span>
                  </div>

                  {history.length ? (
                    history.map((entry, index) => (
                      <div
                        className="monitoring-history-row"
                        key={entry._id || index}
                      >
                        <StatusBadge value={entry.status} />
                        <span>{entry.responseTime ?? "—"} ms</span>
                        <small>{formatDate(entry.recordedAt)}</small>
                      </div>
                    ))
                  ) : (
                    <p className="muted">
                      No monitoring history recorded yet.
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          {!services.length && (
            <div className="panel">
              <EmptyState
                icon={Server}
                title="No services registered"
                description="Register services through your backend API to start monitoring them."
              />
            </div>
          )}
        </div>
      </section>
    </>
  );
}

function AnalyticsPage() {
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);
  async function load(showLoader = true) {
  if (showLoader) setLoading(true);
  else setRefreshing(true);

  setError("");

  try {
    const [incidentRes, serviceRes] = await Promise.all([
      api.get("/incidents"),
      api.get("/services"),
    ]);

    setIncidents(incidentRes.data.incidents || []);
    setServices(serviceRes.data.services || []);
  } catch (err) {
    setError(getErrorMessage(err));
  } finally {
    if (showLoader) setLoading(false);
    else setRefreshing(false);
  }
}

  useEffect(() => {
    load();
  }, []);

  const severityData = ["Critical", "High", "Medium", "Low"].map((name) => ({
    name,
    incidents: incidents.filter((i) => i.severity === name).length,
  }));

  const statusData = ["Open", "Investigating", "Monitoring", "Resolved"].map((name) => ({
    name,
    value: incidents.filter((i) => i.status === name).length,
  }));

  const serviceIncidents = services.map((service) => ({
    name: service.name?.replace(" Service", "") || "Service",
    incidents: incidents.filter((i) => i.service?._id === service._id).length,
  }));

  const activeIncidents = incidents.filter((incident) => incident.status !== "Resolved");
  const activeSlaBreaches = activeIncidents.filter((incident) =>
    incident.sla?.response?.status === "Breached" ||
    incident.sla?.resolution?.status === "Breached"
  ).length;
  const activeSlaAtRisk = activeIncidents.filter((incident) =>
    incident.sla?.response?.status === "At Risk" ||
    incident.sla?.resolution?.status === "At Risk"
  ).length;
  const resolvedWithSla = incidents.filter((incident) => incident.status === "Resolved");
  const slaCompliantCount = resolvedWithSla.filter(
    (incident) => incident.sla?.resolution?.status === "Met"
  ).length;
  const slaCompliance = resolvedWithSla.length
    ? Math.round((slaCompliantCount / resolvedWithSla.length) * 100)
    : 0;

  function exportCsv() {
    const headers = [
      "Title", "Service", "Severity", "Status", "Assignee", "Created At",
      "Response SLA", "Response Due At", "Resolution SLA", "Resolution Due At",
    ];
    const rows = incidents.map((i) => [
      i.title,
      i.service?.name || "",
      i.severity,
      i.status,
      i.assignedTo?.name || "",
      i.createdAt || "",
      i.sla?.response?.status || "",
      i.sla?.response?.dueAt || "",
      i.sla?.resolution?.status || "",
      i.sla?.resolution?.dueAt || "",
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "incidentflow-incidents.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (loading) return <LoadingScreen />;

  return (
    <div className="analytics-page">
      <PageHeading
  title="Analytics & reports"
  description="Understand incident patterns and service reliability."
  action={
    <div className="analytics-heading-actions">
      <button
        className="btn btn-secondary"
        onClick={() => load(false)}
        disabled={refreshing}
      >
        <RefreshCw
          size={16}
          className={refreshing ? "refresh-spinning" : ""}
        />
        {refreshing ? "Refreshing..." : "Refresh"}
      </button>

      <button className="btn btn-primary" onClick={exportCsv}>
        <FileText size={16} />
        Export CSV
      </button>
    </div>
  }
/>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="stats-grid">
        <StatCard label="Total incidents" value={incidents.length} note="All recorded incidents" icon={AlertTriangle} tone="blue" />
        <StatCard label="Resolved" value={incidents.filter((i) => i.status === "Resolved").length} note="Resolved incidents" icon={CheckCircle2} tone="green" />
        <StatCard label="Unresolved" value={incidents.filter((i) => i.status !== "Resolved").length} note="Still active" icon={Clock3} tone="orange" />
        <StatCard label="Services tracked" value={services.length} note="Registered services" icon={Server} tone="purple" />
      </div>
      <div className="stats-grid three-stats sla-analytics-grid">
        <StatCard label="Active SLA breaches" value={activeSlaBreaches} note="Active incidents past a deadline" icon={AlertTriangle} tone="red" />
        <StatCard label="At-risk incidents" value={activeSlaAtRisk} note="20% or less SLA time remaining" icon={Clock3} tone="orange" />
        <StatCard label="Resolution compliance" value={`${slaCompliance}%`} note={`${slaCompliantCount} of ${resolvedWithSla.length} resolved incidents met SLA`} icon={ShieldCheck} tone="green" />
      </div>
      <div className="dashboard-grid">
        <section className="panel chart-panel">
          <div className="panel-heading"><div><h3>Incidents by severity</h3><p>Recorded incident count</p></div></div>
          {incidents.length ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={290}>
                <BarChart data={severityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="incidents" name="Incidents" fill="#5267df" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState title="No incident data" description="Incident analytics will appear after incidents are created." />}
        </section>
        <section className="panel chart-panel">
          <div className="panel-heading"><div><h3>Incident status</h3><p>Current workflow distribution</p></div></div>
          {incidents.length ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={290}>
                <PieChart>
                  <Pie data={statusData.filter((d) => d.value > 0)} dataKey="value" nameKey="name" innerRadius={65} outerRadius={100} paddingAngle={4}>
                    {statusData.filter((d) => d.value > 0).map((entry, index) => (
                      <Cell key={entry.name} fill={["#4f46e5", "#9333ea", "#d97706", "#16a34a"][index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : <EmptyState title="No status data" description="Status distribution will appear here." />}
        </section>
      </div>
      <section className="panel analytics-service-panel">
        <div className="panel-heading"><div><h3>Incidents by service</h3><p>Number of recorded incidents for each service</p></div></div>
        {serviceIncidents.length ? (
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={270}>
              <BarChart data={serviceIncidents} margin={{ bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="incidents" fill="#0d9488" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : <EmptyState title="No services found" description="Register services to compare incidents by service." />}
      </section>
      <div className="alert alert-info">SLA compliance is calculated from resolved incidents. Active breach and at-risk counts update from the current incident deadlines. SLA targets are configurable defaults for this project.</div>
    </div>
  );
}


function SettingsPage({ user }) {
  const initials = user?.name?.trim()?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="settings-page">
      <PageHeading
        title="Settings"
        description="Manage your profile and account preferences."
      />

      <div className="settings-grid">
        <section className="panel settings-card settings-profile">
          <div className="settings-user">
            <div className="settings-avatar">{initials}</div>
            <div className="settings-user-info">
              <h3>{user?.name || "User"}</h3>
              <p>{user?.email || "Email not available"}</p>
            </div>
            <span className="settings-status">
              <span /> Active
            </span>
          </div>

          <div className="settings-card-title">
            <h3>Personal information</h3>
            <p>Your registered account details</p>
          </div>

          <div className="settings-details">
            <div>
              <span>Full name</span>
              <strong>{user?.name || "Not available"}</strong>
            </div>
            <div>
              <span>Email address</span>
              <strong>{user?.email || "Not available"}</strong>
            </div>
            <div>
              <span>Account role</span>
              <strong>{user?.role || "Engineer"}</strong>
            </div>
            <div>
              <span>Account ID</span>
              <strong>{user?._id || "Not available"}</strong>
            </div>
          </div>
        </section>

        <div className="settings-right">
          <section className="panel settings-card">
            <div className="settings-card-title">
              <h3>Account security</h3>
              <p>Authentication and account access</p>
            </div>

            <div className="settings-row">
              <div>
                <strong>Login session</strong>
                <span>Your account is authenticated.</span>
              </div>
              <span className="settings-status">
                <span /> Active
              </span>
            </div>

            <div className="settings-row">
              <div>
                <strong>Password management</strong>
                <span>Password updates are not available yet.</span>
              </div>
              <span className="settings-muted">Coming soon</span>
            </div>
          </section>

          <section className="panel settings-card">
            <div className="settings-card-title">
              <h3>Workspace</h3>
              <p>Application information</p>
            </div>

            <div className="settings-row">
              <div>
                <strong>Application</strong>
                <span>IncidentFlow</span>
              </div>
            </div>

            <div className="settings-row">
              <div>
                <strong>Version</strong>
                <span>1.0</span>
              </div>
            </div>

            <div className="settings-row">
              <div>
                <strong>Workspace type</strong>
                <span>Incident Management & Reliability</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [selectedUser, setSelectedUser] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  async function fetchUsers(showLoader = true) {
  if (showLoader) setLoading(true);
  else setRefreshing(true);

  try {
    const response = await api.get("/users");
    setUsers(response.data.users || []);
    setError("");
  } catch (err) {
    setError(err.response?.data?.message || "Unable to load users.");
  } finally {
    if (showLoader) setLoading(false);
    else setRefreshing(false);
  }
}

useEffect(() => {
  fetchUsers();
}, []);
  const filteredUsers = users.filter((user) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      user.name?.toLowerCase().includes(search) ||
      user.email?.toLowerCase().includes(search);

    const matchesRole =
      roleFilter === "All" || user.role === roleFilter;

    return matchesSearch && matchesRole;
  });

  const adminCount = users.filter((user) => user.role === "Admin").length;
  const engineerCount = users.filter((user) => user.role === "Engineer").length;

  return (
    <div className="users-page">
      <PageHeading
  title="User Management"
  description="View and manage registered workspace members."
  action={
    <button
      className="btn btn-secondary"
      onClick={() => fetchUsers(false)}
      disabled={refreshing}
    >
      <RefreshCw
        size={16}
        className={refreshing ? "refresh-spinning" : ""}
      />
      {refreshing ? "Refreshing..." : "Refresh"}
    </button>
  }
/>

      <div className="users-stats">
        <div className="panel users-stat-card">
          <span>Total Users</span>
          <strong>{users.length}</strong>
        </div>

        <div className="panel users-stat-card">
          <span>Administrators</span>
          <strong>{adminCount}</strong>
        </div>

        <div className="panel users-stat-card">
          <span>Engineers</span>
          <strong>{engineerCount}</strong>
        </div>
      </div>

      <section className="panel users-panel">
        <div className="users-toolbar">
          <div>
            <h3>Workspace Members</h3>
            <p>Registered users and their account roles</p>
          </div>

          <div className="users-filters">
            <div className="users-search">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="All">All roles</option>
              <option value="Admin">Admin</option>
              <option value="Engineer">Engineer</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="users-message">Loading users...</div>
        ) : error ? (
          <div className="users-message users-error">{error}</div>
        ) : filteredUsers.length === 0 ? (
          <div className="users-message">No users found.</div>
        ) : (
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Joined</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((member) => (
                  <tr key={member._id}>
                    <td>
                      <div className="users-member">
                        <div className="users-avatar">
                          {member.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <button
  type="button"
  className="users-name-button"
  onClick={() => setSelectedUser(member)}
>
  {member.name}
</button>
                      </div>
                    </td>

                    <td>{member.email}</td>

                    <td>
                      <span className={`users-role ${member.role?.toLowerCase()}`}>
                        {member.role}
                      </span>
                    </td>

                    <td>
                      {member.createdAt
                        ? new Date(member.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
            </section>

      {selectedUser && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="modal users-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <h3>User Details</h3>
                <p>Workspace member information</p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedUser(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="users-detail-profile">
              <div className="users-avatar users-detail-avatar">
                {selectedUser.name?.charAt(0)?.toUpperCase() || "U"}
              </div>

              <div>
                <h3>{selectedUser.name}</h3>
                <span>{selectedUser.email}</span>
              </div>
            </div>

            <div className="users-detail-info">
              <div>
                <span>Account Role</span>
                <strong>{selectedUser.role}</strong>
              </div>

              <div>
                <span>Registration Date</span>
                <strong>
                  {selectedUser.createdAt
                    ? new Date(selectedUser.createdAt).toLocaleDateString()
                    : "—"}
                </strong>
              </div>

              <div>
                <span>User ID</span>
                <strong>{selectedUser._id}</strong>
              </div>
            </div>

            <div className="users-detail-footer">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedUser(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


export default function App() {
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [toast, setToast] = useState(null);

  function showToast(message) {
    setToast({ message, type: "success" });
  }

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const token = localStorage.getItem("incidentflow_token");

    if (!token) {
      setCheckingAuth(false);
      return;
    }

    api.get("/auth/me")
      .then((response) => setUser(response.data.user))
      .catch(() => {
        localStorage.removeItem("incidentflow_token");
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  function logout() {
    localStorage.removeItem("incidentflow_token");
    setUser(null);
    showToast("Logged out successfully!");
  }

  if (checkingAuth) return <LoadingScreen />;

  return (
    <>
      {toast && (
        <div className={`app-toast ${toast.type}`}>
          <span className="toast-check">✓</span>
          <span>{toast.message}</span>
        </div>
      )}

      <Routes>
        <Route
          path="/login"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage onLogin={setUser} showToast={showToast} />
            )
          }
        />

        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/" replace />
            ) : (
              <AuthPage onLogin={setUser} showToast={showToast} />
            )
          }
        />

        <Route
          element={
            user ? (
              <AppLayout user={user} onLogout={logout} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route path="/" element={<Dashboard />} />
          <Route path="/incidents" element={<IncidentsPage />} />

          <Route
            path="/incidents/:id"
            element={<IncidentDetailPage user={user} />}
          />

          <Route path="/incidents/:id/rca" element={<RcaPage />} />
          <Route path="/services" element={<ServicesPage user={user} />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          
          <Route
            path="/users"
            element={
              user?.role === "Admin" ? (
                <UsersPage />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route path="/settings" element={<SettingsPage user={user} />} />
          <Route
  path="/documentation"
  element={<DocumentationPage />}
/>
        </Route>

        <Route
          path="*"
          element={<Navigate to={user ? "/" : "/login"} replace />}
        />
      </Routes>
    </>
  );
}
