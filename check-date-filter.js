// 模拟前端的日期筛选逻辑

const userJoined = "2026-03-08"; // API 返回的格式
const filterStart = "2026-03-01";
const filterEnd = "2026-03-31";

console.log("用户注册时间:", userJoined);
console.log("筛选开始时间:", filterStart);
console.log("筛选结束时间:", filterEnd);

const userJoinedDate = new Date(userJoined);
const filterStartDate = new Date(filterStart);
const filterEndDate = new Date(filterEnd);

console.log("\n转换后的 Date 对象:");
console.log("userJoinedDate:", userJoinedDate.toISOString());
console.log("filterStartDate:", filterStartDate.toISOString());
console.log("filterEndDate:", filterEndDate.toISOString());

console.log("\n比较结果:");
console.log("userJoinedDate < filterStartDate:", userJoinedDate < filterStartDate);
console.log("userJoinedDate > filterEndDate:", userJoinedDate > filterEndDate);

// 检查是否匹配
let matchDate = true;
if (filterStart && userJoinedDate < filterStartDate) {
  matchDate = false;
  console.log("不匹配: 用户注册时间早于筛选开始时间");
}
if (filterEnd && userJoinedDate > filterEndDate) {
  matchDate = false;
  console.log("不匹配: 用户注册时间晚于筛选结束时间");
}

console.log("\n最终匹配结果:", matchDate);
