import "../../styles/environmental.css";

import EmissionFactorTable from "../../components/environmental/EmissionFactorTable";
import CarbonTransactionTable from "../../components/environmental/CarbonTransactionTable";
import CarbonTrackingChart from "../../components/environmental/CarbonTrackingChart";
import EnvironmentalGoals from "../../components/environmental/EnvironmentalGoals";
import CarbonReportCard from "../../components/environmental/CarbonReportCard";

const Environmental = () => {
  return (
    <div className="environment-page">

      <h1>Environmental Management</h1>

      <EmissionFactorTable />

      <CarbonTransactionTable />

      <div className="environment-dashboard">

        <CarbonTrackingChart />

        <EnvironmentalGoals />

      </div>

      <CarbonReportCard />

    </div>
  );
};

export default Environmental;