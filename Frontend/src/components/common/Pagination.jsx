const Pagination = () => {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        gap: "10px",
        marginTop: "20px",
      }}
    >
      <button>{"<"}</button>

      <button>1</button>

      <button>2</button>

      <button>3</button>

      <button>{">"}</button>
    </div>
  );
};

export default Pagination;