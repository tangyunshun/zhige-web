const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function getResources() {
  try {
    const resources = await prisma.resource.findMany({
      select: {
        id: true,
        title: true,
        authorName: true,
        userId: true
      }
    });
    console.log('Resources:', resources);
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

getResources();