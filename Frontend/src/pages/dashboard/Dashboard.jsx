import "../../styles/dashboard.css";
import RecentActivities from "../../components/dashboard/RecentActivities";
import ESGGoals from "../../components/dashboard/ESGGoals";
import ScoreCard from "../../components/dashboard/ScoreCard";
import ESGChart from "../../components/dashboard/ESGChart";
import DepartmentRanking from "../../components/dashboard/DepartmentRanking";
const Dashboard = () => {
  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="dashboard-grid">
        <ScoreCard
          title="Overall ESG Score"
          value="82%"
          color="#2E7D32"
        />

        <ScoreCard
          title="Carbon Emission"
          value="156 Tons"
          color="#EF4444"
        />

        <ScoreCard
          title="CSR Activities"
          value="34"
          color="#1976D2"
        />

        <ScoreCard
          title="Compliance"
          value="95%"
          color="#F59E0B"
        />
      </div>

      <div className="dashboard-analytics">

    <ESGChart />

    <DepartmentRanking />

</div>
<div className="dashboard-bottom">

    <RecentActivities />

    <ESGGoals />

</div>
    </div>

  );
};

export default Dashboard;