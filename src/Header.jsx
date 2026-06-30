export default function Header() {
  return (
    <header style={styles.header}>
      <h1 style={{ margin: 0 }}>📖 Lecture Tracker</h1>
    </header>
  );
}

const styles = {
  header: {
    width: "100%",
    padding: "15px 0",
    background: "#4A90E2",
    color: "white",
    textAlign: "center",
    fontSize: 22,
    fontWeight: "bold",
    boxShadow: "0 4px 10px rgba(0,0,0,0.2)"
  }
};
