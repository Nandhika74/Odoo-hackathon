import Card from "../common/Card";
import { recentActivities } from "../../data/dashboardData";

const RecentActivities = () => {
  return (
    <Card>
      <h3 style={{ marginBottom: "20px" }}>Recent Activities</h3>

      {recentActivities.map((activity, index) => (
        <div
          key={index}
          style={{
            padding: "14px 0",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <h4 style={{ margin: 0 }}>{activity.title}</h4>

          <small style={{ color: "#64748B" }}>
            {activity.date}
          </small>
        </div>
      ))}
    </Card>
  );
};

export default RecentActivities;