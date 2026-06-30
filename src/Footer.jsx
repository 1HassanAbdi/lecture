export default function Footer() {
  return (
    <footer style={styles.footer}>
      <p style={{ margin: 0 }}>
        © {new Date().getFullYear()} Lecture Tracker – Créé pour aider les élèves 📚
      </p>
    </footer>
  );
}

const styles = {
  footer: {
    width: "100%",
    padding: "10px 0",
    background: "#4A90E2",
    color: "white",
    textAlign: "center",
    fontSize: 14,
    marginTop: 30,
    boxShadow: "0 -4px 10px rgba(0,0,0,0.2)"
  }
};
