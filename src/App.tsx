import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ADMIN_EMAILS,
  CAMPAIGN_ID,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  testConnection,
} from './lib/firebase';
import {
  DEFAULT_CAMPAIGN,
  type CampaignData,
  type CurrencyCode,
  type DonationMethod,
  type DonationRecord,
  type SupportMessage,
} from './types/campaign';
import { toTimestampMillis } from './lib/validation';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { StorySection } from './components/StorySection';
import { HowToHelpSection } from './components/HowToHelpSection';
import { CommunitySection } from './components/CommunitySection';
import { Footer } from './components/Footer';
import { DonationModal } from './components/DonationModal';
import { MessageModal } from './components/MessageModal';
import { OrganizerDrawer } from './components/OrganizerDrawer';

function SolidarityApp() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [campaign, setCampaign] = useState<CampaignData>(DEFAULT_CAMPAIGN);
  const [campaignExists, setCampaignExists] = useState(false);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  const [donateModalOpen, setDonateModalOpen] = useState(false);
  const [editingDonation, setEditingDonation] = useState<DonationRecord | null>(null);
  const [messageModalOpen, setMessageModalOpen] = useState(false);
  const [organizerOpen, setOrganizerOpen] = useState(false);

  const [shareCopied, setShareCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const isAdmin = useMemo(() => {
    const email = user?.email?.toLowerCase();
    return Boolean(user && user.emailVerified && email && ADMIN_EMAILS.includes(email));
  }, [user]);

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  };

  useEffect(() => {
    void testConnection();
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!authReady) return;

    const campaignRef = doc(db, 'campaigns', CAMPAIGN_ID);
    const unsubCampaign = onSnapshot(
      campaignRef,
      (snap) => {
        if (snap.exists()) {
          setCampaign({ ...(snap.data() as CampaignData), id: snap.id });
          setCampaignExists(true);
        } else {
          setCampaign(DEFAULT_CAMPAIGN);
          setCampaignExists(false);
        }
        setLoadingData(false);
      },
      (error) => {
        setLoadingData(false);
        handleFirestoreError(error, OperationType.GET, `campaigns/${CAMPAIGN_ID}`);
      }
    );

    const donationsQuery = query(
      collection(db, 'donations'),
      where('campaignId', '==', CAMPAIGN_ID),
      limit(100)
    );
    const unsubDonations = onSnapshot(
      donationsQuery,
      (snap) => {
        const list: DonationRecord[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<DonationRecord, 'id'>),
          id: d.id,
        }));
        list.sort(
          (a, b) => toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt)
        );
        setDonations(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'donations');
      }
    );

    const messagesQuery = query(
      collection(db, 'messages'),
      where('campaignId', '==', CAMPAIGN_ID),
      limit(100)
    );
    const unsubMessages = onSnapshot(
      messagesQuery,
      (snap) => {
        const list: SupportMessage[] = snap.docs.map((d) => ({
          ...(d.data() as Omit<SupportMessage, 'id'>),
          id: d.id,
        }));
        list.sort(
          (a, b) => toTimestampMillis(b.createdAt) - toTimestampMillis(a.createdAt)
        );
        setMessages(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'messages');
      }
    );

    return () => {
      unsubCampaign();
      unsubDonations();
      unsubMessages();
    };
  }, [authReady]);

  const totalRaised = useMemo(() => {
    const sum = donations.reduce((acc, d) => {
      if (d.currency === campaign.currency) {
        return acc + Number(d.amount || 0);
      }
      return acc;
    }, 0);
    return Number(campaign.initialRaised || 0) + sum;
  }, [donations, campaign.initialRaised, campaign.currency]);

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Sesión iniciada.');
    } catch {
      showToast('No se pudo iniciar sesión.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    showToast('Sesión cerrada.');
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      showToast('Enlace copiado para compartir.');
      window.setTimeout(() => setShareCopied(false), 2400);
    } catch {
      showToast('Copia la dirección desde el navegador.');
    }
  };

  const handleSaveCampaign = async (
    next: Omit<CampaignData, 'updatedAt' | 'updatedByUid'>
  ) => {
    if (!user) return;
    const path = `campaigns/${CAMPAIGN_ID}`;
    try {
      await setDoc(doc(db, 'campaigns', CAMPAIGN_ID), {
        ...next,
        id: CAMPAIGN_ID,
        updatedByUid: user.uid,
        updatedAt: serverTimestamp(),
      });
      showToast('Campaña actualizada.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const handleSubmitDonation = async (payload: {
    id?: string;
    displayName: string;
    isAnonymous: boolean;
    amount: number;
    currency: CurrencyCode;
    method: DonationMethod;
    note: string;
  }) => {
    if (!user) return;
    if (payload.id) {
      const path = `donations/${payload.id}`;
      try {
        await updateDoc(doc(db, 'donations', payload.id), {
          displayName: payload.displayName,
          isAnonymous: payload.isAnonymous,
          amount: payload.amount,
          currency: payload.currency,
          method: payload.method,
          note: payload.note,
          updatedAt: serverTimestamp(),
        });
        showToast('Aporte actualizado.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
      return;
    }

    try {
      await addDoc(collection(db, 'donations'), {
        campaignId: CAMPAIGN_ID,
        authorUid: user.uid,
        displayName: payload.displayName,
        isAnonymous: payload.isAnonymous,
        amount: payload.amount,
        currency: payload.currency,
        method: payload.method,
        note: payload.note,
        status: 'registered',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      showToast('Gracias por tu aporte.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'donations');
    }
  };

  const handleToggleDonationStatus = async (donation: DonationRecord) => {
    if (!isAdmin) return;
    const nextStatus = donation.status === 'confirmed' ? 'registered' : 'confirmed';
    const path = `donations/${donation.id}`;
    try {
      await updateDoc(doc(db, 'donations', donation.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
      showToast(
        nextStatus === 'confirmed'
          ? 'Aporte confirmado.'
          : 'Aporte marcado como registrado.'
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteDonation = async (donation: DonationRecord) => {
    const path = `donations/${donation.id}`;
    try {
      await deleteDoc(doc(db, 'donations', donation.id));
      showToast('Aporte eliminado.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  const handleSubmitMessage = async (payload: {
    authorName: string;
    relationship: string;
    body: string;
    isAnonymous: boolean;
  }) => {
    if (!user) return;
    try {
      await addDoc(collection(db, 'messages'), {
        campaignId: CAMPAIGN_ID,
        authorUid: user.uid,
        authorName: payload.authorName,
        relationship: payload.relationship,
        body: payload.body,
        isAnonymous: payload.isAnonymous,
        createdAt: serverTimestamp(),
      });
      showToast('Mensaje publicado.');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    }
  };

  const handleDeleteMessage = async (message: SupportMessage) => {
    const path = `messages/${message.id}`;
    try {
      await deleteDoc(doc(db, 'messages', message.id));
      showToast('Mensaje eliminado.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF7F0] text-[#132238] flex flex-col">
      <Header
        onDonateClick={() => {
          setEditingDonation(null);
          setDonateModalOpen(true);
        }}
      />

      <main className="flex-1">
        <HeroSection
          campaign={campaign}
          totalRaised={totalRaised}
          supportersCount={donations.length}
          onDonateClick={() => {
            setEditingDonation(null);
            setDonateModalOpen(true);
          }}
        />

        <StorySection campaign={campaign} />

        <HowToHelpSection
          campaign={campaign}
          onDonateClick={() => {
            setEditingDonation(null);
            setDonateModalOpen(true);
          }}
          onShareClick={handleShare}
          shareCopied={shareCopied}
        />

        <CommunitySection
          campaign={campaign}
          donations={donations}
          messages={messages}
          currentUserUid={user?.uid ?? null}
          isAdmin={isAdmin}
          loadingData={loadingData}
          onDonateClick={() => {
            setEditingDonation(null);
            setDonateModalOpen(true);
          }}
          onEditDonation={(donation) => {
            setEditingDonation(donation);
            setDonateModalOpen(true);
          }}
          onDeleteDonation={handleDeleteDonation}
          onToggleDonationStatus={handleToggleDonationStatus}
          onWriteMessageClick={() => setMessageModalOpen(true)}
          onDeleteMessage={handleDeleteMessage}
        />
      </main>

      <Footer
        isSignedIn={user !== null}
        shareCopied={shareCopied}
        onShareClick={handleShare}
        onOpenOrganizer={() => setOrganizerOpen(true)}
        onSignOut={handleSignOut}
      />

      <DonationModal
        open={donateModalOpen}
        campaign={campaign}
        campaignExists={campaignExists}
        user={user}
        editingDonation={editingDonation}
        onClose={() => {
          setDonateModalOpen(false);
          setEditingDonation(null);
        }}
        onSignIn={handleSignIn}
        onOpenOrganizer={() => setOrganizerOpen(true)}
        onSubmit={handleSubmitDonation}
      />

      <MessageModal
        open={messageModalOpen}
        campaignExists={campaignExists}
        user={user}
        onClose={() => setMessageModalOpen(false)}
        onSignIn={handleSignIn}
        onOpenOrganizer={() => setOrganizerOpen(true)}
        onSubmit={handleSubmitMessage}
      />

      <OrganizerDrawer
        open={organizerOpen}
        campaign={campaign}
        campaignExists={campaignExists}
        user={user}
        isAdmin={isAdmin}
        onClose={() => setOrganizerOpen(false)}
        onSignIn={handleSignIn}
        onSaveCampaign={handleSaveCampaign}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 bg-[#0D2B5B] text-white text-sm rounded-md border border-white/15"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SolidarityApp />
    </ErrorBoundary>
  );
}
