// 模拟前端的筛选逻辑

const users = [
  {
    id: "a9bdfc81-e49f-43b6-852c-f1b865696cfb",
    username: "moderator",
    nickname: "管理员",
    role: "admin",
    level: 4,
    points: 5000,
    status: "active",
    riskLevel: "low",
    joined: "2026-03-08",
    lastActive: "2026-03-08T15:17:27.505Z",
  },
  {
    id: "ae457132-c40a-4532-9c96-e69e611b7afa",
    username: "admin",
    nickname: "超级管理员",
    role: "super_admin",
    level: 5,
    points: 10000,
    status: "active",
    riskLevel: "low",
    joined: "2026-03-08",
    lastActive: "2026-03-08T15:17:27.271Z",
  },
];

// 默认筛选条件
const searchQuery = "";
const filterRole = "all";
const filterStatus = "all";
const filterLevel = { min: 1, max: 5 };
const filterPoints = { min: 0, max: 10000 };
const filterRiskLevel = "all";
const filterJoinedDate = { start: "2026-03-01", end: "2026-03-31" };
const sortBy = "joined";

console.log("筛选条件:");
console.log("searchQuery:", searchQuery);
console.log("filterRole:", filterRole);
console.log("filterStatus:", filterStatus);
console.log("filterLevel:", filterLevel);
console.log("filterPoints:", filterPoints);
console.log("filterRiskLevel:", filterRiskLevel);
console.log("filterJoinedDate:", filterJoinedDate);
console.log("sortBy:", sortBy);

const filteredUsers = users.filter((user) => {
  const matchSearch =
    user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.nickname.toLowerCase().includes(searchQuery.toLowerCase()) ||
    user.id.includes(searchQuery);
  const matchRole = filterRole === "all" || user.role === filterRole;
  const matchStatus = filterStatus === "all" || user.status === filterStatus;
  const matchLevel =
    user.level >= filterLevel.min && user.level <= filterLevel.max;
  const matchPoints =
    user.points >= filterPoints.min && user.points <= filterPoints.max;
  const matchRiskLevel =
    filterRiskLevel === "all" || user.riskLevel === filterRiskLevel;

  // 处理日期筛选
  let matchDate = true;

  if (sortBy === "joined") {
    if (filterJoinedDate.start || filterJoinedDate.end) {
      const userJoined = new Date(user.joined);
      console.log(`\n用户 ${user.username} 的注册时间:`, user.joined, "->", userJoined.toISOString());
      
      if (
        filterJoinedDate.start &&
        userJoined < new Date(filterJoinedDate.start)
      ) {
        console.log(`  不匹配: ${userJoined.toISOString()} < ${new Date(filterJoinedDate.start).toISOString()}`);
        matchDate = false;
      }
      if (
        filterJoinedDate.end &&
        userJoined > new Date(filterJoinedDate.end)
      ) {
        console.log(`  不匹配: ${userJoined.toISOString()} > ${new Date(filterJoinedDate.end).toISOString()}`);
        matchDate = false;
      }
    }
  }

  console.log(`\n用户 ${user.username} 筛选结果:`);
  console.log("  matchSearch:", matchSearch);
  console.log("  matchRole:", matchRole);
  console.log("  matchStatus:", matchStatus);
  console.log("  matchLevel:", matchLevel);
  console.log("  matchPoints:", matchPoints);
  console.log("  matchRiskLevel:", matchRiskLevel);
  console.log("  matchDate:", matchDate);

  const result = matchSearch && matchRole && matchStatus && matchLevel && matchPoints && matchRiskLevel && matchDate;
  console.log("  最终结果:", result);

  return result;
});

console.log("\n筛选后的用户数量:", filteredUsers.length);
console.log("筛选后的用户:", filteredUsers.map(u => u.username));
