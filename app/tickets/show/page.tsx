'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useConcertStore } from '@/store/useConcertStore';
import TicketList from '@/components/TicketList';

export default function ShowTicketsPage() {
  const router = useRouter();
  const { lastTickets } = useConcertStore();

  useEffect(() => {
    if (!lastTickets) router.push('/');
  }, [lastTickets, router]);

  if (!lastTickets) return null;
  return <TicketList tickets={lastTickets} />;
}
