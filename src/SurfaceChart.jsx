import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  LineElement,
  PointElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
  Filler // Requis pour l'effet de remplissage sous la courbe (gradient background)
} from "chart.js";

ChartJS.register(LineElement, PointElement, CategoryScale, LinearScale, Tooltip, Legend, Filler);

export default function DailyTimelineChart({ historique }) {

  if (!historique || historique.length === 0) {
    return <p style={{ color: "#747d8c", fontStyle: "italic" }}>Aucune donnée disponible pour le moment. Commence à lire pour débloquer ton graphique ! 🚀</p>;
  }

  /**************************************************
   * 1. Trouver la première date de lecture
   **************************************************/
  const dates = historique.map(h => new Date(h.date));
  const firstDate = new Date(Math.min(...dates));
  const today = new Date();

  /**************************************************
   * 2. Générer une timeline complète vide
   **************************************************/
  const timeline = {};
  let current = new Date(firstDate);

  while (current <= today) {
    const key = current.toLocaleDateString();
    timeline[key] = 0;
    current.setDate(current.getDate() + 1);
  }

  /**************************************************
   * 3. Remplir en Faisant la SOMME des pages par jour
   **************************************************/
  historique.forEach(h => {
    const d = new Date(h.date).toLocaleDateString();
    // 🛠️ CORRECTION : On utilise += au lieu de = pour additionner toutes les lectures du même jour
    if (timeline[d] !== undefined) {
      timeline[d] += Number(h.pages);
    }
  });

  /**************************************************
   * 4. Préparer les données esthétiques pour le graphique
   **************************************************/
  const labels = Object.keys(timeline);
  const values = Object.values(timeline);

  const data = {
    labels,
    datasets: [
      {
        label: "Pages lues (Total cumulé du jour) 🔥",
        data: values,
        borderColor: "#6C5CE7", // Violet moderne effet "gaming"
        backgroundColor: (context) => {
          const ctx = context.chart.ctx;
          const gradient = ctx.createLinearGradient(0, 0, 0, 300);
          gradient.addColorStop(0, "rgba(108, 92, 231, 0.4)"); // Violet semi-transparent en haut
          gradient.addColorStop(1, "rgba(108, 92, 231, 0.0)"); // Transparent en bas
          return gradient;
        },
        tension: 0.4, // Courbe fluide et organique
        fill: true,
        pointRadius: 5,
        pointHoverRadius: 8,
        pointBackgroundColor: "#6C5CE7",
        pointBorderColor: "#fff",
        pointBorderWidth: 2,
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top",
        labels: {
          font: { family: "'Poppins', sans-serif", weight: "600" },
          color: "#2D3436"
        }
      },
      tooltip: {
        backgroundColor: "#2D3436",
        titleFont: { family: "'Poppins', sans-serif" },
        bodyFont: { family: "'Poppins', sans-serif", weight: "bold" },
        padding: 12,
        cornerRadius: 10,
        callbacks: {
          label: function (context) {
            return ` 📖 ${context.raw} pages lues`;
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: "rgba(0, 0, 0, 0.05)" },
        ticks: { font: { family: "'Poppins', sans-serif" }, color: "#57606F" }
      },
      x: {
        grid: { display: false },
        ticks: { font: { family: "'Poppins', sans-serif" }, color: "#57606F" }
      }
    }
  };

  return (
    <div style={styles.container}>
      <h3 style={styles.title}>📈 Mon Rythme de Lecture</h3>
      <div style={styles.chartWrapper}>
        <Line data={data} options={options} />
      </div>
    </div>
  );
}

const styles = {
  container: {
    marginTop: 10,
    padding: "10px",
    background: "transparent",
    textAlign: "left"
  },
  title: {
    marginBottom: 20,
    fontSize: "18px",
    fontWeight: "700",
    color: "#2D3436",
    fontFamily: "'Poppins', sans-serif"
  },
  chartWrapper: {
    position: "relative",
    height: "280px", // Donne une hauteur fixe pour éviter que le graphique ne s'effondre
    width: "100%"
  }
};