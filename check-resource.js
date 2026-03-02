const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function checkResource() {
  try {
    const resource = await prisma.resource.findUnique({
      where: {
        id: 31
      }
    });
    
    console.log('Resource ID=31:', resource);
    
    if (resource) {
      console.log('File URL:', resource.fileUrl);
      console.log('File Type:', resource.fileType);
    }
    
    await prisma.$disconnect();
  } catch (error) {
    console.error('Error:', error);
    await prisma.$disconnect();
  }
}

checkResource();