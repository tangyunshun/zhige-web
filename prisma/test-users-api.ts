async function main() {
  const response = await fetch(
    "http://localhost:3001/api/admin/users?page=1&limit=10&sortBy=joined&startJoinedDate=2026-01-01&endJoinedDate=2026-04-30",
  );
  const data = await response.json();
  
  console.log("\n=== 完整响应 ===");
  console.log(JSON.stringify(data, null, 2));
}

main().catch(console.error);
