import { useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import DailyTimelineChart from "./SurfaceChart";
import CommentaireEvolution from "./CommentaireEvolution";
import { Bar } from "react-chartjs-2";
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from "chart.js";

ChartJS.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const API = "https://script.google.com/macros/s/AKfycbxTEPzyX5bWW6cXZZMfdnXDN0n79HmYAhwU7HTqlTYnSZy7f9q9nfCsQyo6LyVxErQw/exec";

export default function App() {
  const [mode, setMode] = useState("login");
  const [nom, setNom] = useState("");
  const [mois, setMois] = useState("Septembre");
  const [objectif, setObjectif] = useState("");
  const [connecte, setConnecte] = useState(false);
  const [objectifMois, setObjectifMois] = useState(0);
  const [pages, setPages] = useState("");
  const [message, setMessage] = useState("");
  const [historique, setHistorique] = useState([]);

  async function auth() {
    if (!nom) return alert("Hé ! N'oublie pas d'entrer ton prénom/pseudo. 😉");
    const url = `${API}?action=auth&mode=${mode}&nom=${encodeURIComponent(nom)}&mois=${encodeURIComponent(mois)}&objectif=${encodeURIComponent(objectif)}`;
    const r = await fetch(url);
    const data = await r.json();
    if (!data.ok) return alert(data.message || "Oups, petit problème technique !");

    setObjectifMois(data.objectif);
    setMessage(mode === "login" ? "👋 Content de te revoir ! Prêt à lire ?" : "🆕 Compte créé ! Bienvenue dans l'aventure !");
    setConnecte(true);
    loadHistorique();
  }

  async function envoyer() {
    if (!pages) return alert("Indique le nombre de pages lues pour débloquer tes points !");
    const url = `${API}?action=lecture&nom=${encodeURIComponent(nom)}&mois=${encodeURIComponent(mois)}&pages=${encodeURIComponent(pages)}`;
    await fetch(url);
    setPages("");
    loadHistorique();
  }

  async function loadHistorique() {
    const url = `${API}?action=historique&nom=${encodeURIComponent(nom)}`;
    const r = await fetch(url);
    const data = await r.json();
    setHistorique(data);
  }

  // 📈 Génération de la timeline complète du premier jour à aujourd'hui
  const resume = {};
  if (historique.length > 0) {
    const dates = historique.map(h => new Date(h.date));
    const premiereDate = new Date(Math.min(...dates));
    const aujourdHui = new Date();

    let jourCourant = new Date(premiereDate);
    while (jourCourant <= aujourdHui) {
      resume[jourCourant.toLocaleDateString()] = 0;
      jourCourant.setDate(jourCourant.getDate() + 1);
    }

    historique.forEach(h => {
      const d = new Date(h.date).toLocaleDateString();
      if (resume[d] !== undefined) resume[d] += Number(h.pages);
    });
  }

  const totalPages = Object.values(resume).reduce((a, b) => a + b, 0);
  const progression = objectifMois > 0 ? Math.min((totalPages / objectifMois) * 100, 100) : 0;

  if (!connecte) {
    return (
      <div style={styles.appWrapper}>
        <Header />
        <div style={styles.loginContainer}>
          <div style={styles.loginCard}>
            <div style={styles.avatarZone}>📚🚀</div>
            <h2 style={styles.loginTitle}>{mode === "login" ? "Accéder à mon Dashboard" : "Rejoindre le Challenge"}</h2>

            <div style={styles.switchMode}>
              {["login", "register"].map((m) => (
                <button
                  key={m}
                  style={{
                    ...styles.switchButton,
                    background: mode === m ? "#6C5CE7" : "#F1F2F6",
                    color: mode === m ? "white" : "#57606F",
                    boxShadow: mode === m ? "0 4px 10px rgba(108, 92, 231, 0.3)" : "none"
                  }}
                  onClick={() => setMode(m)}
                >
                  {m === "login" ? "🔑 Connexion" : "✨ Inscription"}
                </button>
              ))}
            </div>

            <input style={styles.loginInput} placeholder="👤 Entre ton prénom ou pseudo..." value={nom} onChange={(e) => setNom(e.target.value)} />
            
            <select style={styles.loginSelect} value={mois} onChange={(e) => setMois(e.target.value)}>
              {["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"].map(m => <option key={m}>{m}</option>)}
            </select>

            {mode === "register" && (
              <input style={styles.loginInput} type="number" placeholder="🎯 Ton objectif de pages ce mois-ci" value={objectif} onChange={(e) => setObjectif(e.target.value)} />
            )}

            <button style={styles.loginButton} onClick={auth}>
              {mode === "login" ? "C'est parti ! 🚀" : "Créer mon profil d'aventurier 🎮"}
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div style={styles.appWrapper}>
      <Header />
      <div style={styles.containerColumn}>
        {message && <div style={styles.welcomeBanner}>{message}</div>}

        {/* 🟦 CARTE 1 : ACCUEIL & ENREGISTREMENT */}
        <div style={styles.card}>
          <div style={styles.badgeLevel}>Niveau Lecteur 🌟</div>
          <h2 style={styles.cardTitle}>📖 Mes lectures du jour</h2>
          
          <div style={styles.statsRow}>
            <div style={styles.statBox}><span style={styles.statNumber}>{totalPages}</span><span style={styles.statLabel}>Pages lues</span></div>
            <div style={styles.statBox}><span style={styles.statNumber}>{objectifMois}</span><span style={styles.statLabel}>Objectif global</span></div>
          </div>

          <div style={styles.progressContainer}>
            <div style={styles.progressHeader}><span>Progression du mois</span><strong>{Math.round(progression)}%</strong></div>
            <div style={styles.progressBar}><div style={{ ...styles.progressFill, width: `${progression}%` }}></div></div>
          </div>

          <div style={styles.inputActionZone}>
            <input type="number" style={styles.inputNumber} placeholder="Combien de pages as-tu lu ?" value={pages} min="0" onChange={(e) => setPages(e.target.value)} />
            <button style={styles.button} onClick={envoyer}>⚡ Enregistrer ma lecture</button>
          </div>
        </div>

        {/* 🟩 CARTE 2 : COACHING */}
        <div style={{ ...styles.card, borderLeft: "6px solid #00CEC9" }}>
          <h3 style={{ ...styles.cardTitle, color: "#00CEC9", justifyContent: "flex-start" }}>💡 Le Conseil du Coach</h3>
          <CommentaireEvolution resume={resume} objectifMois={objectifMois} />
        </div>

        {/* 🟪 CARTE 3 : EVOLUTION & TABLEAUX */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>📊 Mon Évolution Visuelle</h2>
          <div style={styles.chartWrapper}><DailyTimelineChart historique={historique} /></div>

          {/* TABLEAU 1 : RÉSUMÉ QUOTIDIEN */}
          <h3 style={styles.subTitle}>📅 Résumé de ma quête quotidienne</h3>
          <div style={styles.tableResponsive}>
            <table style={styles.tableBase}>
              <thead>
                <tr>
                  <th style={styles.tableHeader}>Date</th>
                  <th style={styles.tableHeader}>Activité de lecture</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(resume).map(([date, total], i) => (
                  <tr key={i} style={{ borderBottom: "1px solid #E4E7EB", background: total > 0 ? "rgba(46, 213, 115, 0.1)" : "rgba(255, 234, 167, 0.15)" }}>
                    <td style={styles.tableCell}><span style={styles.dateBadge}>{date}</span></td>
                    <td style={styles.tableCell}>
                      <div style={styles.scoreContainer}>
                        <span style={total > 0 ? styles.scoreActiveBadge : styles.scoreEmptyBadge}>
                          {total > 0 ? `⭐ ${total} pages lues` : "0 page"}
                        </span>
                        <span style={{ fontSize: "13px", color: total > 0 ? "#2ED573" : "#A4B0BE", fontWeight: "600" }}>
                          {total > 0 ? "🔥 Excellent !" : "😴 Pause"}
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* TABLEAU 2 : HISTORIQUE DÉTAILLÉ */}
          <h3 style={styles.subTitle}>🏆 Historique de mes exploits</h3>
          <div style={styles.tableResponsive}>
            <table style={styles.tableBase}>
              <thead>
                <tr>
                  <th style={styles.tableHeader}>📅 Date</th>
                  <th style={styles.tableHeader}>📖 Pages</th>
                  <th style={styles.tableHeader}>🏷️ Période</th>
                  <th style={styles.tableHeader}>🚀 Impact</th>
                </tr>
              </thead>
              <tbody>
                {historique.map((h, i) => (
                  <tr key={i} style={{ background: "#F8F9FA", borderBottom: "1px solid #E4E7EB" }}>
                    <td style={styles.tableCell}>{new Date(h.date).toLocaleDateString()}</td>
                    <td style={{ ...styles.tableCell, fontWeight: "bold", color: "#6C5CE7" }}>+{h.pages} p.</td>
                    <td style={styles.tableCell}>{h.mois}</td>
                    <td style={styles.tableCell}>
                      <span style={styles.miniBadge}>+{Math.round((h.pages / (objectifMois || 1)) * 100)}% XP</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

const styles = {
  appWrapper: { background: "linear-gradient(135deg, #6C5CE7 0%, #a29bfe 50%, #74ebd5 100%)", minHeight: "100vh", fontFamily: "'Poppins', sans-serif", color: "#2D3436" },
  containerColumn: { display: "flex", flexDirection: "column", gap: "25px", padding: "30px 20px", maxWidth: "700px", margin: "0 auto" },
  welcomeBanner: { background: "#00B894", color: "white", padding: "15px", borderRadius: "15px", textAlign: "center", fontWeight: "bold", boxShadow: "0 4px 15px rgba(0, 184, 148, 0.3)" },
  card: { background: "rgba(255, 255, 255, 0.95)", padding: "30px", borderRadius: "24px", textAlign: "center", boxShadow: "0 15px 35px rgba(0,0,0,0.1)", backdropFilter: "blur(10px)", position: "relative", overflow: "hidden" },
  cardTitle: { fontSize: "22px", fontWeight: "700", marginBottom: "20px", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" },
  subTitle: { fontSize: "18px", fontWeight: "600", color: "#6C5CE7", marginTop: "30px", marginBottom: "15px", textAlign: "left" },
  badgeLevel: { position: "absolute", top: "15px", right: "15px", background: "#FFEAA7", color: "#D63031", padding: "5px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold" },
  statsRow: { display: "flex", gap: "15px", margin: "20px 0" },
  statBox: { background: "#F1F2F6", padding: "15px", borderRadius: "16px", flex: 1, display: "flex", flexDirection: "column", alignItems: "center" },
  statNumber: { fontSize: "28px", fontWeight: "800", color: "#6C5CE7" },
  statLabel: { fontSize: "12px", color: "#57606F", textTransform: "uppercase", marginTop: "5px" },
  progressContainer: { margin: "25px 0", textAlign: "left" },
  progressHeader: { display: "flex", justifyContent: "space-between", fontSize: "14px", marginBottom: "8px", color: "#57606F" },
  progressBar: { width: "100%", background: "#E4E7EB", borderRadius: "50px", height: "16px", overflow: "hidden" },
  progressFill: { height: "100%", background: "linear-gradient(90deg, #6C5CE7, #00CEC9)", borderRadius: "50px" },
  inputActionZone: { display: "flex", flexDirection: "column", gap: "12px" },
  inputNumber: { width: "100%", padding: "14px", borderRadius: "14px", border: "2px solid #E4E7EB", fontSize: "16px", textAlign: "center", boxSizing: "border-box" },
  button: { width: "100%", padding: "14px", background: "linear-gradient(135deg, #6C5CE7 0%, #5B48DF 100%)", color: "white", border: "none", borderRadius: "14px", cursor: "pointer", fontSize: "16px", fontWeight: "bold", boxShadow: "0 4px 15px rgba(108, 92, 231, 0.4)" },
  
  /* TABLES & BADGES */
  tableResponsive: { overflowX: "auto", borderRadius: "14px", boxShadow: "0 4px 10px rgba(0,0,0,0.05)" },
  tableBase: { width: "100%", borderCollapse: "collapse", textAlign: "left" },
  tableHeader: { padding: "12px 15px", background: "#6C5CE7", color: "white", fontSize: "14px", fontWeight: "600" },
  tableCell: { padding: "12px 15px", fontSize: "14px", color: "#2D3436" },
  dateBadge: { background: "#E4E7EB", padding: "4px 8px", borderRadius: "8px", fontWeight: "600", fontSize: "13px" },
  scoreContainer: { display: "flex", alignItems: "center", gap: "12px" },
  scoreActiveBadge: { background: "#D4EDDA", color: "#155724", padding: "5px 12px", borderRadius: "20px", fontWeight: "bold" },
  scoreEmptyBadge: { background: "#FFF3CD", color: "#856404", padding: "5px 12px", borderRadius: "20px", fontWeight: "500" },
  miniBadge: { background: "#E8F8F5", color: "#1ABC9C", padding: "4px 8px", borderRadius: "8px", fontSize: "12px", fontWeight: "bold" },
  
  /* LOGIN */
  loginContainer: { display: "flex", justifyContent: "center", alignItems: "center", minHeight: "75vh" },
  loginCard: { background: "white", padding: "40px 30px", borderRadius: "28px", width: "100%", maxWidth: "400px", textAlign: "center", boxShadow: "0 20px 40px rgba(0,0,0,0.15)" },
  avatarZone: { fontSize: "50px", marginBottom: "15px" },
  loginTitle: { fontSize: "22px", fontWeight: "700", marginBottom: "25px" },
  switchMode: { display: "flex", gap: "10px", marginBottom: "25px", background: "#F1F2F6", padding: "5px", borderRadius: "14px" },
  switchButton: { flex: 1, padding: "10px 15px", borderRadius: "10px", border: "none", cursor: "pointer", fontSize: "14px", fontWeight: "600" },
  loginInput: { width: "100%", padding: "14px", marginBottom: "15px", borderRadius: "12px", border: "2px solid #E4E7EB", fontSize: "15px", boxSizing: "border-box" },
  loginSelect: { width: "100%", padding: "14px", marginBottom: "15px", borderRadius: "12px", border: "2px solid #E4E7EB", fontSize: "15px", boxSizing: "border-box", cursor: "pointer" },
  loginButton: { width: "100%", padding: "14px", background: "linear-gradient(135deg, #00CEC9 0%, #0984E3 100%)", color: "white", border: "none", borderRadius: "12px", cursor: "pointer", fontSize: "16px", fontWeight: "bold", boxShadow: "0 5px 15px rgba(0, 206, 201, 0.3)" }
};