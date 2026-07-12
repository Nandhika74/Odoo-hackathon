const AuthLayout = ({ children }) => {
    return (
        <div
            style={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                background: "#f4f6f9",
            }}
        >
            {children}
        </div>
    );
};

export default AuthLayout;