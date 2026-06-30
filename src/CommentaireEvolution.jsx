export default function CommentaireEvolution({ resume, objectifMois }) {

  if (!resume || Object.keys(resume).length === 0) {
    return (
      <div style={styles.box}>
        <p style={styles.text}>Aucune lecture enregistrée pour le moment. Renseigne tes premières pages pour obtenir l'analyse du Coach ! 🚀</p>
      </div>
    );
  }

  /**************************************************
   * CALCULS DYNAMIQUES
   **************************************************/
  const totalPages = Object.values(resume).reduce((a, b) => a + b, 0);
  const progression = objectifMois > 0 ? (totalPages / objectifMois) * 100 : 0;

  const joursActuels = Object.keys(resume).length;
  const moyenneActuelle = joursActuels > 0 ? totalPages / joursActuels : 0;

  // Calcul du nombre de jours total dans le mois en cours
  const aujourdHui = new Date();
  const annee = aujourdHui.getFullYear();
  const moisIndex = aujourdHui.getMonth(); // 0 = Janvier, 1 = Février...
  const totalJoursDansMois = new Date(annee, moisIndex + 1, 0).getDate();

  // Objectif de pages quotidiennes théorique pour réussir le mois
  const moyenneCibleQuotidienne = objectifMois > 0 ? objectifMois / totalJoursDansMois : 0;

  // Objectif théorique attendu au jour J où en est l'élève
  const pagesAttenduesACeJour = moyenneCibleQuotidienne * joursActuels;

  /**************************************************
   * DÉTERMINER LE STATUT & LE COMMENTAIRE DYNAMIQUE
   **************************************************/
  let statut = "";
  let couleur = "";
  let emoji = "";
  let commentaire = "";

  if (totalPages >= objectifMois && objectifMois > 0) {
    // 🏆 CAS 1 : OBJECTIF GLOBAL DÉPASSÉ / ATTEINT
    statut = "Objectif Atteint !";
    couleur = "#00B894"; // Vert émeraude brillant
    emoji = "🏆🎉";
    commentaire = `Incroyable ! Tu as pulvérisé ton objectif du mois (${totalPages}/${objectifMois} pages) ! Tu es un véritable champion de la lecture. Continue pour le plaisir ou augmente ton niveau au prochain challenge ! 💎`;

  } else if (moyenneActuelle >= moyenneCibleQuotidienne) {
    // 🟢 CAS 2 : RYTHME EN AVANCE / IDÉAL
    statut = "Excellent Rythme";
    couleur = "#2ED573"; // Vert succès
    emoji = "⚡";
    commentaire = `Parfait ! Ta moyenne de ${Math.round(moyenneActuelle)} pages/jour est supérieure au rythme recommandé (${Math.round(moyenneCibleQuotidienne)} pages/jour). À cette allure, tu vas valider ton objectif haut la main !`;

  } else if (totalPages >= pagesAttenduesACeJour * 0.8) {
    // 🟡 CAS 3 : LÉGÈREMENT EN RETARD MAIS SUR LES RAILS
    statut = "Sur la bonne voie";
    couleur = "#FFA502"; // Orange chaleureux
    emoji = "🎯";
    commentaire = `Tu progresses bien ! Pour sécuriser ton objectif, essaie de te rapprocher de la moyenne cible de ${Math.round(moyenneCibleQuotidienne)} pages par jour (tu es actuellement à ${Math.round(moyenneActuelle)} pages/jour).`;

  } else {
    // 🔴 CAS 4 : EN RETARD
    statut = "Besoin d'un boost";
    couleur = "#FF4757"; // Rouge corail doux
    emoji = "🚀";
    const pagesManquantesParJour = Math.max(0, (objectifMois - totalPages) / Math.max(1, totalJoursDansMois - joursActuels));
    commentaire = `Tu as pris un peu de retard (moyenne de ${Math.round(moyenneActuelle)} p./jour). Rien n'est perdu ! En lisant environ ${Math.ceil(pagesManquantesParJour)} pages par jour dès demain, tu peux parfaitement rattraper ton objectif. Éteins les écrans et ouvre un bon livre ! 💪`;
  }

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>📘 Analyse de ton évolution</h3>

      {/* BADGE DE STATUT TYPE GAMING */}
      <div style={{ ...styles.badge, backgroundColor: couleur }}>
        {emoji} {statut}
      </div>

      {/* COMMENTAIRE PERSONNALISÉ */}
      <p style={styles.commentaire}>{commentaire}</p>

      {/* GRILLE DES DÉTAILS SCIENTIFIQUES */}
      <div style={styles.detailsGrid}>
        <div style={styles.detailBox}>
          <span style={styles.detailLabel}>Total lu</span>
          <span style={styles.detailValue}>{totalPages} p.</span>
        </div>
        <div style={styles.detailBox}>
          <span style={styles.detailLabel}>Objectif</span>
          <span style={styles.detailValue}>{objectifMois} p.</span>
        </div>
        <div style={styles.detailBox}>
          <span style={styles.detailLabel}>Ta Moyenne</span>
          <span style={styles.detailValue}>{Math.round(moyenneActuelle)} p./j</span>
        </div>
        <div style={styles.detailBox}>
          <span style={styles.detailLabel}>Rythme Visé</span>
          <span style={styles.detailValue}>{Math.round(moyenneCibleQuotidienne)} p./j</span>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    marginTop: 15,
    padding: "5px 10px",
    background: "transparent",
    textAlign: "left",
    fontFamily: "'Poppins', sans-serif"
  },
  title: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#2D3436",
    marginBottom: "12px"
  },
  badge: {
    padding: "6px 14px",
    borderRadius: "20px",
    color: "white",
    fontWeight: "bold",
    fontSize: "13px",
    display: "inline-block",
    marginBottom: "15px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.05)"
  },
  commentaire: {
    background: "#F8F9FA",
    padding: "15px",
    borderRadius: "14px",
    fontSize: "14px",
    lineHeight: "22px",
    color: "#4A5568",
    marginBottom: "20px",
    borderLeft: "4px solid #6C5CE7",
    fontWeight: "500"
  },
  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "10px"
  },
  detailBox: {
    background: "#F1F2F6",
    padding: "10px 12px",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column"
  },
  detailLabel: {
    fontSize: "11px",
    color: "#747D8C",
    textTransform: "uppercase",
    fontWeight: "600",
    letterSpacing: "0.5px"
  },
  detailValue: {
    fontSize: "15px",
    fontWeight: "700",
    color: "#2D3436",
    marginTop: "2px"
  },
  box: { padding: "20px", textAlign: "center" },
  text: { color: "#747D8C", fontStyle: "italic", fontSize: "14px" }
};