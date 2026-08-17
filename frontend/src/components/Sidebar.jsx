import React from "react";
import {
  ShieldCheck,
  Cpu,
  LayoutDashboard,
  Database,
  BarChart3,
  Activity,
  TrendingUp,
  Sparkles,
  X
} from "lucide-react";

export default function Sidebar({ activeSection, setActiveSection, isHealthy, isOpen, setIsOpen }) {
  const navGroups = [
    {
      groupLabel: "OVERVIEW",
      items: [
        { id: "section-overview", label: "Overview", icon: LayoutDashboard }
      ]
    },
    {
      groupLabel: "DATASET",
      items: [
        { id: "section-dataset", label: "Dataset Analysis", icon: Database }
      ]
    },
    {
      groupLabel: "MODEL",
      items: [
        { id: "section-performance", label: "Performance", icon: BarChart3 },
        { id: "section-importance", label: "Feature Importance", icon: TrendingUp }
      ]
    },
    {
      groupLabel: "MONITORING",
      items: [
        { id: "section-drift", label: "Drift Detection", icon: Activity }
      ]
    },
    {
      groupLabel: "EXPLAINABILITY",
      items: [
        { id: "section-explainability", label: "SHAP Analysis", icon: Sparkles }
      ]
    }
  ];

  const handleNavClick = (id) => {
    setActiveSection(id);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    if (window.innerWidth <= 992) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(4px)",
            zIndex: 40
          }}
        />
      )}

      <aside
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: "var(--sidebar-width)",
          background: "var(--bg-dark-secondary)",
          borderRight: "1px solid var(--border-card)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "20px 14px",
          zIndex: 50,
          transition: "transform 0.25s ease",
          transform: window.innerWidth <= 992 && !isOpen ? "translateX(-100%)" : "translateX(0)"
        }}
      >
        <div>
          {/* Top Logo */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px", padding: "0 8px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={{
                background: "linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(6, 182, 212, 0.2))",
                border: "1px solid var(--border-glow)",
                padding: "8px",
                borderRadius: "8px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 0 15px rgba(139, 92, 246, 0.2)"
              }}>
                <Cpu size={20} color="var(--accent-violet-light)" />
              </div>
              <div>
                <div style={{ fontFamily: "var(--font-heading)", fontWeight: "800", fontSize: "13px", letterSpacing: "0.06em", color: "#f8fafc", lineHeight: "1.1" }}>
                  ML RELIABILITY
                </div>
                <div style={{ fontFamily: "var(--font-heading)", fontWeight: "700", fontSize: "11px", letterSpacing: "0.12em", color: "var(--accent-cyan)", marginTop: "2px" }}>
                  CENTER
                </div>
              </div>
            </div>

            {window.innerWidth <= 992 && (
              <button
                onClick={() => setIsOpen(false)}
                style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Grouped Navigation */}
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            {navGroups.map((group) => (
              <div key={group.groupLabel}>
                <div className="cmd-section-label" style={{ paddingLeft: "10px", fontSize: "10px" }}>
                  {group.groupLabel}
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeSection === item.id;

                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNavClick(item.id)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          width: "100%",
                          padding: "8px 10px",
                          borderRadius: "var(--radius-sm)",
                          border: "none",
                          background: isActive
                            ? "linear-gradient(90deg, rgba(139, 92, 246, 0.18) 0%, rgba(139, 92, 246, 0.04) 100%)"
                            : "transparent",
                          color: isActive ? "var(--text-main)" : "var(--text-muted)",
                          fontFamily: "var(--font-heading)",
                          fontWeight: isActive ? "600" : "500",
                          fontSize: "12px",
                          textAlign: "left",
                          cursor: "pointer",
                          transition: "all 0.15s ease",
                          borderLeft: isActive ? "3px solid var(--accent-violet)" : "3px solid transparent"
                        }}
                      >
                        <Icon size={16} color={isActive ? "var(--accent-cyan)" : "var(--text-dim)"} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom System Status */}
        <div style={{
          padding: "12px",
          background: "var(--bg-card)",
          borderRadius: "var(--radius-sm)",
          border: "1px solid var(--border-card)"
        }}>
          <div className="cmd-section-label" style={{ fontSize: "9px", marginBottom: "6px" }}>
            SYSTEM STATUS
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "11px", fontWeight: "700" }}>
            {isHealthy ? (
              <>
                <span className="pulse-dot pulse-dot-emerald" />
                <span style={{ color: "var(--status-emerald)", letterSpacing: "0.04em" }}>API ONLINE</span>
              </>
            ) : (
              <>
                <span className="pulse-dot pulse-dot-red" />
                <span style={{ color: "var(--status-red)", letterSpacing: "0.04em" }}>API OFFLINE</span>
              </>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
