import { Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const MainLayout = () => {

    return (

        <div
            style={{
                display: "flex",
                minHeight: "100vh",
                background: "#f4f6f9",
            }}
        >

            <Sidebar />

            <div
                style={{
                    flex: 1,
                    marginLeft: "260px",
                }}
            >

                <Navbar />

                <div
                    style={{
                        padding: "25px",
                    }}
                >
                    <Outlet />
                </div>

            </div>

        </div>
        

    );

};

export default MainLayout;