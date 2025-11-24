import { prisma } from '../server/db';  
  
// Simulate Rocket.Chat API call  
const deactivateUser = (userId: string) => {  
  console.log(`🚫 Revoked access for user ${userId}`);  
};  
  
async function revokeExpiredGuests() {  
  const expiredGuests = await prisma.user.findMany({  
    where: {  
      role: 'SUB', // Subcontractor role  
      accessExpiry: { lte: new Date() } // Expired invites  
    }  
  });  
  
  expiredGuests.forEach(user => {  
    deactivateUser(user.rcId); // Tell Rocket.Chat to revoke  
    prisma.user.delete({ where: { id: user.id }}); // Delete local record  
  });  
  console.log(`✅ Done! Revoked ${expiredGuests.length} expired accounts`);  
}  
  
revokeExpiredGuests();  
