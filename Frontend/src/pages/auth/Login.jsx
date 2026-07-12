const Login = () => {

    return (

        <div
            style={{
                width: "380px",
                background: "#fff",
                padding: "40px",
                borderRadius: "12px",
                boxShadow: "0 5px 20px rgba(0,0,0,.1)",
            }}
        >

            <h2>EcoSphere Login</h2>

            <br />

            <input
                type="email"
                placeholder="Email"
                style={{
                    width: "100%",
                    padding: "12px",
                    marginBottom: "15px",
                }}
            />

            <input
                type="password"
                placeholder="Password"
                style={{
                    width: "100%",
                    padding: "12px",
                    marginBottom: "20px",
                }}
            />

            <button
                style={{
                    width: "100%",
                    padding: "12px",
                    background: "#1E8E5A",
                    color: "#fff",
                    borderRadius: "8px",
                }}
            >
                Login
            </button>

        </div>

    );

};

export default Login;