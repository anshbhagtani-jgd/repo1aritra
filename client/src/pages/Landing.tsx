import { useNavigate } from "react-router-dom";

const STORY = [
  { n: "01", label: "Which cohort are you?", note: "4 plans" },
  { n: "02", label: "What do you already know?", note: "Diagnostic" },
  { n: "03", label: "Your personalised phases", note: "11 phases" },
  { n: "04", label: "Learn the artifact", note: "75 templates" },
  { n: "05", label: "Use the approved template", note: "PM Toolkit" },
  { n: "06", label: "Ask Aritra", note: "AI assistant" },
  { n: "07", label: "Certify and validate", note: "42 credentials" },
];

const STATS = [
  ["75", "PM artifacts"],
  ["11", "Delivery phases"],
  ["4", "Cohort plans"],
  ["42", "Certifications"],
];

export function Landing() {
  const nav = useNavigate();
  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(115% 85% at 76% 4%, oklch(0.32 0.055 198) 0%, oklch(0.205 0.028 214) 46%, oklch(0.155 0.016 222) 100%)",
        color: "oklch(0.97 0.004 200)",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(oklch(1 0 0 / .04) 1px,transparent 1px),linear-gradient(90deg,oklch(1 0 0 / .04) 1px,transparent 1px)",
          backgroundSize: "64px 64px",
          WebkitMaskImage: "radial-gradient(78% 68% at 52% 16%,#000 0%,transparent 84%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -180,
          right: -120,
          width: 620,
          height: 620,
          borderRadius: 999,
          background: "radial-gradient(circle at 40% 40%, oklch(0.62 0.13 190 / .35), transparent 62%)",
          filter: "blur(20px)",
        }}
      />

      <div style={{ position: "relative", maxWidth: 1340, margin: "0 auto", padding: "26px 40px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div
            style={{
              width: 20,
              height: 20,
              transform: "rotate(45deg)",
              borderRadius: 5,
              background: "linear-gradient(140deg,oklch(0.80 0.13 188),oklch(0.48 0.12 198))",
              boxShadow: "0 8px 22px -8px oklch(0.65 0.13 190)",
            }}
          />
          <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.1 }}>
            <span style={{ fontSize: 16, fontWeight: 600, letterSpacing: ".34em" }}>ARITRA</span>
            <span style={{ fontSize: 9, letterSpacing: ".16em", textTransform: "uppercase", color: "oklch(1 0 0 / .42)", marginTop: 3 }}>
              by Celebal Technologies
            </span>
          </span>
        </div>
        <button
          onClick={() => nav("/auth")}
          style={{
            border: "1px solid oklch(1 0 0 / .2)",
            background: "oklch(1 0 0 / .07)",
            color: "#fff",
            padding: "10px 17px",
            borderRadius: 10,
            fontSize: 13.5,
            backdropFilter: "blur(10px)",
          }}
        >
          Sign in
        </button>
      </div>

      <div
        style={{
          position: "relative",
          maxWidth: 1340,
          margin: "0 auto",
          padding: "40px 40px 90px",
          display: "grid",
          gridTemplateColumns: "minmax(400px,1.05fr) minmax(360px,.95fr)",
          gap: 60,
          alignItems: "center",
        }}
        className="scale-in"
      >
        <div>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 9,
              padding: "6px 14px 6px 9px",
              border: "1px solid oklch(1 0 0 / .17)",
              borderRadius: 999,
              fontSize: 11.5,
              letterSpacing: ".09em",
              textTransform: "uppercase",
              color: "oklch(0.84 0.02 195)",
              marginBottom: 30,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: 99, background: "oklch(0.78 0.14 188)" }} />
            Internal capability platform
          </div>
          <h1 style={{ fontSize: 72, lineHeight: 0.96, letterSpacing: "-.035em", fontWeight: 600, margin: "0 0 6px" }}>ARITRA</h1>
          <div style={{ fontSize: 13, letterSpacing: ".22em", textTransform: "uppercase", color: "oklch(1 0 0 / .38)", marginBottom: 24 }}>
            by Celebal Technologies
          </div>
          <p className="serif" style={{ fontSize: 27, lineHeight: 1.28, fontWeight: 300, margin: "0 0 20px", color: "oklch(0.93 0.008 200)", maxWidth: "19ch" }}>
            Your personalized PM enablement journey.
          </p>
          <p style={{ fontSize: 16, lineHeight: 1.65, color: "oklch(0.78 0.012 208)", maxWidth: "46ch", margin: "0 0 38px" }}>
            Learn what you need. Skip what you know. Practice what matters. Prove what you can do.
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
            <button
              onClick={() => nav("/auth")}
              style={{
                background: "linear-gradient(160deg,oklch(0.80 0.12 188),oklch(0.60 0.13 194))",
                color: "oklch(0.17 0.03 210)",
                border: 0,
                padding: "15px 26px",
                borderRadius: 12,
                fontSize: 15,
                fontWeight: 600,
                boxShadow: "0 12px 30px -12px oklch(0.70 0.13 190)",
              }}
            >
              Start My Journey →
            </button>
          </div>
          <div style={{ display: "flex", gap: 34, marginTop: 52, paddingTop: 26, borderTop: "1px solid oklch(1 0 0 / .1)" }}>
            {STATS.map(([n, l]) => (
              <div key={l}>
                <div style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-.02em" }}>{n}</div>
                <div style={{ fontSize: 12, color: "oklch(0.72 0.012 208)", marginTop: 3 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ perspective: 1600 }}>
          <div
            style={{
              background: "oklch(0.22 0.02 215 / .66)",
              backdropFilter: "blur(22px)",
              border: "1px solid oklch(1 0 0 / .14)",
              borderRadius: 20,
              padding: 26,
              boxShadow: "0 40px 90px -30px oklch(0 0 0 / .7)",
            }}
          >
            <div style={{ fontSize: 11, letterSpacing: ".14em", textTransform: "uppercase", color: "oklch(0.72 0.02 195)", marginBottom: 18 }}>
              The Aritra model
            </div>
            <div style={{ display: "grid", gap: 9 }}>
              {STORY.map((step) => (
                <div
                  key={step.n}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 13,
                    padding: "11px 14px",
                    borderRadius: 11,
                    background: "oklch(1 0 0 / .05)",
                    border: "1px solid oklch(1 0 0 / .07)",
                  }}
                >
                  <span className="mono" style={{ fontSize: 11, color: "oklch(0.70 0.09 190)", width: 18 }}>
                    {step.n}
                  </span>
                  <span style={{ fontSize: 14, color: "oklch(0.94 0.006 200)", flex: 1 }}>{step.label}</span>
                  <span style={{ fontSize: 11.5, color: "oklch(0.66 0.014 205)" }}>{step.note}</span>
                </div>
              ))}
            </div>
          </div>
          <div
            style={{
              transform: "translateY(-22px) translateX(28px)",
              marginBottom: -22,
              background: "oklch(0.24 0.02 212 / .82)",
              backdropFilter: "blur(22px)",
              border: "1px solid oklch(1 0 0 / .14)",
              borderRadius: 16,
              padding: "18px 20px",
              boxShadow: "0 30px 60px -24px oklch(0 0 0 / .8)",
              maxWidth: 330,
              marginLeft: "auto",
            }}
          >
            <div style={{ fontSize: 12, color: "oklch(0.74 0.02 195)", marginBottom: 8 }}>Personalization engine</div>
            <div style={{ fontSize: 14.5, lineHeight: 1.5, color: "oklch(0.95 0.005 200)" }}>
              Diagnostic-tuned phases · gaps prioritised · skips recorded
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
