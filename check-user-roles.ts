const { db } = require("./src/lib/db");

async function checkUserRoles() {
  const user = await db.user.findUnique({
    where: { username: "test-02" },
    include: {
      userRoles: {
        select: {
          roleId: true,
        },
      },
    },
  });

  console.log("User:", user);
  console.log("User roles:", user?.userRoles);
}

checkUserRoles();
