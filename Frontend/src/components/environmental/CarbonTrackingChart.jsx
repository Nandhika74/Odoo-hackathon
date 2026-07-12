import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar } from "react-chartjs-2";
import Card from "../common/Card";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

const data = {
  labels: [
    "Manufacturing",
    "Operations",
    "HR",
    "Finance",
  ],

  datasets: [
    {
      label: "Carbon Emission (kg)",
      data: [420, 310, 180, 150],
      backgroundColor: "#16A34A",
    },
  ],
};

const options = {
  responsive: true,

  plugins: {
    legend: {
      display: false,
    },
  },
};

const CarbonTrackingChart = () => {
  return (
    <Card>
      <h3>Department Carbon Tracking</h3>

      <Bar
        data={data}
        options={options}
      />
    </Card>
  );
};

export default CarbonTrackingChart;