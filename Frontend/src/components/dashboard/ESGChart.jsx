import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

import { Line } from "react-chartjs-2";

import Card from "../common/Card";
import { monthlyESG } from "../../data/dashboardData";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

const options = {
  responsive: true,

  plugins: {
    legend: {
      display: false,
    },
  },

  scales: {
    y: {
      beginAtZero: true,
      max: 100,
    },
  },
};

const ESGChart = () => {
  return (
    <Card>
      <h3 style={{ marginBottom: "20px" }}>ESG Performance Trend</h3>

      <Line
        data={monthlyESG}
        options={options}
      />
    </Card>
  );
};

export default ESGChart;