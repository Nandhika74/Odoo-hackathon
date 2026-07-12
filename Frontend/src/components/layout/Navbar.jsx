const Navbar = () => {
  return (
    <div
      style={{
        height: "70px",
        background: "#ffffff",
        borderBottom: "1px solid #e5e7eb",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 25px",
      }}
    >
      <h2>EcoSphere</h2>

      <div>👤 Admin</div>
    </div>
  );
};

export default Navbar;