import React, { useState } from 'react';
import axios from 'axios';

// Helper Loader Spinner
function Loader({ text }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 500, color: "#2563eb" }}>
      <span className="loader" style={{
        width: 18, height: 18, border: "3px solid #97caff", borderTop: "3px solid #2563eb",
        borderRadius: "50%", animation: "spin 1s linear infinite", marginRight: 7
      }}>
      </span>
      {text}
      <style>
        {`@keyframes spin { 0% { transform: rotate(0deg);} 100% {transform: rotate(360deg);} }`}
      </style>
    </div>
  );
}

function App() {
  const [results, setResults] = useState([]);
  const [jobDesc, setJobDesc] = useState('');
  const [uploadState, setUploadState] = useState({ msg: '', loading: false });
  const [matching, setMatching] = useState(false);

  // Handle resume uploads
  const handleUpload = async (e) => {
    setUploadState({ msg: '', loading: true });
    const formData = new FormData();
    for (let file of e.target.files) {
      formData.append('resumes', file);
    }
    try {
      await axios.post('http://localhost:5000/upload', formData);
      setUploadState({ msg: 'Resumes uploaded! Ready to analyze candidates.', loading: false });
    } catch {
      setUploadState({ msg: 'Upload failed. Please try again.', loading: false });
    }
  };

  // Handle match
  const handleMatch = async () => {
    setMatching(true);
    setResults([]);
    try {
      const res = await axios.post('http://localhost:5000/match', { job_desc: jobDesc });
      setResults(res.data);
    } catch {
      setResults([]);
    }
    setMatching(false);
  };

  // UI Section
  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(120deg, #eaf4fb 20%, #e9eeff 100%)",
      fontFamily: "'Inter', 'Arial', sans-serif",
      padding: 0,
      margin: 0,
    }}>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "40px 16px" }}>
        {/* Header */}
        <header style={{
          background: "#174198",
          borderRadius: 18,
          boxShadow: "0 6px 36px rgba(36,76,183,0.13)",
          color: "#fff",
          padding: "24px 0",
          marginBottom: 38,
          textAlign: "center"
        }}>
          <h1 style={{ fontWeight: 900, letterSpacing: 1, marginBottom: 5 }}>TalentMatch Pro</h1>
          <p style={{ opacity: 0.92, fontSize: 18, marginBottom: 0 }}>
            Accelerate your hiring process — upload CVs and discover perfect candidates with AI.
          </p>
        </header>

        {/* Upload & Match Section */}
        <section style={{
          background: "#fff",
          borderRadius: 14,
          boxShadow: "0 2px 22px rgba(39, 51, 152, 0.07)",
          padding: 36,
          marginBottom: 40,
        }}>
          {/* Resume Upload */}
          <form>
            <label style={{
              fontWeight: "bold",
              fontSize: 16,
              marginBottom: 8,
              display: "block",
            }}>
              Upload Candidate Resumes (.pdf)
            </label>
            <input
              type="file"
              multiple
              accept="application/pdf"
              onChange={handleUpload}
              disabled={uploadState.loading}
              style={{ marginBottom: 10, fontSize: 16, border: "1px solid #B9C3DA", padding: 6, borderRadius: 8 }}
              title="Select one or more resumes in PDF format"
            />
            {uploadState.loading && <Loader text="Uploading..." />}
            {!uploadState.loading && uploadState.msg && (
              <div style={{
                color: uploadState.msg.startsWith('Upload') ? "#cc2730" : "#2563eb",
                fontWeight: 600, marginTop: 6
              }}>
                {uploadState.msg}
              </div>
            )}
          </form>

          {/* Job Description */}
          <div style={{ margin: "24px 0 16px" }}>
            <label style={{
              fontWeight: 700,
              fontSize: 16,
              display: "block",
              marginBottom: 8
            }}>
              Job Description <span style={{
                color: "#888", fontSize: 13,
                fontWeight: 400, marginLeft: 6
              }}>Paste role requirements</span>
            </label>
            <textarea
              rows={4}
              value={jobDesc}
              onChange={e => setJobDesc(e.target.value)}
              placeholder="Paste or type job description, skills, qualifications, and experience requirements here."
              style={{
                width: "100%", padding: 12,
                border: "1.5px solid #B2BCDA",
                borderRadius: 8, fontSize: 15,
                background: "#f5f9fe", minHeight: 70
              }}
              disabled={uploadState.loading}
            />
          </div>

          <button
            type="button"
            onClick={handleMatch}
            disabled={!jobDesc || matching || uploadState.loading}
            style={{
              width: "100%",
              padding: "13px 0",
              background: !jobDesc || matching || uploadState.loading ? "#b0c5f3" : "#2563eb",
              color: "#fff",
              border: "none",
              borderRadius: 9,
              fontWeight: 700,
              fontSize: 18,
              boxShadow: !jobDesc || matching ? "none" : "0 2px 10px #e0ecff",
              cursor: !jobDesc || matching || uploadState.loading ? "not-allowed" : "pointer",
              transition: "background .22s",
              marginTop: 10
            }}
            title="Analyze resumes against the job description"
          >
            {matching ? <Loader text="Matching Candidates..." /> : "Find Top MATCHES"}
          </button>
        </section>

        {/* Candidate Results */}
        <section>
          <h2 style={{ color: "#174198", fontSize: 25, marginBottom: 20, textAlign: "left" }}>
            Candidate Recommendations
          </h2>
          <div style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 28,
            justifyContent: results.length ? 'flex-start' : 'center'
          }}>
            {results.length ? results.map(r => (
              <div key={r.id} style={{
                background: "#f6fafd",
                borderRadius: 12,
                boxShadow: "0 1px 7px #ddeaffb0",
                padding: "19px 25px",
                minWidth: 320,
                maxWidth: 340,
                flexGrow: 1,
                borderLeft: r.score > 0 ? "6px solid #2563eb" : "6px solid #e5e8ee",
                transition: "border .16s"
              }}>
                <div style={{ fontSize: 17, fontWeight: 700, color: "#174198", marginBottom: 8 }}>{r.filename}</div>
                <div style={{ fontSize: 15, color: "#274789", marginBottom: 3 }}>
                  <b>Score:</b> <span style={{
                    color: r.score > 0 ? "#2563eb" : "#cc2730", fontWeight: 700
                  }}>{r.score}</span>
                </div>
                <div style={{ fontSize: 14, marginBottom: 5 }}>
                  <b>Skills:</b> <span style={{ color: "#205a32" }}>{r.skills}</span>
                </div>
                <div style={{ fontSize: 14, marginBottom: 5 }}>
                  <b>Experience:</b> {r.experience} years
                </div>
                <div style={{ fontSize: 14 }}>
                  <b>Education:</b> {r.education}
                </div>
              </div>
            )) : (
              <div style={{
                padding: 27, borderRadius: 10, background: "#f6fafd",
                fontSize: 18, color: "#8ca2c2", textAlign: "center"
              }}>
                No candidates found. Please upload resumes and run the matcher!
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default App;
