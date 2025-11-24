import { NextResponse } from 'next/server';  
import type { NextRequest } from 'next/server';  
import { prisma } from '~/server/db';  
  
export async function middleware(req: NextRequest) {  
  const host = req.headers.get('host') || '';  
  const clientName = host.split('.')[0]; // acme.yoursaas.com → "acme"  
    
  // Check if client exists  
  const tenant = await prisma.tenant.findUnique({  
    where: { subdomain: clientName },  
    select: { rcWorkspaceId: true }  
  });  
  
  if (!tenant) {  
    // Redirect to setup if new client  
    return NextResponse.redirect(new URL('/setup', req.url));  
  }  
    
  // Attach client ID to every request  
  const newHeaders = new Headers(req.headers);  
  newHeaders.set('x-tenant-id', tenant.rcWorkspaceId);  
    
  return NextResponse.next({ request: { headers: newHeaders } });  
}  
