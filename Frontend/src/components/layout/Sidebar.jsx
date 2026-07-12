import "./../../styles/sidebar.css";

import {
    FaHome,
    FaLeaf,
    FaUsers,
    FaShieldAlt,
    FaTrophy,
    FaChartBar,
    FaCog
} from "react-icons/fa";

import { NavLink } from "react-router-dom";

const Sidebar = () => {

    return (

        <aside className="sidebar">

            <div className="sidebar-logo">

                🌍 EcoSphere

            </div>

            <div className="sidebar-menu">

                <NavLink to="/" className="sidebar-item">

                    <FaHome />

                    Dashboard

                </NavLink>

                <NavLink to="/environmental" className="sidebar-item">

                    <FaLeaf />

                    Environmental

                </NavLink>

                <NavLink to="/social" className="sidebar-item">

                    <FaUsers />

                    Social

                </NavLink>

                <NavLink to="/governance" className="sidebar-item">

                    <FaShieldAlt />

                    Governance

                </NavLink>

                <NavLink to="/gamification" className="sidebar-item">

                    <FaTrophy />

                    Gamification

                </NavLink>

                <NavLink to="/reports" className="sidebar-item">

                    <FaChartBar />

                    Reports

                </NavLink>

                <NavLink to="/settings" className="sidebar-item">

                    <FaCog />

                    Settings

                </NavLink>

            </div>

            <div className="sidebar-footer">

                EcoSphere v1.0

            </div>

        </aside>

    );

};

export default Sidebar;