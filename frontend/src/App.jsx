
import React, { useEffect, useState } from "react";
import Analytics from "./Analytics";
import CampusLocations from "./CampusLocations";
import "./App.css";

const STORAGE_KEY = "vvce_complaints";
const CAMPUS_PAGE = "Campus Locations & QR Codes";

function App() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("student@vvce.ac.in");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("Student");
  const [page, setPage] = useState("Dashboard");

  const [complaints, setComplaints] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [form, setForm] = useState({
    title: "",
    category: "Electrical",
    department: "Electrical Department",
    location: new URLSearchParams(window.location.search).get("location") || "",
    description: ""
  });

  const [progressText, setProgressText] = useState("");
  const [completionText, setCompletionText] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
  }, [complaints]);

  // ROLE-WISE NAVIGATION
  const navigation = {
    Student: [
      "Dashboard",
      "Raise Complaint",
      "Track Complaints",
      CAMPUS_PAGE
    ],
    Faculty: [
      "Dashboard",
      "Raise Complaint",
      "Track Complaints",
      "Review Complaints",
      CAMPUS_PAGE
    ],
    Volunteer: [
      "Dashboard",
      "Available Work",
      "My Assigned Work",
      "Work Progress Updates",
      "Completed Work",
      CAMPUS_PAGE
    ],
    Admin: [
      "Dashboard",
      "Campus Work Tracking",
      "Location-wise Tracking",
      "Department-wise Tracking",
      "All Complaints",
      "Analytics with Charts",
      CAMPUS_PAGE
    ]
  };

  // LOGIN
  const login = (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      alert("Please enter your email and password.");
      return;
    }

    setUser({ email: email.trim(), role });

    setPage(
      new URLSearchParams(window.location.search).get("location")
        ? "Raise Complaint"
        : "Dashboard"
    );
  };

  const logout = () => {
    setUser(null);
    setPassword("");
    setPage("Dashboard");
  };

  // COMPLAINT FORM
  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const submitComplaint = (e) => {
    e.preventDefault();

    const newComplaint = {
      id: Date.now(),
      ...form,
      submittedBy: user.email,
      submittedRole: user.role,
      volunteer: "",
      status: "Pending",
      createdAt: new Date().toISOString(),
      updates: [],
      completionNote: ""
    };

    setComplaints((prev) => [newComplaint, ...prev]);

    setForm({
      title: "",
      category: "Electrical",
      department: "Electrical Department",
      location: "",
      description: ""
    });

    alert("Complaint submitted successfully!");
    setPage("Track Complaints");
  };

  // VOLUNTEER ACCEPTS WORK
  const acceptWork = (id) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              volunteer: user.email,
              status: "In Progress"
            }
          : c
      )
    );

    alert("Work accepted successfully!");
  };

  // VOLUNTEER ADDS PROGRESS
  const addProgress = (id) => {
    if (!progressText.trim()) {
      alert("Please enter a progress update.");
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              updates: [
                ...(c.updates || []),
                {
                  text: progressText,
                  date: new Date().toLocaleString()
                }
              ]
            }
          : c
      )
    );

    setProgressText("");
    alert("Progress updated!");
  };

  // VOLUNTEER SUBMITS COMPLETION
  const submitCompletion = (id) => {
    if (!completionText.trim()) {
      alert("Please enter a completion note.");
      return;
    }

    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              completionNote: completionText,
              status: "Pending Approval"
            }
          : c
      )
    );

    setCompletionText("");
    alert("Completion submitted for faculty approval!");
  };

  // FACULTY APPROVES OR REJECTS
  const reviewComplaint = (id, approved) => {
    setComplaints((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
              ...c,
              status: approved ? "Resolved" : "In Progress"
            }
          : c
      )
    );

    alert(
      approved
        ? "Complaint marked as resolved."
        : "Complaint sent back to the volunteer."
    );
  };

  // QR LOCATION SELECTION
  const selectLocation = (location) => {
    setForm((prev) => ({ ...prev, location }));
    setPage("Raise Complaint");
  };

  // FILTERED COMPLAINTS
  const myComplaints = complaints.filter(
    (c) => c.submittedBy === user?.email
  );

  const availableComplaints = complaints.filter(
    (c) => !c.volunteer && c.status === "Pending"
  );

  const volunteerComplaints = complaints.filter(
    (c) => c.volunteer === user?.email
  );

  const pendingApproval = complaints.filter(
    (c) => c.status === "Pending Approval"
  );

  const completedWork = volunteerComplaints.filter(
    (c) =>
      c.status === "Pending Approval" ||
      c.status === "Resolved"
  );

  const countStatus = (status, data = complaints) =>
    data.filter((c) => c.status === status).length;

  const recentComplaints = [...complaints].slice(0, 5);

  // GROUP COMPLAINTS BY LOCATION OR DEPARTMENT
  const groupComplaints = (field) => {
    return complaints.reduce((groups, complaint) => {
      const key = complaint[field] || "Not specified";

      if (!groups[key]) {
        groups[key] = [];
      }

      groups[key].push(complaint);
      return groups;
    }, {});
  };

  // COMPLAINT CARD
  const renderComplaint = (c) => (
    <div className="complaint-card" key={c.id}>
      <div className="complaint-header">
        <div>
          <h3>{c.title}</h3>
          <p>Complaint ID: {c.id}</p>
        </div>

        <span className={`status-badge ${c.status.replaceAll(" ", "-")}`}>
          {c.status}
        </span>
      </div>

      <p><strong>Category:</strong> {c.category}</p>
      <p><strong>Department:</strong> {c.department}</p>
      <p><strong>Location:</strong> {c.location}</p>
      <p><strong>Description:</strong> {c.description}</p>
      <p><strong>Submitted by:</strong> {c.submittedBy}</p>
      <p><strong>Volunteer:</strong> {c.volunteer || "Not assigned"}</p>

      {c.updates?.length > 0 && (
        <div className="progress-box">
          <strong>Progress Updates</strong>
          {c.updates.map((u, index) => (
            <p key={index}>
              {u.text} <small>({u.date})</small>
            </p>
          ))}
        </div>
      )}

      {c.completionNote && (
        <p>
          <strong>Volunteer Completion Note:</strong> {c.completionNote}
        </p>
      )}

      {user.role === "Volunteer" &&
        c.volunteer === user.email &&
        c.status === "In Progress" && (
          <div className="progress-box">
            <input
              placeholder="Enter work progress"
              value={progressText}
              onChange={(e) => setProgressText(e.target.value)}
            />

            <button onClick={() => addProgress(c.id)}>
              Update Progress
            </button>

            <input
              placeholder="Enter completion note"
              value={completionText}
              onChange={(e) => setCompletionText(e.target.value)}
            />

            <button onClick={() => submitCompletion(c.id)}>
              Submit Completion
            </button>
          </div>
        )}

      {user.role === "Faculty" && c.status === "Pending Approval" && (
        <div className="complaint-actions">
          <button onClick={() => reviewComplaint(c.id, true)}>
            Approve and Resolve
          </button>

          <button onClick={() => reviewComplaint(c.id, false)}>
            Reject Completion
          </button>
        </div>
      )}
    </div>
  );

  // REUSABLE STAT CARD
  const statCard = (heading, value) => (
    <div className="stat-card" key={heading}>
      <h3>{heading}</h3>
      <h1>{value}</h1>
    </div>
  );

  // LOGIN PAGE
  if (!user) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1>VVCE SmartCampus 360</h1>

          <p className="login-subtitle">
            Campus Complaint Management System
          </p>

          <form onSubmit={login}>
            <div className="form-group">
              <label>Email ID</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label>Select Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option>Student</option>
                <option>Faculty</option>
                <option>Volunteer</option>
                <option>Admin</option>
              </select>
            </div>

            <button type="submit" className="login-button">
              Login
            </button>
          </form>

          <p className="login-subtitle">
            Demo login: use any valid email and any password.
          </p>
        </div>
      </div>
    );
  }

  // MAIN APPLICATION
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>SmartCampus 360</h2>
        <p className="sidebar-role">{user.role} Portal</p>

        <nav>
          {navigation[user.role].map((item) => (
            <button
              key={item}
              className={page === item ? "active" : ""}
              onClick={() => setPage(item)}
            >
              {item}
            </button>
          ))}
        </nav>

        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h2>{page}</h2>
            <p>Welcome, {user.email}</p>
          </div>
          <span>{user.role}</span>
        </header>

        {/* ROLE-WISE DASHBOARDS */}
        {page === "Dashboard" && (
          <>
            <div className="stats-grid">
              {user.role === "Student" && (
                <>
                  {statCard("Total Complaints Submitted", myComplaints.length)}
                  {statCard("Pending Complaints", countStatus("Pending", myComplaints))}
                  {statCard("In Progress Complaints", countStatus("In Progress", myComplaints))}
                  {statCard("Resolved Complaints", countStatus("Resolved", myComplaints))}
                </>
              )}

              {user.role === "Faculty" && (
                <>
                  {statCard("Total Complaints", complaints.length)}
                  {statCard("Pending Complaints", countStatus("Pending"))}
                  {statCard("In Progress Complaints", countStatus("In Progress"))}
                  {statCard("Complaints Awaiting Approval", pendingApproval.length)}
                  {statCard("Resolved Complaints", countStatus("Resolved"))}
                </>
              )}

              {user.role === "Volunteer" && (
                <>
                  {statCard("Available Tasks", availableComplaints.length)}
                  {statCard("Accepted Tasks", volunteerComplaints.length)}
                  {statCard("Work In Progress", countStatus("In Progress", volunteerComplaints))}
                  {statCard("Pending Approval", countStatus("Pending Approval", volunteerComplaints))}
                  {statCard("Completed Tasks", countStatus("Resolved", volunteerComplaints))}
                </>
              )}

              {user.role === "Admin" && (
                <>
                  {statCard("Total Campus Complaints", complaints.length)}
                  {statCard("Pending Complaints", countStatus("Pending"))}
                  {statCard("In Progress Complaints", countStatus("In Progress"))}
                  {statCard("Resolved Complaints", countStatus("Resolved"))}
                  {statCard("Pending Approval", pendingApproval.length)}
                </>
              )}
            </div>

            {user.role === "Admin" && (
              <div className="content-card">
                <h2>Department Performance</h2>

                {Object.entries(groupComplaints("department")).length ? (
                  Object.entries(groupComplaints("department")).map(([name, items]) => (
                    <p key={name}>
                      <strong>{name}:</strong> {items.length} complaints
                      {" | "}Resolved: {countStatus("Resolved", items)}
                      {" | "}Pending: {countStatus("Pending", items)}
                    </p>
                  ))
                ) : (
                  <p className="empty-state">No department data available.</p>
                )}
              </div>
            )}

            <div className="content-card">
              <h2>
                {user.role === "Student"
                  ? "Recent Complaint Updates"
                  : user.role === "Faculty"
                  ? "Recent Complaint Activity"
                  : user.role === "Admin"
                  ? "Recent Campus Activities"
                  : "My Recent Work"}
              </h2>

              {recentComplaints.filter((c) =>
                user.role === "Student"
                  ? c.submittedBy === user.email
                  : user.role === "Volunteer"
                  ? c.volunteer === user.email
                  : true
              ).length ? (
                recentComplaints
                  .filter((c) =>
                    user.role === "Student"
                      ? c.submittedBy === user.email
                      : user.role === "Volunteer"
                      ? c.volunteer === user.email
                      : true
                  )
                  .map(renderComplaint)
              ) : (
                <p className="empty-state">No recent activities available.</p>
              )}
            </div>

            {user.role !== "Admin" && (
              <div className="content-card">
                <h2>Quick Actions</h2>
                <div className="quick-actions">
                  {user.role === "Student" && (
                    <>
                      <button onClick={() => setPage("Raise Complaint")}>
                        Raise Complaint
                      </button>
                      <button onClick={() => setPage("Track Complaints")}>
                        Track Complaints
                      </button>
                    </>
                  )}

                  {user.role === "Faculty" && (
                    <>
                      <button onClick={() => setPage("Raise Complaint")}>
                        Raise Complaint
                      </button>
                      <button onClick={() => setPage("Review Complaints")}>
                        Review Complaints
                      </button>
                    </>
                  )}

                  {user.role === "Volunteer" && (
                    <>
                      <button onClick={() => setPage("Available Work")}>
                        Available Work
                      </button>
                      <button onClick={() => setPage("My Assigned Work")}>
                        My Assigned Work
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* RAISE COMPLAINT */}
        {page === "Raise Complaint" && (
          <div className="content-card">
            <h2>Raise a New Complaint</h2>

            <form onSubmit={submitComplaint}>
              <div className="form-group">
                <label>Complaint Title</label>
                <input
                  name="title"
                  value={form.title}
                  onChange={updateForm}
                  placeholder="Enter complaint title"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  name="category"
                  value={form.category}
                  onChange={updateForm}
                >
                  <option>Electrical</option>
                  <option>Classroom</option>
                  <option>Laboratory</option>
                  <option>Wi-Fi / Internet</option>
                  <option>Cleanliness</option>
                  <option>Water Supply</option>
                  <option>Furniture</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="form-group">
                <label>Department</label>
                <select
                  name="department"
                  value={form.department}
                  onChange={updateForm}
                >
                  <option>Electrical Department</option>
                  <option>Computer Science Department</option>
                  <option>Mechanical Department</option>
                  <option>Civil Department</option>
                  <option>Housekeeping</option>
                  <option>IT Support</option>
                  <option>Administration</option>
                </select>
              </div>

              <div className="form-group">
                <label>Campus Location</label>
                <input
                  name="location"
                  value={form.location}
                  onChange={updateForm}
                  placeholder="Enter building / room"
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateForm}
                  placeholder="Describe the issue"
                  required
                />
              </div>

              <button type="submit">Submit Complaint</button>
            </form>
          </div>
        )}

        {/* STUDENT AND FACULTY TRACKING */}
        {page === "Track Complaints" && (
          <div className="content-card">
            <h2>My Complaints</h2>

            {myComplaints.length ? (
              myComplaints.map(renderComplaint)
            ) : (
              <p className="empty-state">
                You have not submitted any complaints yet.
              </p>
            )}
          </div>
        )}

        {/* VOLUNTEER AVAILABLE WORK */}
        {page === "Available Work" && (
          <div className="content-card">
            <h2>Available Complaints</h2>

            {availableComplaints.length ? (
              availableComplaints.map((c) => (
                <div key={c.id}>
                  {renderComplaint(c)}
                  <button onClick={() => acceptWork(c.id)}>
                    Accept Work
                  </button>
                </div>
              ))
            ) : (
              <p className="empty-state">No available work right now.</p>
            )}
          </div>
        )}

        {/* VOLUNTEER ASSIGNED WORK */}
        {page === "My Assigned Work" && (
          <div className="content-card">
            <h2>My Assigned Work</h2>

            {volunteerComplaints.length ? (
              volunteerComplaints.map(renderComplaint)
            ) : (
              <p className="empty-state">
                You have not accepted any work yet.
              </p>
            )}
          </div>
        )}

        {/* VOLUNTEER PROGRESS UPDATES */}
        {page === "Work Progress Updates" && (
          <div className="content-card">
            <h2>Work Progress Updates</h2>

            {volunteerComplaints.length ? (
              volunteerComplaints.map(renderComplaint)
            ) : (
              <p className="empty-state">
                No assigned work or progress updates yet.
              </p>
            )}
          </div>
        )}

        {/* VOLUNTEER COMPLETED WORK */}
        {page === "Completed Work" && (
          <div className="content-card">
            <h2>Completed Work</h2>
            <p className="empty-state">
              Work submitted for faculty approval and resolved work are shown here.
            </p>

            {completedWork.length ? (
              completedWork.map(renderComplaint)
            ) : (
              <p className="empty-state">No completed work available.</p>
            )}
          </div>
        )}

        {/* FACULTY REVIEW */}
        {page === "Review Complaints" && (
          <div className="content-card">
            <h2>Complaints Awaiting Approval</h2>

            {pendingApproval.length ? (
              pendingApproval.map(renderComplaint)
            ) : (
              <p className="empty-state">
                No complaints are waiting for approval.
              </p>
            )}
          </div>
        )}

        {/* ADMIN CAMPUS WORK TRACKING */}
        {page === "Campus Work Tracking" && (
          <div className="content-card">
            <h2>Campus Work Tracking</h2>

            <div className="stats-grid">
              {statCard("Total Work", complaints.length)}
              {statCard("Unassigned Work", availableComplaints.length)}
              {statCard("In Progress", countStatus("In Progress"))}
              {statCard("Pending Approval", pendingApproval.length)}
              {statCard("Resolved", countStatus("Resolved"))}
            </div>

            {complaints.length ? (
              complaints.map(renderComplaint)
            ) : (
              <p className="empty-state">No campus work available.</p>
            )}
          </div>
        )}

        {/* ADMIN LOCATION-WISE TRACKING */}
        {page === "Location-wise Tracking" && (
          <div className="content-card">
            <h2>Location-wise Complaint Tracking</h2>

            {Object.entries(groupComplaints("location")).length ? (
              Object.entries(groupComplaints("location")).map(([name, items]) => (
                <div className="content-card" key={name}>
                  <h3>{name}</h3>
                  <p>Total Complaints: {items.length}</p>
                  <p>Pending: {countStatus("Pending", items)}</p>
                  <p>In Progress: {countStatus("In Progress", items)}</p>
                  <p>Resolved: {countStatus("Resolved", items)}</p>
                  {items.map(renderComplaint)}
                </div>
              ))
            ) : (
              <p className="empty-state">No location data available.</p>
            )}
          </div>
        )}

        {/* ADMIN DEPARTMENT-WISE TRACKING */}
        {page === "Department-wise Tracking" && (
          <div className="content-card">
            <h2>Department-wise Complaint Tracking</h2>

            {Object.entries(groupComplaints("department")).length ? (
              Object.entries(groupComplaints("department")).map(([name, items]) => (
                <div className="content-card" key={name}>
                  <h3>{name}</h3>
                  <p>Total Complaints: {items.length}</p>
                  <p>Pending: {countStatus("Pending", items)}</p>
                  <p>In Progress: {countStatus("In Progress", items)}</p>
                  <p>Pending Approval: {countStatus("Pending Approval", items)}</p>
                  <p>Resolved: {countStatus("Resolved", items)}</p>
                  {items.map(renderComplaint)}
                </div>
              ))
            ) : (
              <p className="empty-state">No department data available.</p>
            )}
          </div>
        )}

        {/* ADMIN ALL COMPLAINTS */}
        {page === "All Complaints" && (
          <div className="content-card">
            <h2>All Campus Complaints</h2>

            {complaints.length ? (
              complaints.map(renderComplaint)
            ) : (
              <p className="empty-state">No complaints available.</p>
            )}
          </div>
        )}

        {/* ADMIN ANALYTICS */}
        {page === "Analytics with Charts" && (
          <Analytics complaints={complaints} />
        )}

        {/* CAMPUS LOCATIONS AND QR CODES */}
        {page === CAMPUS_PAGE && (
          <CampusLocations onSelectLocation={selectLocation} />
        )}
      </main>
    </div>
  );
}

export default App;
