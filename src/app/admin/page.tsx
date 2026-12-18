"use client";
import { useState, useEffect, useRef } from "react";
import { storage, Player, Team, GameEvent, Product, Ticket, Application, TicketTier, EventSession, AppNotification, EmailLog, WithdrawalRequest, DailyChallenge, DiscountCode } from "@/lib/storage";
import { getPlayerAvatarSVG } from "../login/page";
import { showToast } from "@/lib/toast";

const getTeamLogoSVG = (logoKey: string, size = 24) => {
  if (logoKey === "shield") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-primary)" }}>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    );
  }
  if (logoKey === "crown") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#eab308" }}>
        <path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z" />
        <path d="M3 20h18" />
      </svg>
    );
  }
  if (logoKey === "target") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#ef4444" }}>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="6" />
        <circle cx="12" cy="12" r="2" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
};

const getProductSVG = (imageKey: string, size = 32) => {
  if (imageKey === "chess") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--text-primary)" }}>
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    );
  }
  if (imageKey === "jenga") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-secondary)" }}>
        <rect x="3" y="3" width="18" height="4" rx="1" />
        <rect x="5" y="10" width="14" height="4" rx="1" />
        <rect x="3" y="17" width="18" height="4" rx="1" />
      </svg>
    );
  }
  if (imageKey === "catan") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#d97706" }}>
        <path d="M12 2l9 4.9v10.2L12 22l-9-4.9V6.9L12 2z" />
        <path d="M12 22V12" />
        <path d="M12 12L3 6.9" />
        <path d="M12 12l9-5.1" />
      </svg>
    );
  }
  if (imageKey === "puzzle") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-primary)" }}>
        <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
        <path d="M12 6v6l4 2" />
      </svg>
    );
  }
  if (imageKey === "bundle") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#818cf8" }}>
        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
        <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
        <line x1="12" y1="22.08" x2="12" y2="12" />
      </svg>
    );
  }
  if (imageKey === "mat") {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "var(--accent-primary)" }}>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <line x1="2" y1="12" x2="22" y2="12" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
      <line x1="2" y1="10" x2="22" y2="10" />
      <path d="M12 17V3" />
    </svg>
  );
};

interface FormSession {
  startDate: string;
  endDate: string;
  startTime: string;
  endTime: string;
}

export default function AdminDashboard() {
  const [isAdmin, setIsAdmin] = useState(false);
  const [accessCode, setAccessCode] = useState("");
  const [activeTab, setActiveTab] = useState<"analytics" | "players" | "teams" | "events" | "tickets" | "shop" | "settings" | "notifications" | "daily_games" | "registered_users" | "game_analytics" | "donors" | "discount_codes">("analytics");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  // Synced States
  const [players, setPlayers] = useState<Player[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [events, setEvents] = useState<GameEvent[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  const [challenges, setChallenges] = useState<DailyChallenge[]>([]);
  const [discountCodes, setDiscountCodes] = useState<DiscountCode[]>([]);

  // Discount Codes Form state
  const [newDcCode, setNewDcCode] = useState("");
  const [newDcPercentage, setNewDcPercentage] = useState<number | "">(50);
  const [newDcScope, setNewDcScope] = useState<"events" | "shop" | "both">("both");
  const [newDcMaxUses, setNewDcMaxUses] = useState<number | "">(10);

  // Editing challenge state
  const [editingChallenge, setEditingChallenge] = useState<DailyChallenge | null>(null);
  const [challengeEditContent, setChallengeEditContent] = useState("");

  // Selection state - Tickets per event
  const [selectedCheckInEventId, setSelectedCheckInEventId] = useState<string | null>(null);
  const [ticketSearch, setTicketSearch] = useState("");
  const [eventSearchQuery, setEventSearchQuery] = useState("");
  const [playerSearchQuery, setPlayerSearchQuery] = useState("");
  const [playerFilter, setPlayerFilter] = useState<"all" | "registered">("all");

  // Form states - Players
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerEmail, setNewPlayerEmail] = useState("");
  const [newPlayerRole, setNewPlayerRole] = useState<"player" | "captain" | "admin">("player");
  const [newPlayerTeam, setNewPlayerTeam] = useState("");
  const [pointModifiers, setPointModifiers] = useState<{ [playerId: string]: number }>({});

  // Admin Wallet modification Overlay states
  const [selectedWalletPlayer, setSelectedWalletPlayer] = useState<Player | null>(null);
  const [adminWalletType, setAdminWalletType] = useState<"cash" | "voucher">("voucher");
  const [adminWalletAction, setAdminWalletAction] = useState<"credit" | "debit">("credit");
  const [adminWalletAmount, setAdminWalletAmount] = useState<number | "">("");
  const [adminWalletReason, setAdminWalletReason] = useState("");

  // Wallet ID lookup forms
  const [lookupWalletId, setLookupWalletId] = useState("");
  const [lookupWalletType, setLookupWalletType] = useState<"cash" | "voucher">("voucher");
  const [lookupWalletAmount, setLookupWalletAmount] = useState<number | "">("");
  const [lookupWalletReason, setLookupWalletReason] = useState("");

  // Form states - Teams
  const [newTeamName, setNewTeamName] = useState("");
  const [newTeamCaptain, setNewTeamCaptain] = useState("");
  const [newTeamLogo, setNewTeamLogo] = useState("shield");

  // Form states - Events with dynamic ticket tiers & sessions
  const [newEventTitle, setNewEventTitle] = useState("");
  const [newEventDate, setNewEventDate] = useState("");
  const [newEventTime, setNewEventTime] = useState("");
  const [newEventLocation, setNewEventLocation] = useState("");
  const [newEventPrice, setNewEventPrice] = useState(5000);
  const [newEventDesc, setNewEventDesc] = useState("");
  const [newEventPosterUrl, setNewEventPosterUrl] = useState("");
  const [newEventIsThirdParty, setNewEventIsThirdParty] = useState(false);
  const [newEventThirdPartyUrl, setNewEventThirdPartyUrl] = useState("");
  
  const [newEventTiers, setNewEventTiers] = useState<TicketTier[]>([
    { name: "Standard Entry", price: 5000, capacity: 50 }
  ]);
  const [formSessions, setFormSessions] = useState<FormSession[]>([
    { startDate: "", endDate: "", startTime: "", endTime: "" }
  ]);
  const [isSavingEvent, setIsSavingEvent] = useState(false);
  const [editingEvent, setEditingEvent] = useState<GameEvent | null>(null);
  const [newEventShowRemaining, setNewEventShowRemaining] = useState(false);
  const [partnerModalEvent, setPartnerModalEvent] = useState<GameEvent | null>(null);
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  const requestConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmModal({ title, message, onConfirm });
  };

  // Form states - Products
  const [newProdName, setNewProdName] = useState("");
  const [newProdPrice, setNewProdPrice] = useState(0);
  const [newProdRentPrice, setNewProdRentPrice] = useState(0);
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdCategory, setNewProdCategory] = useState<"Board Games" | "Card Games" | "Puzzles">("Board Games");
  const [newProdImage, setNewProdImage] = useState("https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=500&auto=format&fit=crop&q=60");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Notifications & Withdrawals States
  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
  const [donorRecords, setDonorRecords] = useState<any[]>([]);
  const [dbData, setDbData] = useState<any>(null);

  // Web Push Blast States
  const [pushTitle, setPushTitle] = useState("");
  const [pushMessage, setPushMessage] = useState("");
  const [pushUrl, setPushUrl] = useState("/");
  const [isSendingPush, setIsSendingPush] = useState(false);



  const [adminNotifications, setAdminNotifications] = useState<AppNotification[]>([]);
  const [adminEmails, setAdminEmails] = useState<EmailLog[]>([]);
  const [showAdminNotifDropdown, setShowAdminNotifDropdown] = useState(false);
  const adminNotifDropdownRef = useRef<HTMLDivElement>(null);
  
  // Registered Users Tab State
  const [userActionType, setUserActionType] = useState<"restrict" | "block" | "delete" | null>(null);
  const [userActionTarget, setUserActionTarget] = useState<Player | null>(null);
  const [userActionReason, setUserActionReason] = useState("");
  
  // Game Analytics Tab State
  const [analyticsTimeline, setAnalyticsTimeline] = useState<"overall" | string>("overall");



  const refreshAdminLogs = () => {
    setWithdrawals(storage.getWithdrawals());
    setAdminNotifications(storage.getNotifications());
    setAdminEmails(storage.getEmailLogs());
  };

  useEffect(() => {
    const loadData = async () => {
      // Authenticated session check
      const auth = sessionStorage.getItem("gh_admin_auth");
      if (auth === "true") {
        setIsAdmin(true);
      }
      
      await storage.syncFromServer();
      
      // Load local storage values
      setPlayers(storage.getPlayers());
      setTeams(storage.getTeams());
      setEvents(storage.getEvents());
      setProducts(storage.getProducts());
      setTickets(storage.getTickets());
      
      // Load notifications & withdrawals
      setWithdrawals(storage.getWithdrawals());
      setAdminNotifications(storage.getNotifications());
      setAdminEmails(storage.getEmailLogs());
      setApplications(storage.getApplications());
      setChallenges(storage.getDailyChallenges());
      setDiscountCodes(storage.getDiscountCodes());
      if (storage.getPatreonTransactions) setDonorRecords(storage.getPatreonTransactions());
      setIsLoaded(true);
    };
    loadData();

    // Auto-sync every 30 seconds so new ticket purchases appear without page reload
    const syncInterval = setInterval(async () => {
      await storage.syncFromServer();
      setTickets(storage.getTickets());
      setPlayers(storage.getPlayers());
      setWithdrawals(storage.getWithdrawals());
      setAdminNotifications(storage.getNotifications());
      setAdminEmails(storage.getEmailLogs());
    }, 30000);
    return () => clearInterval(syncInterval);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (accessCode === "GAMESHUT2026") {
      setIsAdmin(true);
      sessionStorage.setItem("gh_admin_auth", "true");
    } else {
      showToast("Invalid Access Code. Access Denied.", "error");
    }
  };

  const handleLogout = () => {
    setIsAdmin(false);
    sessionStorage.removeItem("gh_admin_auth");
  };

  const handleUserActionSubmit = () => {
    if (!userActionTarget || !userActionType || !userActionReason.trim()) return;

    const updatedPlayers = [...players];
    const index = updatedPlayers.findIndex(p => p.id === userActionTarget.id);
    
    if (index !== -1) {
      if (userActionType === "delete") {
        updatedPlayers.splice(index, 1);
      } else {
        updatedPlayers[index] = { ...updatedPlayers[index], status: userActionType === "restrict" ? "restricted" : "blocked" };
      }
      
      storage.setPlayers(updatedPlayers);
      setPlayers(updatedPlayers);
      
      let subject = "";
      let body = "";
      
      if (userActionType === "restrict") {
        subject = "Account Restriction Notice - GamesHut";
        body = `Dear ${userActionTarget.name},\n\nYour account has been restricted.\n\nReason: ${userActionReason}\n\nTo resolve this and restore full access, please contact us at support@gameshut.ng.\n\nBest,\nGamesHut Support`;
      } else if (userActionType === "block") {
        subject = "Account Blocked - GamesHut";
        body = `Dear ${userActionTarget.name},\n\nYour account has been blocked and you can no longer participate in games or events.\n\nReason: ${userActionReason}\n\nIf you believe this is a mistake, please appeal by contacting support@gameshut.ng.\n\nBest,\nGamesHut Support`;
      } else if (userActionType === "delete") {
        subject = "Account Deleted - GamesHut";
        body = `Dear ${userActionTarget.name},\n\nYour account has been permanently deleted.\n\nReason: ${userActionReason}\n\nIf you believe this was done in error, please contact support@gameshut.ng immediately.\n\nBest,\nGamesHut Support`;
      }
      
      storage.addEmailLog(userActionTarget.email, userActionTarget.name, subject, body, "support@gameshut.ng");
      refreshAdminLogs();
      showToast(`User account ${userActionType}ed successfully.`, "success");
    }
    
    setUserActionType(null);
    setUserActionTarget(null);
    setUserActionReason("");
  };
  // Helper to determine status of events based on date string
  const getEventStatus = (dateStr: string): "past" | "active" | "upcoming" => {
    try {
      if (!dateStr || dateStr === "TBD") return "upcoming";
      let checkDateStr = dateStr;
      if (dateStr.includes(" to ")) {
        checkDateStr = dateStr.split(" to ")[1].trim();
      }
      const eventDate = new Date(checkDateStr);
      if (isNaN(eventDate.getTime())) return "upcoming";
      
      const today = new Date();
      eventDate.setHours(0, 0, 0, 0);
      today.setHours(0, 0, 0, 0);
      
      const diffTime = eventDate.getTime() - today.getTime();
      if (diffTime === 0) return "active";
      if (diffTime < 0) return "past";
      return "upcoming";
    } catch {
      return "upcoming";
    }
  };

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayerName || !newPlayerEmail) return;

    // Generate Unique Wallet ID format: GSH-XXXX-XXXX
    const walletId = `GSH-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`;
    const generatedUsername = newPlayerName.toLowerCase().replace(/[^a-z0-9]/g, "") + Math.floor(10 + Math.random() * 90);

    const newPlayer: Player = {
      id: "p_" + Math.random().toString(36).substr(2, 9),
      name: newPlayerName,
      username: generatedUsername,
      email: newPlayerEmail,
      password: "password123",
      role: newPlayerRole,
      teamId: newPlayerTeam || null,
      points: 0,
      walletId: walletId,
      cashWalletBalance: 0,
      voucherWalletBalance: 0,
      transactions: []
    };

    const updated = [...players, newPlayer];
    setPlayers(updated);
    await storage.setPlayers(updated);

    // Reset Form
    setNewPlayerName("");
    setNewPlayerEmail("");
    setNewPlayerRole("player");
    setNewPlayerTeam("");
    showToast(`Player added successfully! Unique Wallet ID: ${walletId}`, "success");
  };

  const handleDeletePlayer = async (id: string) => {
    requestConfirm(
      "Delete Player Profile",
      "Are you sure you want to delete this player? This action is permanent and cannot be undone.",
      async () => {
        const updated = players.filter(p => p.id !== id);
        setPlayers(updated);
        await storage.setPlayers(updated);
        showToast("Player profile deleted successfully.", "success");
      }
    );
  };

  const handleModifyPoints = async (playerId: string, sign: 1 | -1) => {
    // If the input modifier is empty, 0, or undefined, default to modifying by 1 point!
    const val = pointModifiers[playerId];
    const amount = (val === undefined || val === 0) ? 1 : val;
    const delta = amount * sign;
    if (delta === 0) return;

    const updated = players.map(p => {
      if (p.id === playerId) {
        return { ...p, points: Math.max(0, p.points + delta) };
      }
      return p;
    });

    setPlayers(updated);
    await storage.setPlayers(updated);

    // Trigger Notification & Email alerts
    const targetPlayer = players.find(p => p.id === playerId);
    if (targetPlayer) {
      const signLabel = delta > 0 ? "added" : "subtracted";
      storage.addNotification(
        playerId,
        `Points ${delta > 0 ? "Credited" : "Deducted"}`,
        `Admin has ${signLabel} ${Math.abs(delta)} activity points. New Balance: ${Math.max(0, targetPlayer.points + delta)} pts.`,
        "team"
      );
      storage.addEmailLog(
        targetPlayer.email,
        targetPlayer.name,
        `Activity Points Update Alert`,
        `<p>Hello <strong>${targetPlayer.name}</strong>,</p><p>Your activity points standing has been updated by an administrator.</p><p><strong>Action:</strong> ${Math.abs(delta)} points ${signLabel}</p><p><strong>New Points Standing:</strong> ${Math.max(0, targetPlayer.points + delta)} points</p>`,
        "notifications@gameshut.ng"
      );
    }
    
    // Reset inputs
    setPointModifiers(prev => ({ ...prev, [playerId]: 0 }));
    refreshAdminLogs();
  };

  const handleAdminWalletModify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWalletPlayer || !adminWalletAmount || adminWalletAmount <= 0) return;

    const amount = Number(adminWalletAmount);
    const sign = adminWalletAction === "credit" ? 1 : -1;
    const reason = adminWalletReason || (adminWalletAction === "credit" ? "Admin prize credit award" : "Admin wallet debit correction");

    const updated = players.map(p => {
      if (p.id === selectedWalletPlayer.id) {
        const currentTxs = p.transactions || [];
        const newTx = {
          id: "tx_" + Math.random().toString(36).substr(2, 9),
          amount: amount * sign,
          description: reason,
          date: new Date().toISOString().split('T')[0]
        };

        let updatedCash = p.cashWalletBalance || 0;
        let updatedVoucher = p.voucherWalletBalance || 0;

        if (adminWalletType === "cash") {
          updatedCash = Math.max(0, updatedCash + (amount * sign));
        } else {
          updatedVoucher = Math.max(0, updatedVoucher + (amount * sign));
        }

        return {
          ...p,
          cashWalletBalance: updatedCash,
          voucherWalletBalance: updatedVoucher,
          transactions: [...currentTxs, newTx]
        };
      }
      return p;
    });

    setPlayers(updated);
    await storage.setPlayers(updated);

    // Trigger Notification & Email dispatches
    const actionVerb = adminWalletAction === "credit" ? "credited" : "debited";
    const walletLabel = adminWalletType === "cash" ? "cash" : "voucher";
    storage.addNotification(
      selectedWalletPlayer.id,
      `Wallet ${adminWalletAction === "credit" ? "Credited" : "Debited"}`,
      `Admin has ${actionVerb} ₦${amount.toLocaleString()} ${walletLabel} balance. Reason: ${reason}`,
      "wallet"
    );
    storage.addEmailLog(
      selectedWalletPlayer.email,
      selectedWalletPlayer.name,
      `Wallet Transaction Alert: ₦${amount.toLocaleString()}`,
      `<p>Hello <strong>${selectedWalletPlayer.name}</strong>,</p><p>We are notifying you that an administrator has ${actionVerb} your <strong>${walletLabel} balance</strong>.</p><p><strong>Amount:</strong> ₦${amount.toLocaleString()}</p><p><strong>Reason / Reference:</strong> ${reason}</p>`,
      "notifications@gameshut.ng"
    );

    // Reset
    setSelectedWalletPlayer(null);
    setAdminWalletAmount("");
    setAdminWalletReason("");
    refreshAdminLogs();
    showToast("Player wallet updated successfully!", "success");
  };

  const handleLookupWalletCredit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupWalletId || !lookupWalletAmount || lookupWalletAmount <= 0) return;

    const formattedId = lookupWalletId.trim().toUpperCase();
    const playersList = storage.getPlayers();
    const matched = playersList.find(p => p.walletId?.toUpperCase() === formattedId);

    if (!matched) {
      showToast(`No registered player profile matches Wallet ID: ${formattedId}. Please verify the ID format.`, "error");
      return;
    }

    const amount = Number(lookupWalletAmount);
    const reason = lookupWalletReason || "Admin prize credit by ID";

    const updated = players.map(p => {
      if (p.id === matched.id) {
        const currentTxs = p.transactions || [];
        const newTx = {
          id: "tx_" + Math.random().toString(36).substr(2, 9),
          amount: amount,
          description: reason,
          date: new Date().toISOString().split('T')[0]
        };

        let updatedCash = p.cashWalletBalance || 0;
        let updatedVoucher = p.voucherWalletBalance || 0;

        if (lookupWalletType === "cash") {
          updatedCash += amount;
        } else {
          updatedVoucher += amount;
        }

        return {
          ...p,
          cashWalletBalance: updatedCash,
          voucherWalletBalance: updatedVoucher,
          transactions: [...currentTxs, newTx]
        };
      }
      return p;
    });

    setPlayers(updated);
    await storage.setPlayers(updated);

    // Trigger Notification & Email alerts
    const walletLabel = lookupWalletType === "cash" ? "cash" : "voucher";
    storage.addNotification(
      matched.id,
      "Wallet Credited",
      `Admin credited ₦${amount.toLocaleString()} to your ${walletLabel} balance. Reason: ${reason}`,
      "wallet"
    );
    storage.addEmailLog(
      matched.email,
      matched.name,
      `Wallet Credit Receipt: ₦${amount.toLocaleString()}`,
      `<p>Hello <strong>${matched.name}</strong>,</p><p>An administrator has credited your <strong>${walletLabel} balance</strong>.</p><p><strong>Amount:</strong> ₦${amount.toLocaleString()}</p><p><strong>Reason:</strong> ${reason}</p><p><strong>Player ID:</strong> ${formattedId}</p>`,
      "notifications@gameshut.ng"
    );

    // Reset
    setLookupWalletId("");
    setLookupWalletAmount("");
    setLookupWalletReason("");
    refreshAdminLogs();
    showToast(`Successfully credited ₦${amount.toLocaleString()} to ${matched.name} (${formattedId})!`, "success");
  };

  const handleAddTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamName || !newTeamCaptain) return;

    const newTeam: Team = {
      id: "t_" + Math.random().toString(36).substr(2, 9),
      name: newTeamName,
      captain: newTeamCaptain,
      logo: newTeamLogo
    };

    const updated = [...teams, newTeam];
    setTeams(updated);
    await storage.setTeams(updated);

    setNewTeamName("");
    setNewTeamCaptain("");
    setNewTeamLogo("shield");
    showToast("Team created successfully!", "success");
  };

  const handleDeleteTeam = async (id: string) => {
    requestConfirm(
      "Delete Team",
      "Are you sure you want to delete this team? All registered roster members will be set back to Free Agents.",
      async () => {
        const updatedTeams = teams.filter(t => t.id !== id);
        setTeams(updatedTeams);
        await storage.setTeams(updatedTeams);

        // Release players
        const updatedPlayers = players.map(p => p.teamId === id ? { ...p, teamId: null } : p);
        setPlayers(updatedPlayers);
        await storage.setPlayers(updatedPlayers);
        showToast("Team deleted successfully. Roster released.", "success");
      }
    );
  };

  const handleAwardTeamWin = async (teamId: string) => {
    const team = teams.find(t => t.id === teamId);
    if (!team) return;
    
    requestConfirm(
      "Award Team Win",
      `Are you sure you want to award a victory win to ${team.name}? Every player currently on this team will receive +5 points, and the team standings score will increase by 5.`,
      async () => {
        const updatedPlayers = players.map(p => {
          if (p.teamId === teamId) {
            return { ...p, points: p.points + 5 };
          }
          return p;
        });
        setPlayers(updatedPlayers);
        await storage.setPlayers(updatedPlayers);

        const updatedTeams = teams.map(t => {
          if (t.id === teamId) {
            return { ...t, points: (t.points || 0) + 5 };
          }
          return t;
        });
        setTeams(updatedTeams);
        await storage.setTeams(updatedTeams);

        showToast(`Successfully awarded 5 points to all players of ${team.name} and updated team standings!`, "success");
      }
    );
  };

  const handleApproveApplication = async (appId: string) => {
    const app = applications.find(a => a.id === appId);
    if (!app) return;

    // Apply the 4 points transfer penalty deduction rule
    const pointsDeduction = 4;

    const updatedPlayers = players.map(p => {
      if (p.id === app.playerId) {
        return { ...p, teamId: app.targetTeamId, points: Math.max(0, p.points - pointsDeduction) };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    await storage.setPlayers(updatedPlayers);

    const updatedApps = applications.map(a => a.id === appId ? { ...a, status: "approved" as const } : a);
    setApplications(updatedApps);
    await storage.setApplications(updatedApps);
    showToast(`Transfer request approved! Roster reassigned with a 4 points deduction penalty.`, "success");
  };

  const handleDeclineApplication = async (appId: string) => {
    const updatedApps = applications.map(a => a.id === appId ? { ...a, status: "declined" as const } : a);
    setApplications(updatedApps);
    await storage.setApplications(updatedApps);
    showToast("Transfer request declined.", "error");
  };

  // dynamic ticket tier managers
  const handleAddTierRow = () => {
    setNewEventTiers([...newEventTiers, { name: "", price: 0, capacity: 50 }]);
  };
  const handleRemoveTierRow = (idx: number) => {
    setNewEventTiers(newEventTiers.filter((_, i) => i !== idx));
  };
  const handleTierRowChange = (idx: number, field: "name" | "price" | "capacity", val: string | number) => {
    setNewEventTiers(newEventTiers.map((tier, i) => {
      if (i === idx) {
        return { ...tier, [field]: val };
      }
      return tier;
    }));
  };

  // dynamic session managers
  const formatTimeWithAMPM = (time24: string) => {
    if (!time24) return "TBD";
    const parts = time24.split(":");
    if (parts.length < 2) return time24;
    const hour = parseInt(parts[0]);
    const min = parts[1];
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 === 0 ? 12 : hour % 12;
    const displayHourStr = displayHour < 10 ? `0${displayHour}` : `${displayHour}`;
    return `${displayHourStr}:${min} ${ampm}`;
  };

  const formatDateString = (dateStr: string) => {
    if (!dateStr) return "TBD";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  };

  const handleAddSessionRow = () => {
    setFormSessions([...formSessions, { startDate: "", endDate: "", startTime: "", endTime: "" }]);
  };
  const handleRemoveSessionRow = (idx: number) => {
    setFormSessions(formSessions.filter((_, i) => i !== idx));
  };
  const handleSessionRowChange = (idx: number, field: keyof FormSession, val: string) => {
    setFormSessions(formSessions.map((sess, i) => i === idx ? { ...sess, [field]: val } : sess));
  };

  const handlePosterFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.7);
          setNewEventPosterUrl(compressedDataUrl);
        } else {
          setNewEventPosterUrl(readerEvent.target?.result as string);
        }
      };
      img.src = readerEvent.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle || !newEventLocation) return;

    // Filter valid ticket tiers and sessions
    const validTiers = newEventTiers.filter(t => t.name.trim() !== "");
    
    // Map formSessions to EventSession format
    const validSessions = formSessions
      .filter(s => s.startDate.trim() !== "")
      .map(s => {
        const dateStr = s.startDate === s.endDate || !s.endDate
          ? formatDateString(s.startDate)
          : `${formatDateString(s.startDate)} to ${formatDateString(s.endDate)}`;
        
        const timeStr = s.startTime && s.endTime
          ? `${formatTimeWithAMPM(s.startTime)} - ${formatTimeWithAMPM(s.endTime)}`
          : s.startTime
            ? formatTimeWithAMPM(s.startTime)
            : "TBD";

        return {
          date: dateStr,
          time: timeStr
        };
      });

    // Core fallback values
    const primaryDate = validSessions[0]?.date || newEventDate || "TBD";
    const primaryTime = validSessions[0]?.time || newEventTime || "TBD";
    const basePrice = validTiers[0]?.price || newEventPrice || 0;

    setIsSavingEvent(true);
    try {
      if (editingEvent) {
        const updated = events.map(ev => ev.id === editingEvent.id ? {
          ...ev,
          title: newEventTitle,
          date: primaryDate,
          time: primaryTime,
          location: newEventLocation,
          price: newEventIsThirdParty ? 0 : basePrice,
          description: newEventDesc,
          posterUrl: newEventPosterUrl || undefined,
          tiers: (!newEventIsThirdParty && validTiers.length > 0) ? validTiers : undefined,
          sessions: validSessions.length > 0 ? validSessions : undefined,
          isThirdParty: newEventIsThirdParty,
          thirdPartyUrl: newEventIsThirdParty ? newEventThirdPartyUrl : undefined,
          rawSessions: formSessions,
          showRemainingCount: newEventShowRemaining
        } : ev);
        setEvents(updated);
        const syncRes = await storage.setEvents(updated);
        setEditingEvent(null);
        setNewEventShowRemaining(false);
        if (syncRes && !syncRes.success) {
          showToast(`Warning: Updated locally, but cloud sync failed: ${syncRes.error}`, "error");
        } else {
          showToast("Event updated successfully!", "success");
        }
      } else {
        const newEv: GameEvent = {
          id: "e_" + Math.random().toString(36).substr(2, 9),
          title: newEventTitle,
          date: primaryDate,
          time: primaryTime,
          location: newEventLocation,
          price: newEventIsThirdParty ? 0 : basePrice,
          description: newEventDesc,
          posterUrl: newEventPosterUrl || undefined,
          tiers: (!newEventIsThirdParty && validTiers.length > 0) ? validTiers : undefined,
          sessions: validSessions.length > 0 ? validSessions : undefined,
          isThirdParty: newEventIsThirdParty,
          thirdPartyUrl: newEventIsThirdParty ? newEventThirdPartyUrl : undefined,
          rawSessions: formSessions,
          showRemainingCount: newEventShowRemaining
        };

        const updated = [...events, newEv];
        setEvents(updated);
        const syncRes = await storage.setEvents(updated);
        setNewEventShowRemaining(false);
        if (syncRes && !syncRes.success) {
          showToast(`Warning: Scheduled locally, but cloud sync failed: ${syncRes.error}`, "error");
        } else {
          showToast("Event scheduled successfully!", "success");
        }
      }

      // Reset Form
      setNewEventTitle("");
      setNewEventDate("");
      setNewEventTime("");
      setNewEventLocation("");
      setNewEventPrice(5000);
      setNewEventDesc("");
      setNewEventPosterUrl("");
      setNewEventTiers([{ name: "Standard Entry", price: 5000 }]);
      setFormSessions([{ startDate: "", endDate: "", startTime: "", endTime: "" }]);
      setNewEventIsThirdParty(false);
      setNewEventThirdPartyUrl("");
      setNewEventShowRemaining(false);
    } catch (err: any) {
      showToast("Error saving event: " + (err?.message || "Unknown error"), "error");
    } finally {
      setIsSavingEvent(false);
    }
  };

  const parseDateToInputFormat = (dateStr: string): string => {
    if (!dateStr || dateStr === "TBD") return "";
    const primary = dateStr.split(" to ")[0];
    const d = new Date(primary);
    if (!isNaN(d.getTime())) {
      return d.toISOString().split("T")[0];
    }
    return "";
  };

  const parseEndDateToInputFormat = (dateStr: string): string => {
    if (!dateStr || dateStr === "TBD") return "";
    const parts = dateStr.split(" to ");
    if (parts.length > 1) {
      const d = new Date(parts[1]);
      if (!isNaN(d.getTime())) {
        return d.toISOString().split("T")[0];
      }
    }
    return "";
  };

  const parseTimeToInputFormat = (timeStr: string): string => {
    if (!timeStr || timeStr === "TBD") return "";
    const primary = timeStr.split(" - ")[0];
    const match = primary.match(/(\d+):(\d+)\s*(AM|PM)/i);
    if (match) {
      let hour = parseInt(match[1]);
      const min = match[2];
      const ampm = match[3].toUpperCase();
      if (ampm === "PM" && hour < 12) hour += 12;
      if (ampm === "AM" && hour === 12) hour = 0;
      const hourStr = hour < 10 ? `0${hour}` : `${hour}`;
      return `${hourStr}:${min}`;
    }
    return "";
  };

  const parseEndTimeToInputFormat = (timeStr: string): string => {
    if (!timeStr || timeStr === "TBD") return "";
    const parts = timeStr.split(" - ");
    if (parts.length > 1) {
      const match = parts[1].match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (match) {
        let hour = parseInt(match[1]);
        const min = match[2];
        const ampm = match[3].toUpperCase();
        if (ampm === "PM" && hour < 12) hour += 12;
        if (ampm === "AM" && hour === 12) hour = 0;
        const hourStr = hour < 10 ? `0${hour}` : `${hour}`;
        return `${hourStr}:${min}`;
      }
    }
    return "";
  };

  const handleStartEditEvent = (ev: GameEvent) => {
    setEditingEvent(ev);
    setNewEventTitle(ev.title);
    setNewEventLocation(ev.location);
    setNewEventPrice(ev.price);
    setNewEventDesc(ev.description);
    setNewEventPosterUrl(ev.posterUrl || "");
    setNewEventIsThirdParty(!!ev.isThirdParty);
    setNewEventThirdPartyUrl(ev.thirdPartyUrl || "");
    setNewEventTiers(ev.tiers && ev.tiers.length > 0 ? ev.tiers : [{ name: "Standard Entry", price: ev.price }]);
    setNewEventShowRemaining(!!ev.showRemainingCount);
    
    if (ev.rawSessions && ev.rawSessions.length > 0) {
      setFormSessions(ev.rawSessions);
    } else if (ev.sessions && ev.sessions.length > 0) {
      setFormSessions(ev.sessions.map(s => ({
        startDate: parseDateToInputFormat(s.date),
        endDate: parseEndDateToInputFormat(s.date),
        startTime: parseTimeToInputFormat(s.time),
        endTime: parseEndTimeToInputFormat(s.time)
      })));
    } else {
      setFormSessions([{
        startDate: parseDateToInputFormat(ev.date),
        endDate: parseEndDateToInputFormat(ev.date),
        startTime: parseTimeToInputFormat(ev.time),
        endTime: parseEndTimeToInputFormat(ev.time)
      }]);
    }
    
    const formElement = document.getElementById("new-event-title");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
      formElement.focus();
    }
  };

  const handleCancelEditEvent = () => {
    setEditingEvent(null);
    setNewEventTitle("");
    setNewEventDate("");
    setNewEventTime("");
    setNewEventLocation("");
    setNewEventPrice(5000);
    setNewEventDesc("");
    setNewEventPosterUrl("");
    setNewEventTiers([{ name: "Standard Entry", price: 5000 }]);
    setFormSessions([{ startDate: "", endDate: "", startTime: "", endTime: "" }]);
    setNewEventIsThirdParty(false);
    setNewEventThirdPartyUrl("");
    setNewEventShowRemaining(false);
  };

  const handleDeleteEvent = async (id: string) => {
    requestConfirm(
      "Delete Event",
      "Are you sure you want to delete this event from the calendar? All active pass reservations will remain logged in database.",
      async () => {
        try {
          const deleted = JSON.parse(localStorage.getItem("gh_deleted_events") || "[]");
          if (!deleted.includes(id)) {
            deleted.push(id);
            localStorage.setItem("gh_deleted_events", JSON.stringify(deleted));
          }
        } catch (e) {}

        const updated = events.filter(e => e.id !== id);
        setEvents(updated);
        const res = await storage.setEvents(updated);
        if (editingEvent && editingEvent.id === id) {
          handleCancelEditEvent();
        }
        if (res && !res.success) {
          showToast(`Warning: Event deleted locally, but cloud sync returned: ${res.error}`, "error");
        } else {
          showToast("Event deleted successfully.", "success");
        }
      }
    );
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProdName || !newProdPrice) return;

    if (editingProduct) {
      const updated = products.map(p => p.id === editingProduct.id ? {
        ...p,
        name: newProdName,
        price: Number(newProdPrice),
        rentPrice: Number(newProdRentPrice),
        description: newProdDesc,
        category: newProdCategory,
        image: newProdImage
      } : p);
      setProducts(updated);
      await storage.setProducts(updated);
      setEditingProduct(null);
      showToast("Product updated successfully!", "success");
    } else {
      const newPr: Product = {
        id: "p_" + Math.random().toString(36).substr(2, 9),
        name: newProdName,
        price: Number(newProdPrice),
        rentPrice: Number(newProdRentPrice),
        description: newProdDesc,
        category: newProdCategory,
        image: newProdImage
      };

      const updated = [...products, newPr];
      setProducts(updated);
      await storage.setProducts(updated);
      showToast("Product added successfully!", "success");
    }

    setNewProdName("");
    setNewProdPrice(0);
    setNewProdRentPrice(0);
    setNewProdDesc("");
    setNewProdCategory("Board Games");
    setNewProdImage("https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=500&auto=format&fit=crop&q=60");
  };

  const handleStartEditProduct = (pr: Product) => {
    setEditingProduct(pr);
    setNewProdName(pr.name);
    setNewProdPrice(pr.price);
    setNewProdRentPrice(pr.rentPrice || 0);
    setNewProdDesc(pr.description || "");
    setNewProdCategory(pr.category as any);
    setNewProdImage(pr.image);
    // Smooth scroll to the product form
    const formElement = document.getElementById("new-product-name");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
      formElement.focus();
    }
  };

  const handleCancelEditProduct = () => {
    setEditingProduct(null);
    setNewProdName("");
    setNewProdPrice(0);
    setNewProdRentPrice(0);
    setNewProdDesc("");
    setNewProdCategory("Board Games");
    setNewProdImage("https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?w=500&auto=format&fit=crop&q=60");
  };

  const handleDeleteProduct = async (id: string) => {
    requestConfirm(
      "Delete Shop Item",
      "Are you sure you want to delete this game product from the catalog? This cannot be undone.",
      async () => {
        const updated = products.filter(p => p.id !== id);
        setProducts(updated);
        await storage.setProducts(updated);
        if (editingProduct && editingProduct.id === id) {
          handleCancelEditProduct();
        }
        showToast("Product deleted successfully.", "success");
      }
    );
  };

  const handleCheckIn = async (ticketId: string) => {
    const ticket = tickets.find(t => t.id === ticketId);
    if (!ticket) return;
    if (ticket.status === "checked_in") return;

    // 1. Mark ticket as checked_in
    const updatedTickets = tickets.map(t => t.id === ticketId ? { ...t, status: "checked_in" as const } : t);
    setTickets(updatedTickets);
    await storage.setTickets(updatedTickets);

    // 2. Add 5 points reward to the player
    const playersList = storage.getPlayers();
    const matchedPlayer = playersList.find(
      p => p.id === ticket.playerId ||
           p.email.toLowerCase() === ticket.buyerEmail.toLowerCase() ||
           p.name.toLowerCase() === ticket.buyerName.toLowerCase()
    );

    if (matchedPlayer) {
      const updatedPlayers = playersList.map(p => {
        if (p.id === matchedPlayer.id) {
          return { ...p, points: p.points + 5 };
        }
        return p;
      });
      setPlayers(updatedPlayers);
      await storage.setPlayers(updatedPlayers);
      showToast(`Check-in successful! 5 points have been credited to ${matchedPlayer.name}'s leaderboard score.`, "success");
    } else {
      showToast("Check-in marked, but no linked player profile was found for this ticket email or name.", "error");
    }
  };

  const handleFactoryReset = () => {
    requestConfirm(
      "Factory Reset Database",
      "WARNING: This action will completely erase all current custom admin listings, registrations, events, products, and score edits, restoring the database back to standard pitch-deck defaults. Proceed?",
      () => {
        storage.factoryReset();
        showToast("System database reset successfully!", "success");
        // Reload state
        setPlayers(storage.getPlayers());
        setTeams(storage.getTeams());
        setEvents(storage.getEvents());
        setProducts(storage.getProducts());
        setTickets(storage.getTickets());
        setApplications(storage.getApplications());
        setSelectedCheckInEventId(null);
        refreshAdminLogs();
      }
    );
  };

  const handleApproveWithdrawal = async (id: string) => {
    const allWds = storage.getWithdrawals();
    const target = allWds.find(w => w.id === id);
    if (!target || target.status !== "pending") return;

    const updatedWds = allWds.map(w => w.id === id ? { ...w, status: "approved" as const } : w);
    await storage.setWithdrawalRequests(updatedWds);

    const playersList = storage.getPlayers();
    const player = playersList.find(p => p.id === target.playerId);
    if (player) {
      storage.addNotification(
        player.id,
        "Withdrawal Approved",
        `Your withdrawal of ₦${target.amount.toLocaleString()} has been approved and paid out.`,
        "wallet"
      );
      storage.addNotification(
        "admin",
        "Withdrawal Approved",
        `Withdrawal request ${id} for ${player.name} was approved.`,
        "wallet"
      );
      storage.addEmailLog(
        player.email,
        player.name,
        "Withdrawal Processed & Paid",
        `<p>Hello <strong>${player.name}</strong>,</p><p>Your withdrawal request for <strong>₦${target.amount.toLocaleString()}</strong> has been approved and successfully paid out to your bank account.</p><p><strong>Account:</strong> ${target.paymentDetails}</p><p>Thank you for gaming with GamesHut!</p>`,
        "notifications@gameshut.ng"
      );
    }

    refreshAdminLogs();
    showToast("Withdrawal request approved successfully.", "success");
  };

  const handleDeclineWithdrawal = async (id: string) => {
    const allWds = storage.getWithdrawals();
    const target = allWds.find(w => w.id === id);
    if (!target || target.status !== "pending") return;

    const updatedWds = allWds.map(w => w.id === id ? { ...w, status: "declined" as const } : w);
    await storage.setWithdrawalRequests(updatedWds);

    // Refund cash back
    const playersList = storage.getPlayers();
    const updatedPlayers = playersList.map(p => {
      if (p.id === target.playerId) {
        const currentTxs = p.transactions || [];
        const refundTx = {
          id: "tx_" + Math.random().toString(36).substr(2, 9),
          amount: target.amount,
          description: `Refund: Declined Withdrawal Request (${target.id})`,
          date: new Date().toISOString().split('T')[0]
        };
        return {
          ...p,
          cashWalletBalance: p.cashWalletBalance + target.amount,
          transactions: [...currentTxs, refundTx]
        };
      }
      return p;
    });

    setPlayers(updatedPlayers);
    await storage.setPlayers(updatedPlayers);

    const player = updatedPlayers.find(p => p.id === target.playerId);
    if (player) {
      storage.addNotification(
        player.id,
        "Withdrawal Declined",
        `Your withdrawal of ₦${target.amount.toLocaleString()} was declined. The funds have been refunded to your cash balance.`,
        "wallet"
      );
      storage.addNotification(
        "admin",
        "Withdrawal Declined",
        `Withdrawal request ${id} for ${player.name} was declined and refunded.`,
        "wallet"
      );
      storage.addEmailLog(
        player.email,
        player.name,
        "Withdrawal Request Declined",
        `<p>Hello <strong>${player.name}</strong>,</p><p>Your withdrawal request for <strong>₦${target.amount.toLocaleString()}</strong> has been declined.</p><p>The funds have been fully refunded back to your cash wallet balance.</p><p>If you believe this is an error, please reach out to support.</p>`,
        "notifications@gameshut.ng"
      );
    }

    refreshAdminLogs();
    showToast("Withdrawal request declined and funds refunded.", "error");
  };

  const getTeamName = (id: string | null) => {
    if (!id) return "Free Agent";
    const team = teams.find(t => t.id === id);
    return team ? team.name : "Free Agent";
  };

  const getTeamPoints = (teamId: string) => {
    return players
      .filter(p => p.teamId === teamId)
      .reduce((sum, p) => sum + p.points, 0);
  };

  if (!isLoaded) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "#0a0f1e" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
          <div style={{ width: "48px", height: "48px", border: "3px solid rgba(139,92,246,0.3)", borderTopColor: "#8b5cf6", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
          <div style={{ color: "rgba(255,255,255,0.5)", fontSize: "0.95rem", letterSpacing: "0.5px" }}>Initializing admin console...</div>
        </div>
      </div>
    );
  }

  // Authentication Gate
  if (!isAdmin) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", justifyContent: "center", alignItems: "center", background: "linear-gradient(135deg, #0a0f1e 0%, #0f172a 50%, #1a0a2e 100%)", fontFamily: "var(--font-family)" }}>
        {/* Ambient glow */}
        <div style={{ position: "fixed", top: "20%", left: "50%", transform: "translateX(-50%)", width: "500px", height: "300px", background: "radial-gradient(ellipse, rgba(139,92,246,0.12) 0%, transparent 70%)", pointerEvents: "none" }} />
        
        <div className="animate-fade-in" style={{ maxWidth: "420px", width: "100%", margin: "0 20px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "20px", padding: "48px 40px", backdropFilter: "blur(20px)", textAlign: "center" }}>
          {/* Shield icon */}
          <div style={{ width: "72px", height: "72px", background: "linear-gradient(135deg, rgba(139,92,246,0.2), rgba(139,92,246,0.05))", border: "1px solid rgba(139,92,246,0.3)", borderRadius: "18px", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 28px" }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>

          {/* Wordmark */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px", marginBottom: "8px" }}>
            <span style={{ fontSize: "1.4rem", fontWeight: 900, color: "#ffffff", letterSpacing: "-0.5px" }}>Games<span style={{ color: "#8b5cf6" }}>Hut</span></span>
            <span style={{ fontSize: "0.7rem", fontWeight: 700, color: "rgba(255,255,255,0.3)", background: "rgba(139,92,246,0.15)", border: "1px solid rgba(139,92,246,0.25)", padding: "2px 8px", borderRadius: "20px", textTransform: "uppercase", letterSpacing: "1px" }}>Admin</span>
          </div>
          <p style={{ color: "rgba(255,255,255,0.4)", marginBottom: "36px", fontSize: "0.9rem", lineHeight: 1.5 }}>Enter your security credentials to access the control panel.</p>
          
          <form onSubmit={handleLogin}>
            <input 
              id="admin-auth-code"
              type="password"
              placeholder="Enter access code"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value)}
              style={{ width: "100%", padding: "14px 18px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.1)", marginBottom: "16px", textAlign: "center", letterSpacing: "4px", background: "rgba(255,255,255,0.05)", color: "#fff", outline: "none", fontSize: "1.1rem", boxSizing: "border-box", fontFamily: "var(--font-family)" }}
              required
            />
            <button id="admin-auth-submit" type="submit" style={{ width: "100%", padding: "14px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg, #8b5cf6, #7c3aed)", color: "#fff", fontWeight: 800, fontSize: "0.95rem", cursor: "pointer", letterSpacing: "0.5px", fontFamily: "var(--font-family)", transition: "opacity 0.2s" }}>Access Control Panel</button>
          </form>
        </div>
      </div>
    );
  }

  const NAV_TABS = [
    {
      id: "analytics",
      label: "Dashboard",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" />
        </svg>
      )
    },
    {
      id: "players",
      label: "Manual Players",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      )
    },
    {
      id: "registered_users",
      label: "Registered Users",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="8.5" cy="7" r="4" /><polyline points="17 11 19 13 23 9" />
        </svg>
      )
    },
    {
      id: "game_analytics",
      label: "Game Analytics",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20V10" /><path d="M18 20V4" /><path d="M6 20v-4" />
        </svg>
      )
    },
    {
      id: "teams",
      label: "Teams",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      )
    },
    {
      id: "events",
      label: "Events",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      )
    },
    {
      id: "tickets",
      label: "Tickets",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z" />
        </svg>
      )
    },
    {
      id: "shop",
      label: "Shop",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" /><path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      )
    },
    {
      id: "notifications",
      label: "Alerts",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
      )
    },
    {
      id: "settings",
      label: "Settings",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      )
    },
    {
      id: "daily_games",
      label: "Daily Games",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
        </svg>
      )
    },
    {
      id: "discount_codes",
      label: "Discounts",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="19" y1="5" x2="5" y2="19" /><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="17.5" cy="17.5" r="2.5" />
        </svg>
      )
    },
    {
      id: "donors",
      label: "Donors",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
        </svg>
      )
    }
  ];

  const unreadCount = adminNotifications.filter(n => n.userId === "admin" && n.status === "unread").length;
  const TAB_LABELS: Record<string, string> = {
    analytics: "Dashboard & Analytics",
    daily_games: "Daily Games Queue",
    players: "Players & Scores",
    teams: "Team Rosters",
    events: "Events Calendar",
    tickets: "Check-In & Tickets",
    shop: "Shop Inventory",
    notifications: "System Alerts & Logs",
    settings: "System Settings",
    donors: "Donors & Subscriptions",
    discount_codes: "Discount Codes Management"
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#f8fafc", fontFamily: "var(--font-family)" }}>

      {/* ========== MOBILE BACKDROP OVERLAY ========== */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(15, 23, 42, 0.6)",
            backdropFilter: "blur(4px)",
            zIndex: 99
          }}
        />
      )}

      {/* ========== SIDEBAR ========== */}
      <aside 
        className={`admin-sidebar ${mobileMenuOpen ? "open" : ""}`}
        style={{
          width: "240px",
          flexShrink: 0,
          background: "#0f172a",
          display: "flex",
          flexDirection: "column",
          position: "fixed",
          top: 0,
          left: 0,
          height: "100vh",
          zIndex: 100,
          boxShadow: "4px 0 24px rgba(0,0,0,0.15)"
        }}
      >
        {/* Brand */}
        <div style={{ padding: "28px 24px 20px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "4px" }}>
            <div style={{ width: "32px", height: "32px", background: "linear-gradient(135deg, #8b5cf6, #6d28d9)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: "1rem", fontWeight: 800, color: "#fff", letterSpacing: "-0.3px", lineHeight: 1 }}>Games<span style={{ color: "#8b5cf6" }}>Hut</span></div>
              <div style={{ fontSize: "0.65rem", fontWeight: 600, color: "rgba(255,255,255,0.3)", textTransform: "uppercase", letterSpacing: "1.5px" }}>Control Panel</div>
            </div>
          </div>

          {/* Close button inside sidebar on mobile */}
          <button
            type="button"
            className="admin-mobile-toggle"
            onClick={() => setMobileMenuOpen(false)}
            style={{ display: "none", background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer", padding: "4px" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "16px 12px", overflowY: "auto" }}>
          <div style={{ fontSize: "0.65rem", fontWeight: 700, color: "rgba(255,255,255,0.25)", textTransform: "uppercase", letterSpacing: "1.5px", padding: "0 12px", marginBottom: "8px" }}>Navigation</div>
          {NAV_TABS.map(tab => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                type="button"
                onClick={() => { setActiveTab(tab.id as any); setMobileMenuOpen(false); refreshAdminLogs(); }}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "11px 14px",
                  borderRadius: "10px",
                  border: "none",
                  cursor: "pointer",
                  marginBottom: "4px",
                  background: isActive ? "rgba(139,92,246,0.15)" : "transparent",
                  color: isActive ? "#a78bfa" : "rgba(255,255,255,0.45)",
                  fontWeight: isActive ? 700 : 500,
                  fontSize: "0.88rem",
                  fontFamily: "var(--font-family)",
                  textAlign: "left",
                  transition: "all 0.15s",
                  position: "relative"
                }}
              >
                {isActive && (
                  <div style={{ position: "absolute", left: 0, top: "20%", height: "60%", width: "3px", background: "#8b5cf6", borderRadius: "0 3px 3px 0" }} />
                )}
                <span style={{ opacity: isActive ? 1 : 0.6, flexShrink: 0 }}>{tab.icon}</span>
                {tab.label}
                {tab.id === "notifications" && unreadCount > 0 && (
                  <span style={{ marginLeft: "auto", background: "#ef4444", color: "white", fontSize: "0.65rem", fontWeight: 800, minWidth: "18px", height: "18px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 5px" }}>
                    {unreadCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Logout at bottom */}
        <div style={{ padding: "16px 12px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <button
            id="admin-logout-btn"
            type="button"
            onClick={handleLogout}
            style={{ width: "100%", display: "flex", alignItems: "center", gap: "12px", padding: "11px 14px", borderRadius: "10px", border: "none", cursor: "pointer", background: "rgba(239,68,68,0.08)", color: "#f87171", fontWeight: 600, fontSize: "0.88rem", fontFamily: "var(--font-family)", transition: "all 0.15s" }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
            </svg>
            Lock Console
          </button>
        </div>
      </aside>

      {/* ========== MAIN AREA ========== */}
      <div className="admin-main-wrapper" style={{ marginLeft: "240px", flex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>

        {/* Top Bar */}
        <header className="admin-topbar" style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(248,250,252,0.9)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid #e2e8f0",
          padding: "0 32px",
          height: "64px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "20px"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Hamburger Toggle for Mobile */}
            <button
              type="button"
              className="admin-mobile-toggle"
              onClick={() => setMobileMenuOpen(true)}
              style={{ display: "none", background: "white", border: "1px solid #e2e8f0", borderRadius: "10px", width: "40px", height: "40px", alignItems: "center", justifyContent: "center", cursor: "pointer" }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f172a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </button>

            <div>
              <h1 style={{ fontSize: "1.1rem", fontWeight: 800, color: "#0f172a", margin: 0, lineHeight: 1 }}>{TAB_LABELS[activeTab]}</h1>
              <p style={{ fontSize: "0.75rem", color: "#94a3b8", margin: "3px 0 0", fontWeight: 500 }}>GamesHut Admin Control Center</p>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {/* Bell */}
            <div ref={adminNotifDropdownRef} style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setShowAdminNotifDropdown(!showAdminNotifDropdown)}
                style={{ position: "relative", width: "40px", height: "40px", borderRadius: "10px", border: "1px solid #e2e8f0", background: "white", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && (
                  <span style={{ position: "absolute", top: "-4px", right: "-4px", background: "#ef4444", color: "white", fontSize: "0.62rem", fontWeight: 800, minWidth: "18px", height: "18px", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", padding: "0 4px" }}>
                    {unreadCount}
                  </span>
                )}
              </button>
            </div>

            {/* Admin pill */}
            <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "white", border: "1px solid #e2e8f0", padding: "6px 14px 6px 8px", borderRadius: "40px", boxShadow: "0 1px 4px rgba(0,0,0,0.06)" }}>
              <div style={{ width: "28px", height: "28px", background: "linear-gradient(135deg, #8b5cf6, #6d28d9)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <span className="mobile-hidden" style={{ fontSize: "0.82rem", fontWeight: 700, color: "#0f172a" }}>Admin</span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="admin-content-padding" style={{ flex: 1, padding: "32px", overflowY: "auto" }}>
          <div className="animate-fade-in">
        
        {/* TAB 0: ANALYTICS OVERVIEW */}
        {activeTab === "analytics" && (() => {
          // Calculate daily game engagement
          const txs = storage.getXpTransactions();
          const dailyEngagement = new Map<string, Set<string>>(); // Date -> Set of unique user IDs
          txs.forEach(tx => {
            if (tx.userId !== "guest") { // Only count registered users
              const date = tx.createdAt.split('T')[0];
              if (!dailyEngagement.has(date)) {
                dailyEngagement.set(date, new Set());
              }
              dailyEngagement.get(date)!.add(tx.userId);
            }
          });
          
          // Get last 7 days sorted
          const last7Days = Array.from(dailyEngagement.keys()).sort().slice(-7);
          const maxPlayers = Math.max(...last7Days.map(d => dailyEngagement.get(d)!.size), 1);

          return (
          <div style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
            {/* KPI Cards Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "20px" }}>
              <div className="corp-card" style={{ padding: "25px" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 700, textTransform: "uppercase" }}>Registered Players</span>
                <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--text-primary)", marginTop: "10px" }}>{players.length}</div>
              </div>
              <div className="corp-card" style={{ padding: "25px" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 700, textTransform: "uppercase" }}>Roster Groups</span>
                <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--text-primary)", marginTop: "10px" }}>{teams.length}</div>
              </div>
              <div className="corp-card" style={{ padding: "25px" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 700, textTransform: "uppercase" }}>Ticket Passes Issued</span>
                <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--text-primary)", marginTop: "10px" }}>{tickets.length}</div>
              </div>
              <div className="corp-card" style={{ padding: "25px" }}>
                <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 700, textTransform: "uppercase" }}>Ticket Sales Revenue</span>
                <div style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--accent-primary)", marginTop: "10px" }}>
                  ₦{tickets.reduce((sum, t) => sum + t.totalPaid, 0).toLocaleString()}
                </div>
              </div>
            </div>

            {/* Point Distribution Charts */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "30px" }}>
              {/* Team points bar chart */}
              <div className="corp-card" style={{ flex: "2 1 450px", padding: "30px" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>Team Points Spread</h3>
                
                <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                  {teams.map(t => {
                    const pts = getTeamPoints(t.id);
                    const maxPts = Math.max(...teams.map(team => getTeamPoints(team.id)), 1);
                    const percentage = (pts / maxPts) * 100;
                    return (
                      <div key={t.id}>
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.9rem", marginBottom: "6px" }}>
                          <span style={{ color: "var(--text-primary)", fontWeight: 600, display: "flex", alignItems: "center", gap: "8px" }}>
                            {getTeamLogoSVG(t.logo, 18)} {t.name}
                          </span>
                          <strong style={{ color: "var(--accent-primary)" }}>{pts} pts</strong>
                        </div>
                        <div style={{ height: "10px", background: "var(--bg-primary)", borderRadius: "5px", overflow: "hidden" }}>
                          <div style={{ width: `${percentage}%`, height: "100%", background: "var(--accent-primary)", borderRadius: "5px" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Daily Game Engagement Chart */}
              <div className="corp-card" style={{ flex: "1 1 450px", padding: "30px" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: "#10b981"}}><path d="M12 20V10"></path><path d="M18 20V4"></path><path d="M6 20v-4"></path></svg>
                  Daily Game Engagement
                </h3>
                {last7Days.length === 0 ? (
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>No game data available yet.</p>
                ) : (
                  <div style={{ display: "flex", alignItems: "flex-end", gap: "12px", height: "150px", paddingTop: "20px" }}>
                    {last7Days.map(date => {
                      const count = dailyEngagement.get(date)!.size;
                      const percentage = (count / maxPlayers) * 100;
                      return (
                        <div key={date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
                          <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-primary)" }}>{count}</div>
                          <div style={{ 
                            width: "100%", 
                            height: `${percentage}%`, 
                            background: "linear-gradient(to top, #10b981, #34d399)", 
                            borderRadius: "6px 6px 0 0",
                            minHeight: "4px",
                            transition: "height 0.3s ease"
                          }} />
                          <div style={{ fontSize: "0.65rem", color: "var(--text-secondary)", fontWeight: 600, transform: "rotate(-45deg)", marginTop: "5px" }}>
                            {date.split("-").slice(1).join("/")}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* General metrics summary */}
              <div className="corp-card" style={{ flex: "1 1 280px", padding: "30px" }}>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>Activity Summary</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "15px", fontSize: "0.95rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--card-border)", paddingBottom: "10px" }}>
                    <span style={{ color: "var(--text-secondary)" }}>Total Points tallies:</span>
                    <strong style={{ color: "var(--text-primary)" }}>{players.reduce((sum, p) => sum + p.points, 0)} pts</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--card-border)", paddingBottom: "10px" }}>
                    <span style={{ color: "var(--text-secondary)" }}>Checked-in Attendees:</span>
                    <strong style={{ color: "var(--text-primary)" }}>{tickets.filter(t => t.status === "checked_in").length}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid var(--card-border)", paddingBottom: "10px" }}>
                    <span style={{ color: "var(--text-secondary)" }}>Pending check-ins:</span>
                    <strong style={{ color: "var(--text-primary)" }}>{tickets.filter(t => t.status === "purchased").length}</strong>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <span style={{ color: "var(--text-secondary)" }}>Active Shop Items:</span>
                    <strong style={{ color: "var(--text-primary)" }}>{products.length} catalog items</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
          );
        })()}
        {/* TAB: REGISTERED USERS */}
        {activeTab === "registered_users" && (() => {
          const regUsers = players.filter(p => p.hasSignedUp === true);
          return (
            <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
              <div className="corp-card" style={{ padding: "30px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                  <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)" }}>Registered Users ({regUsers.length})</h2>
                </div>
                
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead>
                      <tr style={{ borderBottom: "2px solid var(--card-border)", color: "var(--text-secondary)" }}>
                        <th style={{ padding: "12px 10px" }}>Name</th>
                        <th style={{ padding: "12px 10px" }}>Username</th>
                        <th style={{ padding: "12px 10px" }}>GamesHut ID</th>
                        <th style={{ padding: "12px 10px" }}>Email</th>
                        <th style={{ padding: "12px 10px" }}>Status</th>
                        <th style={{ padding: "12px 10px", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {regUsers.length === 0 ? (
                        <tr><td colSpan={6} style={{ padding: "30px", textAlign: "center", color: "var(--text-secondary)" }}>No registered users found.</td></tr>
                      ) : regUsers.map(u => (
                        <tr key={u.id} style={{ borderBottom: "1px solid var(--card-border)" }}>
                          <td style={{ padding: "16px 10px", fontWeight: 700 }}>{u.name}</td>
                          <td style={{ padding: "16px 10px", color: "var(--text-secondary)" }}>@{u.username}</td>
                          <td style={{ padding: "16px 10px", fontFamily: "monospace", color: "var(--accent-primary)" }}>{u.walletId}</td>
                          <td style={{ padding: "16px 10px" }}>{u.email}</td>
                          <td style={{ padding: "16px 10px" }}>
                            <span style={{ 
                              padding: "4px 8px", borderRadius: "12px", fontSize: "0.8rem", fontWeight: 700,
                              background: u.status === "blocked" ? "rgba(239, 68, 68, 0.1)" : u.status === "restricted" ? "rgba(245, 158, 11, 0.1)" : "rgba(16, 185, 129, 0.1)",
                              color: u.status === "blocked" ? "#ef4444" : u.status === "restricted" ? "#f59e0b" : "#10b981"
                            }}>
                              {(u.status || "active").toUpperCase()}
                            </span>
                          </td>
                          <td style={{ padding: "16px 10px", textAlign: "right" }}>
                            <select 
                              className="input-field" 
                              style={{ width: "auto", display: "inline-block", padding: "6px 10px" }}
                              onChange={(e) => {
                                if (e.target.value) {
                                  setUserActionType(e.target.value as any);
                                  setUserActionTarget(u);
                                  e.target.value = "";
                                }
                              }}
                            >
                              <option value="">Action...</option>
                              {u.status !== "restricted" && <option value="restrict">Restrict Account</option>}
                              {u.status !== "blocked" && <option value="block">Block Account</option>}
                              <option value="delete">Delete Permanently</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Action Modal */}
              {userActionType && userActionTarget && (
                <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999 }}>
                  <div style={{ background: "var(--bg-card)", padding: "30px", borderRadius: "16px", maxWidth: "450px", width: "90%", border: "1px solid var(--card-border)" }}>
                    <h3 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "15px", color: userActionType === "delete" ? "#ef4444" : "var(--text-primary)" }}>
                      {userActionType === "restrict" ? "Restrict Account" : userActionType === "block" ? "Block Account" : "Permanently Delete Account"}
                    </h3>
                    <p style={{ color: "var(--text-secondary)", marginBottom: "20px", fontSize: "0.95rem" }}>
                      You are about to {userActionType} <strong>{userActionTarget.name}</strong>. This action will send an automated email to the user explaining why.
                    </p>
                    <div style={{ marginBottom: "20px" }}>
                      <label style={{ display: "block", fontSize: "0.85rem", fontWeight: 700, marginBottom: "8px" }}>Reason for Action (Required)</label>
                      <textarea 
                        className="input-field"
                        rows={3}
                        value={userActionReason}
                        onChange={(e) => setUserActionReason(e.target.value)}
                        placeholder="Explain why this action is being taken..."
                      />
                    </div>
                    <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                      <button className="btn-secondary" onClick={() => { setUserActionType(null); setUserActionTarget(null); setUserActionReason(""); }}>Cancel</button>
                      <button 
                        className="btn-primary" 
                        style={{ background: userActionType === "delete" ? "#ef4444" : "var(--color-brand)" }}
                        onClick={handleUserActionSubmit}
                        disabled={!userActionReason.trim()}
                      >
                        Confirm {userActionType}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {/* TAB: GAME ANALYTICS */}
        {activeTab === "game_analytics" && (() => {
          const attempts = storage.getGameAttempts();
          // Generate last 7 days strings
          const today = new Date();
          const dateStrings = Array.from({ length: 7 }).map((_, i) => {
            const d = new Date(today);
            d.setDate(d.getDate() - i);
            return d.toISOString().split("T")[0];
          });
          
          // Determine which attempts apply to the current timeline selection
          const filteredAttempts = analyticsTimeline === "overall" 
            ? attempts 
            : attempts.filter(a => a.startedAt.startsWith(analyticsTimeline));

          const gameTypes = [
            { id: "trivia", label: "Daily Trivia" },
            { id: "word-hunt", label: "Word Hunt" },
            { id: "match-up", label: "Match Up" },
            { id: "who-am-i", label: "Who Am I?" },
            { id: "mystery", label: "Daily Mystery" }
          ];

          return (
            <div className="animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "30px" }}>
              <div className="corp-card" style={{ padding: "30px" }}>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>Game Analytics</h2>
                
                {/* Timeline Selector */}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", marginBottom: "30px", paddingBottom: "20px", borderBottom: "1px solid var(--card-border)" }}>
                  <button
                    onClick={() => setAnalyticsTimeline("overall")}
                    style={{
                      padding: "8px 16px", borderRadius: "20px", fontWeight: 700, fontSize: "0.9rem",
                      background: analyticsTimeline === "overall" ? "var(--color-brand)" : "var(--bg-secondary)",
                      color: analyticsTimeline === "overall" ? "#fff" : "var(--text-secondary)",
                      border: "none", cursor: "pointer", transition: "all 0.2s"
                    }}
                  >
                    Overall
                  </button>
                  {dateStrings.map(dateStr => (
                    <button
                      key={dateStr}
                      onClick={() => setAnalyticsTimeline(dateStr)}
                      style={{
                        padding: "8px 16px", borderRadius: "20px", fontWeight: 700, fontSize: "0.9rem",
                        background: analyticsTimeline === dateStr ? "var(--color-brand)" : "var(--bg-secondary)",
                        color: analyticsTimeline === dateStr ? "#fff" : "var(--text-secondary)",
                        border: "none", cursor: "pointer", transition: "all 0.2s"
                      }}
                    >
                      {dateStr === new Date().toISOString().split("T")[0] ? "Today" : dateStr}
                    </button>
                  ))}
                </div>

                {/* Metrics Grid */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
                  {gameTypes.map(game => {
                    // To filter by game type accurately, we need to map challengeId to gameTypeId
                    // But since we can't do a join easily, we can find challenges that match the gameType
                    const relatedChallenges = challenges.filter(c => c.gameTypeId === game.id).map(c => c.id);
                    const gameAttempts = filteredAttempts.filter(a => relatedChallenges.includes(a.challengeId));
                    
                    const totalPlays = gameAttempts.length;
                    const totalWins = gameAttempts.filter(a => a.won).length;
                    const successRate = totalPlays > 0 ? Math.round((totalWins / totalPlays) * 100) : 0;

                    return (
                      <div key={game.id} style={{ padding: "20px", background: "var(--bg-secondary)", borderRadius: "12px", border: "1px solid var(--card-border)" }}>
                        <h3 style={{ fontSize: "1.2rem", fontWeight: 800, marginBottom: "15px", color: "var(--text-primary)" }}>{game.label}</h3>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", paddingBottom: "10px", borderBottom: "1px dashed var(--card-border)" }}>
                          <span style={{ color: "var(--text-secondary)" }}>Total Players</span>
                          <span style={{ fontWeight: 800, color: "var(--accent-primary)", fontSize: "1.1rem" }}>{totalPlays}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <span style={{ color: "var(--text-secondary)" }}>Success Rate</span>
                          <span style={{ fontWeight: 800, color: successRate >= 50 ? "#10b981" : "#ef4444", fontSize: "1.1rem" }}>{successRate}%</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          );
        })()}

        {/* TAB 1: MANUAL PLAYERS & SCORES */}
        {activeTab === "players" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "40px" }}>
            
            <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "stretch" }}>
              {/* Create Player */}
              <div className="corp-card" style={{ flex: "1 1 300px", display: "flex", flexDirection: "column" }}>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>Add New Player</h2>
                <form onSubmit={handleAddPlayer} style={{ display: "flex", flexDirection: "column", gap: "15px", flex: 1, justifyContent: "space-between" }}>
                  <div>
                    <div style={{ marginBottom: "15px" }}>
                      <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Full Name</label>
                      <input 
                        id="new-player-name"
                        type="text" 
                        required 
                        value={newPlayerName} 
                        onChange={(e) => setNewPlayerName(e.target.value)}
                        placeholder="e.g. John Doe"
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)" }}
                      />
                    </div>
                    
                    <div style={{ marginBottom: "15px" }}>
                      <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Email Address</label>
                      <input 
                        id="new-player-email"
                        type="email" 
                        required 
                        value={newPlayerEmail} 
                        onChange={(e) => setNewPlayerEmail(e.target.value)}
                        placeholder="e.g. john@company.com"
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)" }}
                      />
                    </div>

                    <div style={{ marginBottom: "15px" }}>
                      <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Role Type</label>
                      <select 
                        id="new-player-role"
                        value={newPlayerRole} 
                        onChange={(e) => setNewPlayerRole(e.target.value as any)}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)", cursor: "pointer" }}
                      >
                        <option value="player">Standard Player</option>
                        <option value="captain">Team Captain</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </div>

                    <div style={{ marginBottom: "15px" }}>
                      <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Team Assignment</label>
                      <select 
                        id="new-player-team"
                        value={newPlayerTeam} 
                        onChange={(e) => setNewPlayerTeam(e.target.value)}
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)", cursor: "pointer" }}
                      >
                        <option value="">No Team (Free Agent)</option>
                        {teams.map(t => (
                          <option key={t.id} value={t.id}>{t.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button 
                    id="add-player-submit" 
                    type="submit" 
                    className="btn-primary" 
                    style={{ width: "100%", padding: "12px", marginTop: "10px", borderRadius: "8px", fontWeight: 700, fontFamily: "var(--font-family)", cursor: "pointer" }}
                  >
                    Create Player Profile
                  </button>
                </form>
              </div>

              {/* Quick Credit by Wallet ID form */}
              <div className="corp-card" style={{ flex: "1 1 300px", display: "flex", flexDirection: "column" }}>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "15px" }}>Quick Credit by Wallet ID Lookup</h2>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "20px" }}>Issue store vouchers or tournament prize credits by querying their unique wallet ID codes.</p>
                
                {/* If a player matches the ID lookup, show confirmation box immediately at the top */}
                {(() => {
                  const matchedPlayer = players.find(p => p.walletId && p.walletId.toUpperCase() === lookupWalletId.trim().toUpperCase());
                  if (!matchedPlayer) return null;
                  return (
                    <div style={{ marginBottom: '20px', padding: '15px', borderRadius: '12px', background: 'var(--bg-primary)', border: '1px dashed var(--accent-primary)', display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                        ✓ Matched Player: <span style={{ color: 'var(--accent-primary)' }}>{matchedPlayer.name}</span> ({matchedPlayer.email})
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        Current Cash Balance: ₦{matchedPlayer.cashWalletBalance.toLocaleString()} | Voucher Balance: ₦{matchedPlayer.voucherWalletBalance.toLocaleString()}
                      </div>
                    </div>
                  );
                })()}

                <form onSubmit={handleLookupWalletCredit} style={{ display: "flex", flexDirection: "column", gap: "15px", flex: 1, justifyContent: "space-between" }}>
                  <div>
                    <div style={{ marginBottom: "15px" }}>
                      <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Wallet ID</label>
                      <input 
                        type="text" 
                        required 
                        value={lookupWalletId} 
                        onChange={(e) => setLookupWalletId(e.target.value)}
                        placeholder="GSH-XXXX-XXXX"
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)" }}
                      />
                    </div>

                    <div style={{ display: "flex", gap: "15px", marginBottom: "15px" }}>
                      <div style={{ flex: 1 }}>
                        <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Wallet Type</label>
                        <select 
                          value={lookupWalletType} 
                          onChange={(e) => setLookupWalletType(e.target.value as any)}
                          style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)", cursor: "pointer" }}
                        >
                          <option value="voucher">Voucher (Store Credit)</option>
                          <option value="cash">Cash (Withdrawable)</option>
                        </select>
                      </div>

                      <div style={{ flex: 1 }}>
                        <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Amount (₦)</label>
                        <input 
                          type="number" 
                          required 
                          value={lookupWalletAmount} 
                          onChange={(e) => setLookupWalletAmount(e.target.value === "" ? "" : Number(e.target.value))}
                          placeholder="₦10,000"
                          style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)" }}
                        />
                      </div>
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                      <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Reason / Description</label>
                      <input 
                        type="text" 
                        value={lookupWalletReason} 
                        onChange={(e) => setLookupWalletReason(e.target.value)}
                        placeholder="e.g. Trivia Mix Winner Prize"
                        style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)" }}
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="btn-primary" 
                    style={{ width: "100%", padding: "12px", borderRadius: "8px", fontWeight: 700, fontFamily: "var(--font-family)", cursor: "pointer" }}
                  >
                    Issue Credit
                  </button>
                </form>
              </div>
            </div>

            {/* List and Scores */}
            <div className="corp-card" style={{ width: "100%" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px", marginBottom: "25px" }}>
                  <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>Player Scores & Operations</h2>
                  <div style={{ display: "flex", background: "var(--bg-primary)", padding: "4px", borderRadius: "8px", border: "1px solid var(--card-border)" }}>
                    <button
                      type="button"
                      onClick={() => setPlayerFilter("all")}
                      style={{
                        padding: "6px 12px",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        background: playerFilter === "all" ? "var(--color-brand)" : "transparent",
                        color: playerFilter === "all" ? "white" : "var(--text-secondary)",
                        transition: "all 0.2s"
                      }}
                    >
                      All Roster Players
                    </button>
                    <button
                      type="button"
                      onClick={() => setPlayerFilter("registered")}
                      style={{
                        padding: "6px 12px",
                        fontSize: "0.8rem",
                        fontWeight: 700,
                        borderRadius: "6px",
                        border: "none",
                        cursor: "pointer",
                        background: playerFilter === "registered" ? "var(--color-brand)" : "transparent",
                        color: playerFilter === "registered" ? "white" : "var(--text-secondary)",
                        transition: "all 0.2s"
                      }}
                    >
                      Registered Accounts Only
                    </button>
                  </div>
                </div>
                
                <div style={{ marginBottom: "20px", position: "relative", maxWidth: "380px" }}>
                  <input 
                    type="text" 
                    placeholder="Search by Player ID, Name, or Email..." 
                    value={playerSearchQuery}
                    onChange={(e) => setPlayerSearchQuery(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "11px 16px 11px 40px",
                      borderRadius: "10px",
                      border: "1px solid var(--card-border)",
                      background: "var(--bg-primary)",
                      outline: "none",
                      fontSize: "0.9rem",
                      fontFamily: "var(--font-family)",
                      transition: "border-color 0.2s"
                    }}
                  />
                  <span style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)", display: "flex", alignItems: "center" }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                  </span>
                </div>

                <div style={{ overflowX: "auto" }}>
                  <div style={{ minWidth: "850px" }}>
                    {/* Header Row */}
                    <div style={{ display: "grid", gridTemplateColumns: "2.5fr 1.2fr 0.6fr 1.2fr 1.2fr 3.3fr", padding: "14px 10px", borderBottom: "2px solid var(--card-border)", fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "1px", fontWeight: 700, color: "var(--text-secondary)" }}>
                      <div>Player / Player ID</div>
                      <div>Team</div>
                      <div style={{ textAlign: "center" }}>Pts</div>
                      <div style={{ textAlign: "center" }}>Cash Balance</div>
                      <div style={{ textAlign: "center" }}>Voucher Balance</div>
                      <div style={{ textAlign: "right" }}>Actions</div>
                    </div>

                    {/* Body Rows */}
                    {players.filter(p => {
                      if (playerFilter === "registered" && !p.hasSignedUp) return false;
                      return (
                        p.name.toLowerCase().includes(playerSearchQuery.toLowerCase()) ||
                        p.email.toLowerCase().includes(playerSearchQuery.toLowerCase()) ||
                        (p.walletId && p.walletId.toLowerCase().includes(playerSearchQuery.toLowerCase()))
                      );
                    }).map((p) => (
                      <div key={p.id} style={{ display: "grid", gridTemplateColumns: "2.5fr 1.2fr 0.6fr 1.2fr 1.2fr 3.3fr", alignItems: "center", padding: "16px 10px", borderBottom: "1px solid var(--card-border)", color: "var(--text-primary)" }}>
                        
                        {/* Player / ID */}
                        <div style={{ display: "flex", alignItems: "center", gap: "10px", minWidth: 0 }}>
                          {getPlayerAvatarSVG(p.avatar || "gamer", 32)}
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 700, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.name}</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "4px", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{p.email}</div>
                            <code style={{
                              fontSize: "0.75rem",
                              color: "var(--accent-primary)",
                              fontWeight: 700,
                              background: "var(--bg-primary)",
                              padding: "2px 6px",
                              borderRadius: "6px",
                              border: "1px solid var(--card-border)",
                              fontFamily: "var(--font-geist-mono), monospace"
                            }}>
                              {p.walletId || "None"}
                            </code>
                          </div>
                        </div>

                        {/* Team */}
                        <div style={{ fontSize: "0.9rem", color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                          {getTeamName(p.teamId)}
                        </div>

                        {/* Pts */}
                        <div style={{ textAlign: "center", fontWeight: 800, color: "var(--accent-primary)", fontSize: "1.05rem" }}>
                          {p.points}
                        </div>

                        {/* Cash Balance */}
                        <div style={{ textAlign: "center" }}>
                          <span style={{
                            display: "inline-block",
                            padding: "4px 10px",
                            borderRadius: "20px",
                            background: "#eff6ff",
                            color: "#1e40af",
                            fontSize: "0.85rem",
                            fontWeight: 700
                          }}>
                            ₦{(p.cashWalletBalance || 0).toLocaleString()}
                          </span>
                        </div>

                        {/* Voucher Balance */}
                        <div style={{ textAlign: "center" }}>
                          <span style={{
                            display: "inline-block",
                            padding: "4px 10px",
                            borderRadius: "20px",
                            background: "#f0fdf4",
                            color: "#166534",
                            fontSize: "0.85rem",
                            fontWeight: 700
                          }}>
                            ₦{(p.voucherWalletBalance || 0).toLocaleString()}
                          </span>
                        </div>

                        {/* Actions */}
                        <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end", alignItems: "center" }}>
                          {p.role !== "admin" && (
                            <button 
                              className="btn-primary" 
                              style={{
                                padding: "6px 12px",
                                fontSize: "0.75rem",
                                background: "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)",
                                borderColor: "transparent",
                                borderRadius: "8px",
                                fontWeight: 700,
                                cursor: "pointer",
                                whiteSpace: "nowrap"
                              }}
                              onClick={() => setSelectedWalletPlayer(p)}
                            >
                              Manage Wallet
                            </button>
                          )}
                          
                          <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--card-border)", borderRadius: "8px", overflow: "hidden", background: "white", width: "100px", height: "30px", flexShrink: 0 }}>
                            <button 
                              type="button"
                              style={{ width: "30px", height: "100%", border: "none", background: "#f3f4f6", color: "var(--text-primary)", cursor: "pointer", fontSize: "1rem", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 0 }} 
                              onClick={() => handleModifyPoints(p.id, -1)}
                            >
                              -
                            </button>
                            <input 
                              type="text" 
                              pattern="[0-9]*"
                              value={pointModifiers[p.id] || ""}
                              placeholder="0"
                              onChange={(e) => setPointModifiers({ ...pointModifiers, [p.id]: parseInt(e.target.value) || 0 })}
                              style={{ width: "40px", height: "100%", border: "none", textAlign: "center", fontSize: "0.85rem", outline: "none", color: "var(--text-primary)", padding: 0, flexShrink: 0 }}
                            />
                            <button 
                              type="button"
                              style={{ width: "30px", height: "100%", border: "none", background: "var(--accent-primary)", color: "white", cursor: "pointer", fontSize: "1rem", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 0 }} 
                              onClick={() => handleModifyPoints(p.id, 1)}
                            >
                              +
                            </button>
                          </div>

                          <button 
                            className="btn-secondary" 
                            style={{ padding: "8px", fontSize: "0.85rem", color: "#ef4444", border: "none", background: "transparent", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }} 
                            onClick={() => handleDeletePlayer(p.id)}
                            title="Delete Player"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: "#ef4444" }}>
                              <polyline points="3 6 5 6 21 6" />
                              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                              <line x1="10" y1="11" x2="10" y2="17" />
                              <line x1="14" y1="11" x2="14" y2="17" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
        )}

        {/* TAB 2: TEAMS */}
        {activeTab === "teams" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "flex-start" }}>
            {/* Create Team */}
            <div className="corp-card" style={{ flex: "1 1 300px" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>Create New Team</h2>
              <form onSubmit={handleAddTeam} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Team Name</label>
                  <input 
                    id="new-team-name"
                    type="text" 
                    required 
                    value={newTeamName} 
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder="e.g. Lagos Chessmasters"
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Captain Name</label>
                  <input 
                    id="new-team-captain"
                    type="text" 
                    required 
                    value={newTeamCaptain} 
                    onChange={(e) => setNewTeamCaptain(e.target.value)}
                    placeholder="e.g. Sarah Jenkins"
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Team Logo Symbol</label>
                  <select 
                    id="new-team-logo"
                    value={newTeamLogo} 
                    onChange={(e) => setNewTeamLogo(e.target.value)}
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)", background: "white" }}
                  >
                    <option value="shield">Shield</option>
                    <option value="crown">Crown</option>
                    <option value="target">Target</option>
                  </select>
                </div>

                <button id="add-team-submit" type="submit" className="btn-primary" style={{ width: "100%", padding: "12px", marginTop: "10px" }}>Create Team</button>
              </form>
            </div>

            {/* Teams Roster Admin */}
            <div className="corp-card" style={{ flex: "1 1 500px" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "25px" }}>Registered Team Groups</h2>
              
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "20px" }}>
                {teams.map(t => {
                  const teamMembers = players.filter(p => p.teamId === t.id);
                  const teamPoints = teamMembers.reduce((sum, p) => sum + p.points, 0);
                  
                  return (
                    <div key={t.id} className="corp-card" style={{ background: "var(--bg-primary)", display: "flex", flexDirection: "column", padding: "20px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "15px" }}>
                        <span>{getTeamLogoSVG(t.logo, 40)}</span>
                        <button className="btn-secondary" style={{ border: "none", color: "#ef4444", padding: "5px", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => handleDeleteTeam(t.id)}>
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                        </button>
                      </div>
                      <h3 style={{ fontSize: "1.2", fontWeight: 700, color: "var(--text-primary)", marginBottom: "5px" }}>{t.name}</h3>
                      <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "10px" }}>Captain: {t.captain}</span>
                      
                      <div style={{ marginTop: "auto", borderTop: "1px solid var(--card-border)", paddingTop: "15px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>{teamMembers.length} active players</span>
                        <strong style={{ color: "var(--accent-primary)" }}>{t.points !== undefined ? t.points : teamPoints} pts</strong>
                      </div>
                      <div style={{ marginTop: "12px" }}>
                        <button 
                          className="btn-primary" 
                          style={{ width: "100%", padding: "6px", fontSize: "0.75rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                          onClick={() => handleAwardTeamWin(t.id)}
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34"/><path d="M12 2a6 6 0 0 0-6 6v3a6 6 0 0 0 12 0V8a6 6 0 0 0-6-6z"/></svg>
                          Award Win (+5 Pts)
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Transfer & Joining Applications */}
            <div className="corp-card" style={{ flex: "1 1 100%", marginTop: "20px" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>Pending Roster Transfer Requests</h2>
              <p style={{ color: "var(--text-secondary)", marginBottom: "25px", fontSize: "0.95rem" }}>
                Review incoming team transfer requests. Approving transfers automatically applies a **4 points deduction adjustment**.
              </p>

              {applications.filter(a => a.status === "pending").length === 0 ? (
                <div style={{ color: "var(--text-secondary)", padding: "30px", textAlign: "center", border: "1px dashed var(--card-border)", borderRadius: "8px" }}>
                  No pending team transfer requests.
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                    <thead>
                      <tr style={{ borderBottom: "2px solid var(--card-border)", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                        <th style={{ padding: "12px 10px" }}>Player</th>
                        <th style={{ padding: "12px 10px" }}>Current Team</th>
                        <th style={{ padding: "12px 10px" }}>Destination Team</th>
                        <th style={{ padding: "12px 10px", textAlign: "center" }}>Current Score</th>
                        <th style={{ padding: "12px 10px", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.filter(a => a.status === "pending").map((app) => {
                        const player = players.find(p => p.id === app.playerId);
                        return (
                          <tr key={app.id} style={{ borderBottom: "1px solid var(--card-border)", color: "var(--text-primary)" }}>
                            <td style={{ padding: "15px 10px", fontWeight: 600 }}>{app.playerName}</td>
                            <td style={{ padding: "15px 10px", fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                              {player ? getTeamName(player.teamId) : "Free Agent"}
                            </td>
                            <td style={{ padding: "15px 10px", fontWeight: 600, color: "var(--accent-primary)" }}>{app.targetTeamName}</td>
                            <td style={{ padding: "15px 10px", textAlign: "center", fontWeight: 700 }}>
                              {player ? player.points : 0} pts
                            </td>
                            <td style={{ padding: "15px 10px", textAlign: "right" }}>
                              <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                                <button 
                                  className="btn-primary" 
                                  style={{ padding: "6px 15px", fontSize: "0.8rem" }}
                                  onClick={() => handleApproveApplication(app.id)}
                                >
                                  Approve (-4 Pts)
                                </button>
                                <button 
                                  className="btn-secondary" 
                                  style={{ padding: "6px 15px", fontSize: "0.8rem", color: "#ef4444" }}
                                  onClick={() => handleDeclineApplication(app.id)}
                                >
                                  Decline
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 3: EVENTS CALENDAR UPGRADE */}
        {activeTab === "events" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "flex-start" }}>
            
            {/* dynamic dynamic scheduler form */}
            <div className="corp-card" style={{ flex: "1 1 400px" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>
                {editingEvent ? `Edit Event: ${editingEvent.title}` : "Schedule Event"}
              </h2>
              <form onSubmit={handleAddEvent} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Event Title</label>
                  <input 
                    id="new-event-title"
                    type="text" 
                    required 
                    value={newEventTitle} 
                    onChange={(e) => setNewEventTitle(e.target.value)}
                    placeholder="e.g. Lekki Trivia Event"
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                  />
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Event Poster</label>
                  <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                    <input 
                      type="file" 
                      accept="image/*" 
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handlePosterFileUpload(file);
                        }
                      }}
                      style={{ flex: "1 1 200px", padding: "8px", fontSize: "0.85rem", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                    />
                    <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>or URL:</span>
                    <input 
                      type="url" 
                      value={newEventPosterUrl.startsWith("data:") ? "" : newEventPosterUrl} 
                      onChange={(e) => setNewEventPosterUrl(e.target.value)}
                      placeholder="https://..."
                      style={{ flex: "1 1 200px", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                    />
                  </div>
                  {newEventPosterUrl && (
                    <div style={{ marginTop: "10px" }}>
                      <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "block", marginBottom: "4px" }}>Poster Preview:</span>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={newEventPosterUrl} 
                        alt="Preview" 
                        style={{ height: "60px", borderRadius: "6px", border: "1px solid var(--card-stroke)", objectFit: "cover" }} 
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Location Venue</label>
                  <input 
                    id="new-event-location"
                    type="text" 
                    required 
                    value={newEventLocation} 
                    onChange={(e) => setNewEventLocation(e.target.value)}
                    placeholder="e.g. GamesHut Arena, Lekki"
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                  />
                </div>

                <div style={{ background: "rgba(99, 102, 241, 0.03)", padding: "20px", borderRadius: "12px", border: "1px solid var(--card-border)", display: "flex", flexDirection: "column", gap: "15px" }}>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", fontWeight: 600 }}>Ticketing Options</label>
                  <div style={{ display: "flex", gap: "25px", flexWrap: "wrap" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.9rem", color: "var(--text-primary)" }}>
                      <input 
                        type="radio" 
                        name="ticketingType" 
                        checked={!newEventIsThirdParty} 
                        onChange={() => setNewEventIsThirdParty(false)} 
                      />
                      Sell Tickets on GamesHut
                    </label>
                    <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontSize: "0.9rem", color: "var(--text-primary)" }}>
                      <input 
                        type="radio" 
                        name="ticketingType" 
                        checked={newEventIsThirdParty} 
                        onChange={() => setNewEventIsThirdParty(true)} 
                      />
                      External Ticketing Link (Third-Party)
                    </label>
                  </div>

                  {newEventIsThirdParty && (
                    <div style={{ marginTop: "5px" }} className="animate-fade-in">
                      <label style={{ display: "block", fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "5px", fontWeight: 600 }}>Ticket Page URL</label>
                      <input 
                        type="url" 
                        required 
                        value={newEventThirdPartyUrl} 
                        onChange={(e) => setNewEventThirdPartyUrl(e.target.value)} 
                        placeholder="https://tix.africa/your-event-link" 
                        style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                      />
                    </div>
                  )}
                </div>

                {!newEventIsThirdParty && (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(99, 102, 241, 0.03)", padding: "12px 15px", borderRadius: "8px", border: "1px solid var(--card-border)" }}>
                    <input 
                      id="event-show-remaining"
                      type="checkbox" 
                      checked={newEventShowRemaining} 
                      onChange={(e) => setNewEventShowRemaining(e.target.checked)} 
                      style={{ cursor: "pointer", width: "16px", height: "16px" }}
                    />
                    <label htmlFor="event-show-remaining" style={{ cursor: "pointer", fontSize: "0.85rem", color: "var(--text-primary)", fontWeight: 600 }}>
                      Display remaining ticket counts to users on checkout
                    </label>
                  </div>
                )}

                {/* TIER ROWS SECTION */}
                {!newEventIsThirdParty && (
                  <div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                      <label style={{ fontSize: "0.85rem", color: "var(--text-primary)", fontWeight: 600 }}>Ticket Pricing Tiers</label>
                      <button type="button" className="btn-secondary" style={{ padding: "4px 8px", fontSize: "0.75rem" }} onClick={handleAddTierRow}>+ Add Tier</button>
                    </div>

                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      {newEventTiers.map((tier, idx) => (
                        <div key={idx} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                          <input 
                            type="text" 
                            placeholder="Tier Name (e.g. VIP)" 
                            required
                            value={tier.name}
                            onChange={(e) => handleTierRowChange(idx, "name", e.target.value)}
                            style={{ flex: 2, padding: "8px", borderRadius: "4px", border: "1px solid var(--card-border)", fontSize: "0.85rem" }}
                          />
                          <input 
                            type="number" 
                            placeholder="Price (₦)" 
                            required
                            value={tier.price || ""}
                            onChange={(e) => handleTierRowChange(idx, "price", parseInt(e.target.value) || 0)}
                            style={{ flex: 1, padding: "8px", borderRadius: "4px", border: "1px solid var(--card-border)", fontSize: "0.85rem" }}
                          />
                          <input 
                            type="number" 
                            placeholder="Limit (blank = Infinite)" 
                            value={tier.capacity !== undefined && tier.capacity > 0 ? tier.capacity : ""}
                            onChange={(e) => {
                              const val = e.target.value;
                              const parsed = val === "" ? undefined : (parseInt(val) || undefined);
                              handleTierRowChange(idx, "capacity", parsed as any);
                            }}
                            style={{ flex: 1, padding: "8px", borderRadius: "4px", border: "1px solid var(--card-border)", fontSize: "0.85rem" }}
                          />
                          {newEventTiers.length > 1 && (
                            <button type="button" className="btn-secondary" style={{ border: "none", color: "#ef4444", padding: "4px 8px" }} onClick={() => handleRemoveTierRow(idx)}>✕</button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* SESSION ROWS SECTION */}
                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <label style={{ fontSize: "0.85rem", color: "var(--text-primary)", fontWeight: 600 }}>Event Dates & Times (Multi-sessions)</label>
                    <button type="button" className="btn-secondary" style={{ padding: "4px 8px", fontSize: "0.75rem" }} onClick={handleAddSessionRow}>+ Add Session</button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {formSessions.map((sess, idx) => (
                      <div key={idx} style={{ border: "1px solid var(--card-border)", padding: "15px", borderRadius: "8px", background: "var(--bg-primary)", position: "relative" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-secondary)" }}>Session #{idx + 1}</span>
                          {formSessions.length > 1 && (
                            <button type="button" className="btn-secondary" style={{ border: "none", color: "#ef4444", padding: "2px 8px", fontSize: "0.8rem" }} onClick={() => handleRemoveSessionRow(idx)}>Remove</button>
                          )}
                        </div>
                        
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: "10px" }}>
                          <div>
                            <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "3px" }}>Start Date</label>
                            <input 
                              type="date" 
                              required
                              value={sess.startDate}
                              onChange={(e) => handleSessionRowChange(idx, "startDate", e.target.value)}
                              style={{ width: "100%", padding: "6px", borderRadius: "4px", border: "1px solid var(--card-border)", fontSize: "0.8rem", background: "#fff", color: "var(--text-primary)" }}
                            />
                          </div>
                          <div>
                            <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "3px" }}>End Date</label>
                            <input 
                              type="date" 
                              required
                              value={sess.endDate || sess.startDate}
                              onChange={(e) => handleSessionRowChange(idx, "endDate", e.target.value)}
                              style={{ width: "100%", padding: "6px", borderRadius: "4px", border: "1px solid var(--card-border)", fontSize: "0.8rem", background: "#fff", color: "var(--text-primary)" }}
                            />
                          </div>
                          <div>
                            <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "3px" }}>Start Time</label>
                            <input 
                              type="time" 
                              required
                              value={sess.startTime}
                              onChange={(e) => handleSessionRowChange(idx, "startTime", e.target.value)}
                              style={{ width: "100%", padding: "6px", borderRadius: "4px", border: "1px solid var(--card-border)", fontSize: "0.8rem", background: "#fff", color: "var(--text-primary)" }}
                            />
                          </div>
                          <div>
                            <label style={{ display: "block", fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "3px" }}>End Time</label>
                            <input 
                              type="time" 
                              required
                              value={sess.endTime}
                              onChange={(e) => handleSessionRowChange(idx, "endTime", e.target.value)}
                              style={{ width: "100%", padding: "6px", borderRadius: "4px", border: "1px solid var(--card-border)", fontSize: "0.8rem", background: "#fff", color: "var(--text-primary)" }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "5px" }}>
                    <label style={{ fontSize: "0.85rem", color: "var(--text-primary)", fontWeight: 600 }}>Description summary</label>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>
                      Word count: {newEventDesc.trim() ? newEventDesc.trim().split(/\s+/).length : 0} words
                    </span>
                  </div>
                  <textarea 
                    id="new-event-desc"
                    rows={3} 
                    value={newEventDesc} 
                    onChange={(e) => setNewEventDesc(e.target.value)}
                    placeholder="Enter short event outline"
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)", fontSize: "0.9rem" }}
                  />
                </div>

                <button 
                  id="add-event-submit" 
                  type="submit" 
                  className="btn-primary" 
                  disabled={isSavingEvent}
                  style={{ width: "100%", padding: "12px", marginTop: "10px", opacity: isSavingEvent ? 0.7 : 1, cursor: isSavingEvent ? "not-allowed" : "pointer" }}
                >
                  {isSavingEvent 
                    ? "Saving to Cloud..." 
                    : (editingEvent ? "Save Changes" : "Schedule Event")}
                </button>

                {editingEvent && (
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ width: "100%", padding: "12px", marginTop: "10px", borderColor: "#ef4444", color: "#ef4444" }}
                    onClick={handleCancelEditEvent}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </div>

            {/* Calendar Events List */}
            <div className="corp-card" style={{ flex: "1 1 450px" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "25px" }}>Scheduled Events & Tournaments</h2>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                {events.map(ev => (
                  <div key={ev.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", border: "1px solid var(--card-border)", padding: "15px", borderRadius: "8px" }}>
                    <div style={{ display: "flex", gap: "15px", alignItems: "center" }}>
                      {ev.posterUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={ev.posterUrl} alt="" style={{ width: "50px", height: "50px", borderRadius: "6px", objectFit: "cover" }} />
                      ) : (
                        <div style={{ width: "50px", height: "50px", borderRadius: "6px", background: "linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))" }} />
                      )}
                      <div>
                        <strong style={{ color: "var(--text-primary)" }}>{ev.title}</strong>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{ev.date} • {ev.time}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Venue: {ev.location}</div>
                        <div style={{ fontSize: "0.75rem", color: "#3b5ceb", fontWeight: 700, marginTop: "2px" }}>
                          🎟️ {tickets.filter(t => t.eventId === ev.id || (t.eventTitle && ev.title && t.eventTitle.toLowerCase() === ev.title.toLowerCase()) || (ev.id === "ev_tetris_party" && t.eventTitle?.toLowerCase().includes("tetris"))).reduce((sum, t) => sum + (t.quantity || 1), 0)} Ticket(s) Sold
                        </div>
                        {ev.tiers && ev.tiers.length > 0 && (
                          <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", marginTop: "6px" }}>
                            {ev.tiers.map((t, i) => (
                              <button
                                key={i}
                                type="button"
                                title={t.soldOut ? "Click to reopen this tier" : "Click to mark as sold out"}
                                onClick={async () => {
                                  const updatedEvents = events.map(e => {
                                    if (e.id !== ev.id) return e;
                                    return {
                                      ...e,
                                      tiers: e.tiers!.map((tier, ti) =>
                                        ti === i ? { ...tier, soldOut: !tier.soldOut } : tier
                                      )
                                    };
                                  });
                                  await storage.setEvents(updatedEvents);
                                  setEvents(updatedEvents);
                                }}
                                style={{
                                  fontSize: "0.7rem",
                                  padding: "3px 8px",
                                  borderRadius: "4px",
                                  fontWeight: 700,
                                  cursor: "pointer",
                                  border: "none",
                                  transition: "all 0.15s",
                                  background: t.soldOut ? "#fef2f2" : "rgba(99,102,241,0.08)",
                                  color: t.soldOut ? "#b91c1c" : "var(--accent-primary)",
                                  textDecoration: t.soldOut ? "line-through" : "none",
                                }}
                              >
                                {t.soldOut ? "🔴 " : ""}{t.name}: ₦{t.price.toLocaleString()}{t.soldOut ? " — SOLD OUT" : ""}
                              </button>
                            ))}
                            <span style={{ fontSize: "0.65rem", color: "var(--text-secondary)", alignSelf: "center", fontStyle: "italic" }}>tap tier to toggle sold out</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <button 
                        className="btn-secondary" 
                        title="Copy Partner Transparency Portal Link"
                        style={{ border: "1px solid rgba(59, 92, 235, 0.3)", color: "var(--accent-primary)", display: "flex", alignItems: "center", gap: "6px", padding: "6px 10px", fontSize: "0.75rem", fontWeight: 700, borderRadius: "6px", background: "rgba(59, 92, 235, 0.05)" }} 
                        onClick={() => setPartnerModalEvent(ev)}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                        Partner Link
                      </button>
                      <button className="btn-secondary" style={{ border: "none", color: "var(--accent-primary)", display: "flex", alignItems: "center", justifyContent: "center", padding: "6px" }} onClick={() => handleStartEditEvent(ev)}>
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                      </button>
                      <button className="btn-secondary" style={{ border: "none", color: "#ef4444", display: "flex", alignItems: "center", justifyContent: "center", padding: "6px" }} onClick={() => handleDeleteEvent(ev.id)}>
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: DISCOUNT CODES */}
        {activeTab === "discount_codes" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "30px", alignItems: "flex-start" }}>
            {/* Create Discount Code Form */}
            <div className="corp-card" style={{ flex: "1 1 350px" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>
                Create Discount Code
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!newDcCode.trim()) {
                    showToast("Please enter a code string.", "error");
                    return;
                  }
                  const cleanCode = newDcCode.trim().toUpperCase();
                  if (discountCodes.some(dc => dc.code.toUpperCase() === cleanCode)) {
                    showToast(`Discount code ${cleanCode} already exists.`, "error");
                    return;
                  }
                  const percentageVal = Number(newDcPercentage);
                  if (isNaN(percentageVal) || percentageVal <= 0 || percentageVal > 100) {
                    showToast("Discount percentage must be between 1% and 100%.", "error");
                    return;
                  }
                  const maxUsesVal = Number(newDcMaxUses);
                  if (isNaN(maxUsesVal) || maxUsesVal <= 0) {
                    showToast("Max uses must be a positive number.", "error");
                    return;
                  }

                  const newCodeObj: DiscountCode = {
                    id: "dc_" + Math.random().toString(36).substr(2, 9),
                    code: cleanCode,
                    percentage: percentageVal,
                    scope: newDcScope,
                    maxUses: maxUsesVal,
                    usedCount: 0,
                    usedByEmails: [],
                    status: "active",
                    createdAt: new Date().toISOString()
                  };

                  const updated = [newCodeObj, ...discountCodes];
                  setDiscountCodes(updated);
                  await storage.setDiscountCodes(updated);

                  setNewDcCode("");
                  setNewDcPercentage(50);
                  setNewDcScope("both");
                  setNewDcMaxUses(10);
                  showToast(`Discount code ${cleanCode} created successfully!`, "success");
                }}
              >
                <div style={{ marginBottom: "15px" }}>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
                    Discount Code Name (e.g. TETRIS50)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="GAMESHUT50"
                    value={newDcCode}
                    onChange={(e) => setNewDcCode(e.target.value.toUpperCase())}
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)", fontFamily: "monospace", fontWeight: 700 }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", marginBottom: "15px" }}>
                  <div>
                    <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
                      Discount (% Off)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="100"
                      value={newDcPercentage}
                      onChange={(e) => setNewDcPercentage(e.target.value === "" ? "" : Number(e.target.value))}
                      style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
                      Max Uses (People)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newDcMaxUses}
                      onChange={(e) => setNewDcMaxUses(e.target.value === "" ? "" : Number(e.target.value))}
                      style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                    />
                  </div>
                </div>

                <div style={{ marginBottom: "20px" }}>
                  <label style={{ display: "block", marginBottom: "6px", fontSize: "0.85rem", fontWeight: 700 }}>
                    Applicable Scope
                  </label>
                  <select
                    value={newDcScope}
                    onChange={(e) => setNewDcScope(e.target.value as any)}
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                  >
                    <option value="both">Events & Shop (Both)</option>
                    <option value="events">Events Passes Only</option>
                    <option value="shop">Shop Cart Items Only</option>
                  </select>
                </div>

                <button type="submit" className="btn-primary" style={{ width: "100%", padding: "12px", cursor: "pointer" }}>
                  + Create Discount Code
                </button>
              </form>
            </div>

            {/* Existing Discount Codes Table */}
            <div className="corp-card" style={{ flex: "1 1 500px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>
                  Active & Expired Discount Codes
                </h2>
                <button
                  className="btn-secondary"
                  style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.8rem", padding: "6px 12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}
                  onClick={async () => {
                    await storage.syncFromServer();
                    setDiscountCodes(storage.getDiscountCodes());
                    showToast("Discount codes refreshed.", "success");
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                  </svg>
                  Refresh
                </button>
              </div>

              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--card-border)", fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                      <th style={{ padding: "12px 10px" }}>Code</th>
                      <th style={{ padding: "12px 10px" }}>Discount</th>
                      <th style={{ padding: "12px 10px" }}>Scope</th>
                      <th style={{ padding: "12px 10px" }}>Usages</th>
                      <th style={{ padding: "12px 10px" }}>Status</th>
                      <th style={{ padding: "12px 10px", textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {discountCodes.map((dc) => (
                      <tr key={dc.id} style={{ borderBottom: "1px solid var(--card-border)", fontSize: "0.9rem" }}>
                        <td style={{ padding: "12px 10px", fontWeight: 800, fontFamily: "monospace", color: "var(--accent-primary)" }}>
                          {dc.code}
                        </td>
                        <td style={{ padding: "12px 10px", fontWeight: 700 }}>
                          {dc.percentage}% Off
                        </td>
                        <td style={{ padding: "12px 10px", textTransform: "capitalize" }}>
                          <span style={{
                            padding: "3px 8px",
                            borderRadius: "12px",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            background: dc.scope === "events" ? "rgba(99,102,241,0.1)" : dc.scope === "shop" ? "rgba(245,158,11,0.1)" : "rgba(16,185,129,0.1)",
                            color: dc.scope === "events" ? "#6366f1" : dc.scope === "shop" ? "#d97706" : "#10b981"
                          }}>
                            {dc.scope}
                          </span>
                        </td>
                        <td style={{ padding: "12px 10px" }}>
                          <strong>{dc.usedCount}</strong> / {dc.maxUses} used
                        </td>
                        <td style={{ padding: "12px 10px" }}>
                          <span style={{
                            padding: "3px 8px",
                            borderRadius: "12px",
                            fontSize: "0.75rem",
                            fontWeight: 700,
                            background: dc.status === "active" && dc.usedCount < dc.maxUses ? "#d1fae5" : "#fee2e2",
                            color: dc.status === "active" && dc.usedCount < dc.maxUses ? "#065f46" : "#991b1b"
                          }}>
                            {dc.usedCount >= dc.maxUses ? "Maxed Out" : dc.status === "active" ? "Active" : "Disabled"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 10px", textAlign: "right" }}>
                          <div style={{ display: "flex", gap: "8px", justifyContent: "flex-end" }}>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: "4px 8px", fontSize: "0.75rem" }}
                              onClick={async () => {
                                const updated = discountCodes.map(d => d.id === dc.id ? { ...d, status: d.status === "active" ? ("disabled" as const) : ("active" as const) } : d);
                                setDiscountCodes(updated);
                                await storage.setDiscountCodes(updated);
                                showToast(`Discount code ${dc.code} ${dc.status === "active" ? "disabled" : "activated"}.`, "info");
                              }}
                            >
                              {dc.status === "active" ? "Disable" : "Enable"}
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{ padding: "4px 8px", fontSize: "0.75rem", color: "#ef4444", borderColor: "#fca5a5" }}
                              onClick={() => {
                                requestConfirm(
                                  "Delete Discount Code",
                                  `Are you sure you want to delete discount code ${dc.code}?`,
                                  async () => {
                                    const updated = discountCodes.filter(d => d.id !== dc.id);
                                    setDiscountCodes(updated);
                                    await storage.setDiscountCodes(updated);
                                    showToast(`Discount code ${dc.code} deleted.`, "success");
                                  }
                                );
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}

                    {discountCodes.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ padding: "20px", textAlign: "center", color: "var(--text-secondary)" }}>
                          No discount codes created yet. Use the form to create your first code.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: CHECK-IN & TICKETS */}
        {activeTab === "tickets" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "30px", alignItems: "flex-start" }}>
            
            {/* Events Selector Directory */}
            <div className="corp-card" style={{ flex: "1 1 300px", padding: "20px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
                <h2 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>Event Rosters</h2>
                <button
                  className="btn-secondary"
                  style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.8rem", padding: "6px 12px", border: "1px solid var(--card-border)", borderRadius: "8px" }}
                  onClick={async () => {
                    await storage.syncFromServer();
                    setTickets(storage.getTickets());
                    setPlayers(storage.getPlayers());
                    setEvents(storage.getEvents());
                    setWithdrawals(storage.getWithdrawals());
                    setAdminNotifications(storage.getNotifications());
                    setAdminEmails(storage.getEmailLogs());
                    showToast("Ticket data refreshed from server.", "success");
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
                    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
                  </svg>
                  Refresh
                </button>
              </div>
              
              <div style={{ marginBottom: "15px" }}>
                <input 
                  type="text" 
                  placeholder="Search events..."
                  value={eventSearchQuery}
                  onChange={(e) => setEventSearchQuery(e.target.value)}
                  style={{ width: "100%", padding: "8px 12px", borderRadius: "6px", border: "1px solid var(--card-border)", fontSize: "0.85rem" }}
                />
              </div>
              
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {events.filter(ev => ev.title.toLowerCase().includes(eventSearchQuery.toLowerCase())).map(ev => {
                  const evStatus = getEventStatus(ev.date);
                  const evTickets = tickets.filter(t => t.eventId === ev.id || (t.eventTitle && ev.title && t.eventTitle.toLowerCase() === ev.title.toLowerCase()));
                  const totalTickets = evTickets.reduce((sum, t) => sum + t.quantity, 0);
                  const checkedInTickets = evTickets.filter(t => t.status === "checked_in").reduce((sum, t) => sum + t.quantity, 0);
                  const isSelected = selectedCheckInEventId === ev.id || (!selectedCheckInEventId && ev.id === events[0]?.id);
                  
                  if (!selectedCheckInEventId && events.length > 0) {
                    setSelectedCheckInEventId(events[0].id);
                  }

                  let statusBadge = { bg: "#f3f4f6", color: "#374151", label: "Upcoming" };
                  if (evStatus === "active") statusBadge = { bg: "#d1fae5", color: "#065f46", label: "Active Today" };
                  if (evStatus === "past") statusBadge = { bg: "#fee2e2", color: "#991b1b", label: "Past Event" };

                  return (
                    <div 
                      key={ev.id}
                      onClick={() => setSelectedCheckInEventId(ev.id)}
                      style={{
                        padding: "15px",
                        borderRadius: "10px",
                        border: isSelected ? "2px solid var(--accent-primary)" : "1px solid var(--card-border)",
                        background: isSelected ? "var(--bg-primary)" : "white",
                        cursor: "pointer",
                        transition: "all 0.2s ease"
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                        <span style={{ fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", background: statusBadge.bg, color: statusBadge.color, padding: "2px 8px", borderRadius: "8px" }}>
                          {statusBadge.label}
                        </span>
                        <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                          {checkedInTickets}/{totalTickets} Checked In
                        </span>
                      </div>
                      <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "4px" }}>{ev.title}</h4>
                      <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>{ev.date}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Event Guestlist */}
            <div className="corp-card" style={{ flex: "1 1 500px", minWidth: "300px" }}>
              {(() => {
                const currentEvent = events.find(ev => ev.id === (selectedCheckInEventId || events[0]?.id));
                if (!currentEvent) {
                  return <div style={{ textAlign: "center", color: "var(--text-secondary)", padding: "40px" }}>No event selected.</div>;
                }

                const evStatus = getEventStatus(currentEvent.date);
                const evTickets = tickets.filter(t => t.eventId === currentEvent.id || (t.eventTitle && currentEvent.title && t.eventTitle.toLowerCase() === currentEvent.title.toLowerCase()));
                
                let checkinStatusText = "";
                let alertStyle = {};
                if (evStatus === "active") {
                  checkinStatusText = "Check-In Window Open: You can now check attendees in to award points.";
                  alertStyle = { background: "#e6fffa", borderLeft: "4px solid #319795", color: "#234e52", padding: "12px", borderRadius: "6px", marginBottom: "20px", fontSize: "0.85rem" };
                } else if (evStatus === "upcoming") {
                  checkinStatusText = "Check-In Window Locked: Attendance check-ins will unlock on the day of the event.";
                  alertStyle = { background: "#ebf8ff", borderLeft: "4px solid #3182ce", color: "#2b6cb0", padding: "12px", borderRadius: "6px", marginBottom: "20px", fontSize: "0.85rem" };
                } else {
                  checkinStatusText = "Check-In Window Closed: This is a past event. Check-in operations are closed.";
                  alertStyle = { background: "#fff5f5", borderLeft: "4px solid #e53e3e", color: "#9b2c2c", padding: "12px", borderRadius: "6px", marginBottom: "20px", fontSize: "0.85rem" };
                }

                return (
                  <>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "15px" }}>
                      <div>
                        <span style={{ fontSize: "0.85rem", color: "var(--accent-primary)", fontWeight: 700, textTransform: "uppercase" }}>Guestlist Registry</span>
                        <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginTop: "2px" }}>{currentEvent.title}</h2>
                      </div>
                    </div>

                    <div style={alertStyle}>
                      {checkinStatusText}
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                      <input 
                        type="text" 
                        placeholder="Search guest name or email..."
                        value={ticketSearch}
                        onChange={(e) => setTicketSearch(e.target.value)}
                        style={{ width: "100%", padding: "10px", borderRadius: "8px", border: "1px solid var(--card-border)" }}
                      />
                    </div>

                    <div style={{ overflowX: "auto" }}>
                      <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
                        <thead>
                          <tr style={{ borderBottom: "2px solid var(--card-border)", color: "var(--text-secondary)", fontSize: "0.85rem" }}>
                            <th style={{ padding: "10px 5px" }}>Attendee</th>
                            <th style={{ padding: "10px 5px", textAlign: "center" }}>Qty</th>
                            <th style={{ padding: "10px 5px", textAlign: "center" }}>Status</th>
                            <th style={{ padding: "10px 5px", textAlign: "right" }}>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {evTickets.filter(t => 
                            t.buyerName.toLowerCase().includes(ticketSearch.toLowerCase()) || 
                            t.buyerEmail.toLowerCase().includes(ticketSearch.toLowerCase()) ||
                            t.id.toLowerCase().includes(ticketSearch.toLowerCase())
                          ).map((ticket) => (
                            <tr key={ticket.id} style={{ borderBottom: "1px solid var(--card-border)", color: "var(--text-primary)", fontSize: "0.9rem" }}>
                              <td style={{ padding: "12px 5px" }}>
                                <div style={{ fontWeight: 600 }}>
                                  {ticket.buyerName} 
                                  <span style={{ fontFamily: "monospace", color: "var(--accent-primary)", fontSize: "0.8rem", marginLeft: "6px", background: "rgba(99, 102, 241, 0.06)", padding: "1px 5px", borderRadius: "4px" }}>
                                    {ticket.id}
                                  </span>
                                </div>
                                <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)" }}>{ticket.buyerEmail}</div>
                                {ticket.tierName && (
                                  <span style={{ fontSize: "0.75rem", color: "var(--accent-primary)", fontWeight: 700 }}>
                                    {ticket.tierName}
                                  </span>
                                )}
                              </td>
                              <td style={{ padding: "12px 5px", textAlign: "center" }}>{ticket.quantity}</td>
                              <td style={{ padding: "12px 5px", textAlign: "center" }}>
                                {ticket.status === "checked_in" ? (
                                  <span style={{ background: "#d1fae5", color: "#065f46", padding: "2px 8px", borderRadius: "10px", fontSize: "0.75rem", fontWeight: 700 }}>Checked In</span>
                                ) : (
                                  <span style={{ background: "#fef3c7", color: "#92400e", padding: "2px 8px", borderRadius: "10px", fontSize: "0.75rem", fontWeight: 700 }}>Purchased</span>
                                )}
                              </td>
                              <td style={{ padding: "12px 5px", textAlign: "right" }}>
                                {ticket.status === "purchased" ? (
                                  <button 
                                    className="btn-primary" 
                                    style={{ 
                                      padding: "6px 12px", 
                                      fontSize: "0.75rem",
                                      background: evStatus === "active" ? "var(--accent-primary)" : "#cbd5e1",
                                      borderColor: evStatus === "active" ? "var(--accent-primary)" : "#cbd5e1",
                                      cursor: evStatus === "active" ? "pointer" : "not-allowed",
                                      color: evStatus === "active" ? "white" : "#64748b"
                                    }}
                                    disabled={evStatus !== "active"}
                                    onClick={() => handleCheckIn(ticket.id)}
                                  >
                                    Check In (+5 Pts)
                                  </button>
                                ) : (
                                  <span style={{ color: "var(--text-secondary)", fontSize: "0.85rem", fontWeight: 600 }}>✓ Checked In</span>
                                )}
                              </td>
                            </tr>
                          ))}
                          {evTickets.length === 0 && (
                            <tr>
                              <td colSpan={4} style={{ padding: "30px 5px", textAlign: "center", color: "var(--text-secondary)", fontSize: "0.9rem" }}>No tickets purchased for this event.</td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </>
                );
              })()}
            </div>

          </div>
        )}

        {/* TAB 5: SHOP INVENTORY */}
        {activeTab === "shop" && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "flex-start" }}>
            {/* Add/Edit Product */}
            <div className="corp-card" style={{ flex: "1 1 300px" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px" }}>
                {editingProduct ? "Edit Shop Item" : "Add Shop Item"}
              </h2>
              <form onSubmit={handleAddProduct} style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Item Name</label>
                  <input 
                    id="new-product-name"
                    type="text" 
                    required 
                    value={newProdName} 
                    onChange={(e) => setNewProdName(e.target.value)}
                    placeholder="e.g. Scrabble Corporate Deluxe"
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                  />
                </div>

                <div style={{ display: "flex", gap: "10px" }}>
                  <div style={{ flex: 2 }}>
                    <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Price (₦)</label>
                    <input 
                      id="new-product-price"
                      type="number" 
                      required 
                      value={newProdPrice} 
                      onChange={(e) => setNewProdPrice(parseInt(e.target.value) || 0)}
                      style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Product Image URL</label>
                    <input 
                      id="new-product-image"
                      type="text" 
                      required 
                      value={newProdImage} 
                      onChange={(e) => setNewProdImage(e.target.value)}
                      placeholder="e.g. https://images.unsplash.com/..."
                      style={{ width: "100%", padding: "10px 12px", borderRadius: "8px", border: "1px solid var(--card-border)", background: "white", outline: "none", fontSize: "0.9rem", fontFamily: "var(--font-family)" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Category</label>
                  <select 
                    id="new-product-category"
                    value={newProdCategory} 
                    onChange={(e) => setNewProdCategory(e.target.value as any)}
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)", background: "white" }}
                  >
                    <option value="Board Games">Board Games</option>
                    <option value="Card Games">Card Games</option>
                    <option value="Puzzles">Puzzles</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Item Description</label>
                  <textarea 
                    id="new-product-desc"
                    rows={3} 
                    value={newProdDesc} 
                    onChange={(e) => setNewProdDesc(e.target.value)}
                    placeholder="Enter description outlines"
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                  />
                </div>

                <button id="add-product-submit" type="submit" className="btn-primary" style={{ width: "100%", padding: "12px", marginTop: "10px" }}>
                  {editingProduct ? "Save Changes" : "Publish Shop Item"}
                </button>

                {editingProduct && (
                  <button 
                    type="button" 
                    className="btn-secondary" 
                    style={{ width: "100%", padding: "12px", marginTop: "10px", borderColor: "#ef4444", color: "#ef4444" }}
                    onClick={handleCancelEditProduct}
                  >
                    Cancel Edit
                  </button>
                )}
              </form>
            </div>

            {/* Products List */}
            <div className="corp-card" style={{ flex: "1 1 500px" }}>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "25px" }}>Published Catalog</h2>
              
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: "20px" }}>
                {products.map(pr => (
                  <div key={pr.id} className="corp-card" style={{ background: "var(--bg-primary)", display: "flex", flexDirection: "column", padding: "15px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                      <span>{getProductSVG(pr.image, 32)}</span>
                      <div style={{ display: "flex", gap: "8px" }}>
                        <button className="btn-secondary" style={{ border: "none", color: "var(--accent-primary)", padding: "3px", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => handleStartEditProduct(pr)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        </button>
                        <button className="btn-secondary" style={{ border: "none", color: "#ef4444", padding: "3px", display: "flex", alignItems: "center", justifyContent: "center" }} onClick={() => handleDeleteProduct(pr.id)}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
                        </button>
                      </div>
                    </div>
                    <strong style={{ color: "var(--text-primary)", fontSize: "0.95rem" }}>{pr.name}</strong>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginBottom: "10px" }}>{pr.category}</span>
                    <strong style={{ color: "var(--accent-primary)", marginTop: "auto", fontSize: "1rem" }}>₦{pr.price.toLocaleString()}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: DAILY GAMES */}
        {activeTab === "daily_games" && (() => {
          const GAME_TYPES = [
            { id: "trivia", label: "Daily Trivia" },
            { id: "word-hunt", label: "Word Hunt" },
            { id: "match-up", label: "Match Up" },
            { id: "link-up", label: "LinkUp" },
          ] as const;

          const getGameSVG = (id: string) => {
            const size = 24;
            switch(id) {
              case 'trivia': return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: "#8b5cf6"}}><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><circle cx="12" cy="17" r="1"></circle></svg>;
              case 'word-hunt': return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: "#3b82f6"}}><path d="M4 7V4h16v3"></path><path d="M9 20h6"></path><path d="M12 4v16"></path></svg>;
              case 'match-up': return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: "#f59e0b"}}><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>;
              case 'link-up': return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: "#ec4899"}}><rect x="3" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="3" width="7" height="7" rx="1.5"></rect><rect x="14" y="14" width="7" height="7" rx="1.5"></rect><rect x="3" y="14" width="7" height="7" rx="1.5"></rect></svg>;
              case 'who-am-i': return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: "#10b981"}}><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>;
              case 'mystery': return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{color: "#6366f1"}}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>;
              default: return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle></svg>;
            }
          };

          const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Lagos" });
          const [financeTheme, setFinanceTheme] = useState(false);

          return (
            <div style={{ display: "grid", gap: "24px" }}>
              {/* Header */}
              <div className="corp-card" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "16px", padding: "24px" }}>
                <div>
                  <h3 style={{ fontSize: "1.4rem", fontWeight: 800, marginBottom: "4px" }}>Today's Game Status</h3>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: 0 }}>
                    Date: <strong>{todayStr}</strong> — Auto-generated JIT on player visit & nightly cron at 00:00 WAT.
                  </p>
                </div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  <button
                    className="btn-secondary"
                    style={{ padding: "10px 16px", fontSize: "0.85rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "6px" }}
                    onClick={async () => {
                      showToast("Running 7-day queue maintenance...", "info");
                      try {
                        const res = await fetch("/api/cron/generate-challenges", { method: "POST" });
                        const data = await res.json();
                        if (data.success) {
                          await storage.syncFromServer();
                          setChallenges(storage.getDailyChallenges());
                          showToast("Queue maintained successfully!", "success");
                        } else {
                          showToast("Queue maintenance error: " + (data.message || "Unknown error"), "error");
                        }
                      } catch (e: any) {
                        showToast("Failed to run maintenance: " + e.message, "error");
                      }
                    }}
                  >
                    🔄 Maintain 7-Day Queue
                  </button>
                  <button
                    className="btn-primary"
                    style={{ padding: "10px 16px", fontSize: "0.85rem", fontWeight: 800, display: "flex", alignItems: "center", gap: "6px" }}
                    onClick={async () => {
                      showToast("Checking & generating missing games for today...", "info");
                      try {
                        const res = await fetch("/api/games/today");
                        const data = await res.json();
                        if (data.success) {
                          await storage.syncFromServer();
                          setChallenges(storage.getDailyChallenges());
                          showToast(`Ready! ${data.challenges?.length || 0} games live for today.`, "success");
                        } else {
                          showToast("Failed to generate: " + (data.error || "Unknown error"), "error");
                        }
                      } catch (e: any) {
                        showToast("Error checking today: " + e.message, "error");
                      }
                    }}
                  >
                    ⚡ Generate All Missing Today
                  </button>
                </div>
              </div>

              {/* Per-game status cards */}

              {/* Theme toggle */}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderRadius: "12px", background: financeTheme ? "rgba(16,185,129,0.08)" : "var(--bg-secondary)", border: financeTheme ? "1px solid rgba(16,185,129,0.3)" : "1px solid var(--card-border)" }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.95rem" }}>
                    {financeTheme ? "💹 Finance & Business Theme" : "🌍 General Knowledge Theme"}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                    {financeTheme ? "All generated/regenerated games today will be finance themed." : "All generated games will use the default general knowledge theme."}
                  </div>
                </div>
                <button
                  onClick={() => setFinanceTheme(f => !f)}
                  style={{ padding: "8px 16px", borderRadius: "8px", fontWeight: 700, fontSize: "0.85rem", border: "none", cursor: "pointer", background: financeTheme ? "#10b981" : "var(--color-brand)", color: "#fff", whiteSpace: "nowrap", flexShrink: 0 }}
                >
                  {financeTheme ? "Switch to General" : "Switch to Finance"}
                </button>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "20px" }}>
                {GAME_TYPES.map(gt => {
                  const todayChallenge = challenges.find(c => c.gameTypeId === gt.id && c.challengeDate === todayStr);
                  const isLive = todayChallenge?.status === "LIVE" || todayChallenge?.status === "SCHEDULED";
                  return (
                    <div key={gt.id} className="corp-card" style={{ 
                      padding: "24px", 
                      border: isLive ? "1px solid rgba(16,185,129,0.3)" : "1px solid var(--card-border)",
                      boxShadow: isLive ? "0 4px 15px rgba(16,185,129,0.05)" : "var(--shadow-sm)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between"
                    }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                          <div style={{ width: "40px", height: "40px", borderRadius: "10px", background: "var(--bg-secondary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                            {getGameSVG(gt.id)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 800, fontSize: "1.05rem" }}>{gt.label}</div>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", textTransform: "uppercase", letterSpacing: "1px" }}>{gt.id}</div>
                          </div>
                        </div>
                        <span style={{
                          padding: "6px 12px",
                          borderRadius: "20px",
                          fontSize: "0.75rem",
                          fontWeight: 800,
                          background: isLive ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)",
                          color: isLive ? "#10b981" : "#ef4444",
                          display: "flex",
                          alignItems: "center",
                          gap: "4px"
                        }}>
                          {isLive ? (
                            <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> {todayChallenge!.status}</>
                          ) : (
                            <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg> MISSING</>
                          )}
                        </span>
                      </div>

                      <div style={{ display: "flex", gap: "10px" }}>
                        {todayChallenge && (
                          <>
                            <button
                              style={{ flex: 1, padding: "10px", fontSize: "0.85rem", background: "var(--bg-secondary)", border: "1px solid var(--card-border)", borderRadius: "8px", fontWeight: 700, color: "var(--text-primary)", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                              onClick={() => {
                                setEditingChallenge(todayChallenge);
                                setChallengeEditContent(JSON.stringify(todayChallenge.content, null, 2));
                              }}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                              Preview
                            </button>
                            <button
                              style={{ flex: 1, padding: "10px", fontSize: "0.85rem", background: "rgba(239, 68, 68, 0.05)", border: "1px solid rgba(239, 68, 68, 0.2)", borderRadius: "8px", fontWeight: 700, color: "#ef4444", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "6px" }}
                              onClick={async () => {
                                if (!confirm(`Are you sure you want to delete and regenerate today's ${gt.label} challenge? This will overwrite the existing one.`)) return;
                                showToast(`Regenerating ${gt.label}...`, "info");
                                try {
                                  const res = await fetch("/api/games/generate-single", {
                                    method: "POST",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ gameType: gt.id, targetDate: todayStr, overwrite: true, ...(financeTheme && { theme: "finance" }) })
                                  });
                                  const data = await res.json();
                                  if (data.success) {
                                    await storage.syncFromServer();
                                    setChallenges(storage.getDailyChallenges());
                                    showToast(`${gt.label} regenerated successfully!`, "success");
                                  } else {
                                    showToast(`Regeneration failed: ${data.error}`, "error");
                                  }
                                } catch (e) {
                                  showToast(`Network error regenerating ${gt.label}`, "error");
                                }
                              }}
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.59-9.21l5.67-5.67"></path></svg>
                              Regen
                            </button>
                          </>
                        )}

                        {!isLive && (
                          <button
                            className="btn-primary"
                            style={{ width: "100%", padding: "12px", fontSize: "0.9rem", fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}
                            onClick={async () => {
                              showToast(`Generating ${gt.label}... please wait`, "info");
                              try {
                                const res = await fetch("/api/games/generate-single", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ gameType: gt.id, targetDate: todayStr, ...(financeTheme && { theme: "finance" }) })
                                });
                                const data = await res.json();
                                if (data.success) {
                                  await storage.syncFromServer();
                                  setChallenges(storage.getDailyChallenges());
                                  showToast(`${gt.label} generated successfully!`, "success");
                                } else {
                                  showToast(`${gt.label} failed: ${data.error}`, "error");
                                }
                              } catch (e) {
                                showToast(`Network error generating ${gt.label}`, "error");
                              }
                            }}
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
                            Generate {gt.label}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Full challenge history table */}
              <div className="corp-card">
                <h4 style={{ fontWeight: 800, marginBottom: "16px" }}>All Challenges History</h4>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
                    <thead>
                      <tr style={{ borderBottom: "2px solid var(--card-border)", color: "var(--text-secondary)" }}>
                        <th style={{ padding: "12px 10px" }}>Date</th>
                        <th style={{ padding: "12px 10px" }}>Game Type</th>
                        <th style={{ padding: "12px 10px" }}>Status</th>
                        <th style={{ padding: "12px 10px", textAlign: "right" }}>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {challenges.filter(c => c.status === "SCHEDULED").sort((a, b) => b.challengeDate.localeCompare(a.challengeDate)).map((c, i) => (
                        <tr key={c.id || i} style={{ borderBottom: "1px solid var(--card-border)" }}>
                          <td style={{ padding: "14px 10px", fontWeight: 600 }}>{c.challengeDate}</td>
                          <td style={{ padding: "14px 10px" }}>
                            <span style={{ background: "var(--bg-secondary)", padding: "4px 8px", borderRadius: "4px", fontSize: "0.85rem", textTransform: "uppercase", fontWeight: 700 }}>
                              {c.gameTypeId}
                            </span>
                          </td>
                          <td style={{ padding: "14px 10px" }}>
                            <span style={{
                              padding: "4px 12px",
                              borderRadius: "12px",
                              fontSize: "0.8rem",
                              fontWeight: 700,
                              background: c.status === "SCHEDULED" || c.status === "LIVE" ? "rgba(16, 185, 129, 0.1)" : "rgba(239, 68, 68, 0.1)",
                              color: c.status === "SCHEDULED" || c.status === "LIVE" ? "#10b981" : "#ef4444"
                            }}>
                              {c.status}
                            </span>
                          </td>
                          <td style={{ padding: "14px 10px", textAlign: "right" }}>
                            <button
                              className="btn-secondary"
                              style={{ padding: "6px 12px", fontSize: "0.8rem", display: "inline-flex", alignItems: "center", gap: "4px" }}
                              onClick={() => {
                                setEditingChallenge(c);
                                setChallengeEditContent(JSON.stringify(c.content, null, 2));
                              }}
                            >
                              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                              Edit
                            </button>
                          </td>
                        </tr>
                      ))}
                      {challenges.length === 0 && (
                        <tr>
                          <td colSpan={4} style={{ padding: "30px", textAlign: "center", color: "var(--text-secondary)" }}>
                            No challenges yet. Use the cards above to generate each game type.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          );
        })()}


        {/* TAB 7: SYSTEM SETTINGS */}
        {activeTab === "settings" && (
          <div style={{ maxWidth: "600px", margin: "0 auto" }}>
            <div className="corp-card" style={{ border: "1px solid #fca5a5", padding: "30px" }}>
              <h2 style={{ fontSize: "1.6rem", fontWeight: 800, color: "#b91c1c", marginBottom: "15px" }}>System Settings</h2>
              <p style={{ color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: "20px" }}>
                Critical system controls are managed server-side to protect player data, revenue records, and account information.
              </p>
              <div style={{ background: "rgba(239,68,68,0.08)", border: "1px solid #fca5a5", borderRadius: "12px", padding: "20px" }}>
                <strong style={{ color: "#b91c1c" }}>⚠️ Factory Reset has been disabled</strong>
                <p style={{ color: "#7f1d1d", marginTop: "8px", marginBottom: 0, fontSize: "0.9rem", lineHeight: 1.5 }}>
                  This action previously wiped all player accounts, revenue, tickets, and events. Contact your developer to perform any destructive operations safely with a full backup first.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 8: SYSTEM NOTIFICATIONS & INBOX LOGS */}
        {activeTab === "notifications" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "40px" }} className="animate-fade-in">
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "40px", alignItems: "start", maxWidth: "800px", width: "100%", margin: "0 auto" }}>
              
              {/* Web Push Blast */}
              <div className="corp-card" style={{ padding: "30px", border: "1px solid var(--color-brand)" }}>
                <h3 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "10px", display: "flex", alignItems: "center" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "10px" }}>
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                  </svg>
                  Web Push Notification Blast
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "25px" }}>
                  Send an instant push notification to all users who have opted in. This will wake up their device and show on their home screen even if the website is closed.
                </p>

                <div className="form-grid">
                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Push Title</label>
                    <input type="text" value={pushTitle} onChange={e => setPushTitle(e.target.value)} placeholder="e.g. New Games Are Live!" />
                  </div>
                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Message Body</label>
                    <textarea value={pushMessage} onChange={e => setPushMessage(e.target.value)} placeholder="e.g. Come play today's Word Hunt and Trivia to earn 200 points." rows={2}></textarea>
                  </div>
                  <div className="form-group" style={{ gridColumn: "1 / -1" }}>
                    <label>Click URL (Optional)</label>
                    <input type="text" value={pushUrl} onChange={e => setPushUrl(e.target.value)} placeholder="e.g. /games" />
                  </div>
                </div>

                <button
                  className="btn-primary"
                  style={{ width: "100%", marginTop: "20px" }}
                  disabled={isSendingPush || !pushTitle || !pushMessage}
                  onClick={async () => {
                    setIsSendingPush(true);
                    try {
                      const res = await fetch("/api/push/send", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ title: pushTitle, message: pushMessage, url: pushUrl })
                      });
                      const data = await res.json();
                      if (data.success) {
                        showToast(`Push sent to ${data.sentCount} users!`, "success");
                        setPushTitle("");
                        setPushMessage("");
                        setPushUrl("/");
                      } else {
                        showToast(data.error || "Failed to send push", "error");
                      }
                    } catch (e: any) {
                      showToast(e.message || "Failed to send push", "error");
                    }
                    setIsSendingPush(false);
                  }}
                >
                  {isSendingPush ? "Broadcasting..." : "Broadcast Push Notification"}
                </button>
              </div>
              
              {/* Cash Withdrawals Desk */}
              <div className="corp-card" style={{ padding: "30px" }}>
                <h3 style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "10px", display: "flex", alignItems: "center" }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "10px" }}>
                    <line x1="12" y1="1" x2="12" y2="23"/>
                    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                  </svg>
                  Withdrawal Processing Desk
                </h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "25px" }}>
                  Process player cash-out requests. Declining will instantly refund the money to their cash balance.
                </p>

                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "15px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Pending Requests ({withdrawals.filter(w => w.status === "pending").length})
                </h4>

                <div style={{ display: "flex", flexDirection: "column", gap: "15px", marginBottom: "35px" }}>
                  {withdrawals.filter(w => w.status === "pending").length === 0 ? (
                    <div style={{ color: "var(--text-secondary)", padding: "20px 0", textAlign: "center", border: "1px dashed var(--card-border)", borderRadius: "8px" }}>
                      No pending withdrawal requests.
                    </div>
                  ) : (
                    withdrawals.filter(w => w.status === "pending").map(w => (
                      <div key={w.id} style={{ border: "1px solid var(--card-border)", padding: "15px", borderRadius: "12px", background: "var(--bg-primary)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                          <div>
                            <strong style={{ color: "var(--text-primary)", fontSize: "0.95rem" }}>{w.playerName}</strong>
                            <div style={{ fontSize: "0.75rem", color: "var(--text-secondary)", marginTop: "2px" }}>
                              {new Date(w.createdAt).toLocaleString()}
                            </div>
                          </div>
                          <span style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--accent-primary)" }}>
                            ₦{w.amount.toLocaleString()}
                          </span>
                        </div>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginBottom: "15px", background: "white", padding: "8px 10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}>
                          <strong>Account:</strong> {w.paymentDetails}
                        </div>
                        <div style={{ display: "flex", gap: "10px" }}>
                          <button
                            className="btn-primary"
                            style={{ flex: 1, padding: "8px", fontSize: "0.8rem", borderRadius: "8px", fontFamily: "var(--font-family)", cursor: "pointer" }}
                            onClick={() => handleApproveWithdrawal(w.id)}
                          >
                            Approve Payment
                          </button>
                          <button
                            className="btn-secondary"
                            style={{ flex: 1, padding: "8px", fontSize: "0.8rem", color: "#ef4444", borderColor: "#fecaca", borderRadius: "8px", fontFamily: "var(--font-family)", cursor: "pointer" }}
                            onClick={() => handleDeclineWithdrawal(w.id)}
                          >
                            Decline & Refund
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text-primary)", marginBottom: "15px", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  Processed Transactions
                </h4>
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.8rem" }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid var(--card-border)", color: "var(--text-secondary)", textAlign: "left" }}>
                        <th style={{ padding: "8px" }}>Player</th>
                        <th style={{ padding: "8px" }}>Amount</th>
                        <th style={{ padding: "8px", textAlign: "right" }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {withdrawals.filter(w => w.status !== "pending").slice(0, 5).map(w => (
                        <tr key={w.id} style={{ borderBottom: "1px solid var(--card-border)", color: "var(--text-primary)" }}>
                          <td style={{ padding: "8px" }}>{w.playerName}</td>
                          <td style={{ padding: "8px", fontWeight: 700 }}>₦{w.amount.toLocaleString()}</td>
                          <td style={{ padding: "8px", textAlign: "right" }}>
                            <span style={{
                              padding: "2px 6px",
                              borderRadius: "4px",
                              fontSize: "0.7rem",
                              fontWeight: 700,
                              background: w.status === "approved" ? "#d1fae5" : "#fee2e2",
                              color: w.status === "approved" ? "#065f46" : "#991b1b"
                            }}>
                              {w.status.toUpperCase()}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {withdrawals.filter(w => w.status !== "pending").length === 0 && (
                        <tr>
                          <td colSpan={3} style={{ textAlign: "center", padding: "10px", color: "var(--text-secondary)" }}>No processed withdrawals.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB: DONORS & SUBSCRIPTIONS */}
        {activeTab === "donors" && (() => {
          const totalDonated = donorRecords.reduce((sum, d) => sum + (d.amount || 0), 0);
          const activeSubs = donorRecords.filter(d => d.type === "subscription" && d.status === "active");
          const oneTimeDonors = donorRecords.filter(d => d.type === "donation");

          const getNextRenewal = (record: any) => {
            if (record.type !== "subscription") return "—";
            const created = new Date(record.createdAt);
            const next = new Date(created);
            if (record.interval === "monthly") next.setMonth(next.getMonth() + 1);
            else if (record.interval === "annually") next.setFullYear(next.getFullYear() + 1);
            return next.toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" });
          };

          const tierLabel = (tier: string) => {
            const map: Record<string, string> = {
              "tier-1": "Community Anchor",
              "tier-2": "Vanguard",
              "tier-3": "GamesHut Legend",
              "one-time": "One-Time Gift",
            };
            return map[tier] || tier;
          };

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "30px" }} className="animate-fade-in">
              {/* Summary Cards */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px" }}>
                {[
                  { label: "Total Raised", value: `₦${totalDonated.toLocaleString()}`, color: "#3B5CEB" },
                  { label: "Active Subscriptions", value: activeSubs.length, color: "#22c55e" },
                  { label: "One-Time Donors", value: oneTimeDonors.length, color: "#f59e0b" },
                  { label: "Total Donors", value: donorRecords.length, color: "#8b5cf6" },
                ].map(stat => (
                  <div key={stat.label} className="corp-card" style={{ padding: "20px", textAlign: "center" }}>
                    <div style={{ fontSize: "1.8rem", fontWeight: 900, color: stat.color }}>{stat.value}</div>
                    <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)", fontWeight: 600, marginTop: 4 }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Donors Table */}
              <div className="corp-card" style={{ padding: "28px" }}>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "20px", display: "flex", alignItems: "center", gap: 10 }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--color-brand)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
                  </svg>
                  All Donors
                </h3>

                {donorRecords.length === 0 ? (
                  <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                    No donations or subscriptions yet.
                  </div>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
                      <thead>
                        <tr style={{ borderBottom: "2px solid var(--card-border)", color: "var(--text-secondary)", textAlign: "left" }}>
                          <th style={{ padding: "10px 12px", fontWeight: 700 }}>Donor</th>
                          <th style={{ padding: "10px 12px", fontWeight: 700 }}>Email</th>
                          <th style={{ padding: "10px 12px", fontWeight: 700 }}>Tier / Type</th>
                          <th style={{ padding: "10px 12px", fontWeight: 700 }}>Amount</th>
                          <th style={{ padding: "10px 12px", fontWeight: 700 }}>Date</th>
                          <th style={{ padding: "10px 12px", fontWeight: 700 }}>Renewal / Type</th>
                          <th style={{ padding: "10px 12px", fontWeight: 700, textAlign: "right" }}>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[...donorRecords].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).map((record, idx) => {
                          const player = players.find(p => p.id === record.userId);
                          const name = player?.name || record.email?.split("@")[0] || "Guest";
                          return (
                            <tr key={idx} style={{ borderBottom: "1px solid var(--card-border)", color: "var(--text-primary)" }}>
                              <td style={{ padding: "12px" }}>
                                <strong style={{ display: "block", fontSize: "0.9rem" }}>{name}</strong>
                              </td>
                              <td style={{ padding: "12px", color: "var(--text-secondary)", fontSize: "0.8rem" }}>{record.email}</td>
                              <td style={{ padding: "12px" }}>
                                <span style={{
                                  background: record.type === "subscription" ? "rgba(59,92,235,0.1)" : "rgba(245,158,11,0.1)",
                                  color: record.type === "subscription" ? "#3B5CEB" : "#b45309",
                                  padding: "3px 8px", borderRadius: "6px", fontSize: "0.75rem", fontWeight: 700
                                }}>
                                  {tierLabel(record.tier)}
                                </span>
                              </td>
                              <td style={{ padding: "12px", fontWeight: 800, color: "var(--color-brand)" }}>₦{(record.amount || 0).toLocaleString()}</td>
                              <td style={{ padding: "12px", color: "var(--text-secondary)", fontSize: "0.8rem" }}>
                                {new Date(record.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                              </td>
                              <td style={{ padding: "12px", fontSize: "0.8rem", color: "var(--text-secondary)" }}>
                                {record.type === "subscription" ? `Renews ${getNextRenewal(record)}` : "One-time"}
                              </td>
                              <td style={{ padding: "12px", textAlign: "right" }}>
                                <span style={{
                                  padding: "3px 8px", borderRadius: "6px", fontSize: "0.72rem", fontWeight: 700,
                                  background: record.status === "active" ? "#dcfce7" : "#fee2e2",
                                  color: record.status === "active" ? "#166534" : "#991b1b"
                                }}>
                                  {record.status?.toUpperCase() || "PAID"}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          );
        })()}

        {/* ADMIN OVERLAY 1: MANAGE PLAYER WALLET MODAL */}
      {selectedWalletPlayer && (
        <div style={{
          position: "fixed",
          top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(5px)",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 1200,
          padding: "20px"
        }}>
          <div className="corp-card animate-fade-in" style={{ maxWidth: "450px", width: "100%", background: "#ffffff", position: "relative", padding: "40px" }} onClick={(e) => e.stopPropagation()}>
            <button 
              onClick={() => setSelectedWalletPlayer(null)}
              style={{ position: "absolute", top: "20px", right: "20px", background: "none", border: "none", fontSize: "1.8rem", cursor: "pointer", color: "var(--text-secondary)" }}
            >
              &times;
            </button>

            <h3 style={{ fontSize: "1.5rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "10px" }}>Manage Player Wallet</h3>
            <span style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
              {selectedWalletPlayer.name} ({selectedWalletPlayer.email})
            </span>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px", background: "var(--bg-primary)", padding: "15px", borderRadius: "8px", margin: "20px 0" }}>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "block" }}>CASH WALLET</span>
                <strong style={{ fontSize: "1.1rem", color: "#1e3a8a" }}>₦{(selectedWalletPlayer.cashWalletBalance || 0).toLocaleString()}</strong>
              </div>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-secondary)", display: "block" }}>VOUCHER WALLET</span>
                <strong style={{ fontSize: "1.1rem", color: "#166534" }}>₦{(selectedWalletPlayer.voucherWalletBalance || 0).toLocaleString()}</strong>
              </div>
            </div>

            <form onSubmit={handleAdminWalletModify}>
              <div style={{ display: "flex", flexDirection: "column", gap: "15px", marginBottom: "25px" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Wallet Balance Type</label>
                  <select 
                    value={adminWalletType} 
                    onChange={(e) => setAdminWalletType(e.target.value as any)}
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)", background: "white" }}
                  >
                    <option value="voucher">Voucher (Store Credit)</option>
                    <option value="cash">Cash (Withdrawable)</option>
                  </select>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Action</label>
                    <select 
                      value={adminWalletAction} 
                      onChange={(e) => setAdminWalletAction(e.target.value as any)}
                      style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)", background: "white" }}
                    >
                      <option value="credit">Credit (+)</option>
                      <option value="debit">Debit (-)</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Amount (₦)</label>
                    <input 
                      type="number" 
                      required 
                      min={100}
                      value={adminWalletAmount} 
                      onChange={(e) => setAdminWalletAmount(e.target.value === "" ? "" : Number(e.target.value))}
                      placeholder="₦1,000"
                      style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-primary)", marginBottom: "5px", fontWeight: 600 }}>Reason / Description</label>
                  <input 
                    type="text" 
                    value={adminWalletReason} 
                    onChange={(e) => setAdminWalletReason(e.target.value)}
                    placeholder="e.g. Tournament Winner prize payout"
                    style={{ width: "100%", padding: "10px", borderRadius: "6px", border: "1px solid var(--card-border)" }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "10px" }}>
                <button 
                  type="button"
                  className="btn-secondary" 
                  style={{ flex: 1, padding: "12px" }}
                  onClick={() => setSelectedWalletPlayer(null)}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{ flex: 1, padding: "12px" }}
                >
                  Apply Change
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADMIN ALERTS DRAWER OVERLAY */}
      {showAdminNotifDropdown && (
        <div style={{
          position: "fixed",
          top: 0, right: 0, bottom: 0, left: 0,
          background: "rgba(15, 23, 42, 0.4)",
          backdropFilter: "blur(4px)",
          zIndex: 2000,
          display: "flex",
          justifyContent: "flex-end"
        }}
        onClick={() => setShowAdminNotifDropdown(false)}
        >
          <div 
            className="animate-slide-in-right"
            style={{
              width: "100%",
              maxWidth: "400px",
              background: "#ffffff",
              boxShadow: "-10px 0 30px rgba(0,0,0,0.15)",
              display: "flex",
              flexDirection: "column",
              height: "100%",
              padding: "30px"
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--card-border)", paddingBottom: "15px", marginBottom: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-primary)" strokeWidth="2.5">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-primary)", margin: 0 }}>Admin Alerts</h3>
              </div>
              <button 
                onClick={() => setShowAdminNotifDropdown(false)}
                style={{ background: "none", border: "none", fontSize: "1.6rem", cursor: "pointer", color: "var(--text-secondary)" }}
              >
                &times;
              </button>
            </div>
            
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
              <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)", fontWeight: 600 }}>
                {adminNotifications.filter(n => n.userId === "admin" && n.status === "unread").length} Unread
              </span>
              {adminNotifications.filter(n => n.userId === "admin" && n.status !== "deleted").length > 0 && (
                <button
                  onClick={async () => {
                    const all = storage.getNotifications();
                    const updated = all.map(n => n.userId === "admin" ? { ...n, status: "read" as const } : n);
                    await storage.setNotifications(updated);
                    refreshAdminLogs();
                  }}
                  style={{ background: "none", border: "none", color: "var(--accent-primary)", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer" }}
                >
                  Mark all read
                </button>
              )}
            </div>

            <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", paddingRight: "5px" }}>
              {adminNotifications.filter(n => n.userId === "admin" && n.status !== "deleted").length === 0 ? (
                <div style={{ color: "var(--text-secondary)", fontSize: "0.9rem", textAlign: "center", padding: "40px 0" }}>
                  No alerts yet.
                </div>
              ) : (
                adminNotifications.filter(n => n.userId === "admin" && n.status !== "deleted").map(n => (
                  <div key={n.id} style={{ padding: "15px", borderRadius: "12px", background: n.status === "unread" ? "rgba(99, 102, 241, 0.04)" : "transparent", border: "1px solid var(--card-border)", position: "relative" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", marginBottom: "5px" }}>
                      <strong style={{ fontSize: "0.9rem", color: "var(--text-primary)" }}>{n.title}</strong>
                      <button
                        onClick={async () => {
                          const all = storage.getNotifications();
                          const updated = all.map(item => item.id === n.id ? { ...item, status: 'deleted' as const } : item);
                          await storage.setNotifications(updated);
                          refreshAdminLogs();
                        }}
                        style={{ background: "none", border: "none", color: "#ef4444", cursor: "pointer", padding: 0, opacity: 0.7 }}
                      >
                        ✕
                      </button>
                    </div>
                    <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", margin: "0 0 8px 0", lineHeight: 1.4 }}>{n.message}</p>
                    <span style={{ fontSize: "0.7rem", color: "var(--text-secondary)" }}>
                      {new Date(n.createdAt).toLocaleDateString([], { month: "short", day: "numeric" })} {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

        </div>
        </main>
      </div>


      {/* Confirmation Modal — fixed overlay, lives outside main scroll area */}
      {confirmModal && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: "rgba(15, 23, 42, 0.4)",
          backdropFilter: "blur(8px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999999,
          padding: "20px"
        }}>
          <div style={{
            background: "#ffffff",
            borderRadius: "16px",
            border: "1px solid var(--card-border)",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            maxWidth: "450px",
            width: "100%",
            padding: "30px",
            animation: "toast-slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
          }}>
            <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--text-primary)", marginBottom: "12px", display: "flex", alignItems: "center", gap: "10px" }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                <line x1="12" y1="9" x2="12" y2="13" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
              {confirmModal.title}
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.5, marginBottom: "24px" }}>
              {confirmModal.message}
            </p>
            <div style={{ display: "flex", gap: "12px", justifyContent: "flex-end" }}>
              <button 
                className="btn-secondary" 
                style={{ padding: "10px 20px", fontSize: "0.9rem" }}
                onClick={() => setConfirmModal(null)}
              >
                Cancel
              </button>
              <button 
                className="btn-primary" 
                style={{ background: "#ef4444", borderColor: "#ef4444", padding: "10px 20px", fontSize: "0.9rem" }}
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
              >
                Confirm Action
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview/Edit Challenge Modal */}
      {editingChallenge && (
        <div style={{
          position: "fixed",
          top: 0, left: 0, right: 0, bottom: 0,
          background: "rgba(15, 23, 42, 0.6)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 999999,
          padding: "20px"
        }}>
          <div style={{
            background: "#ffffff",
            borderRadius: "16px",
            border: "1px solid var(--card-border)",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
            maxWidth: "600px",
            width: "100%",
            maxHeight: "90vh",
            display: "flex",
            flexDirection: "column",
            animation: "toast-slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
          }}>
            <div style={{ padding: "20px", borderBottom: "1px solid var(--card-border)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 800, margin: 0 }}>
                {editingChallenge.gameTypeId.toUpperCase()} - {editingChallenge.challengeDate}
              </h3>
              <button 
                onClick={() => setEditingChallenge(null)}
                style={{ background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "var(--text-secondary)" }}
              >&times;</button>
            </div>
            
            <div style={{ padding: "20px", flex: 1, overflowY: "auto" }}>
              <label style={{ display: "block", fontSize: "0.85rem", color: "var(--text-secondary)", marginBottom: "8px", fontWeight: 600 }}>
                Challenge Content (JSON Format)
              </label>
              <textarea
                value={challengeEditContent}
                onChange={(e) => setChallengeEditContent(e.target.value)}
                style={{
                  width: "100%",
                  height: "300px",
                  padding: "12px",
                  borderRadius: "8px",
                  border: "1px solid var(--card-border)",
                  fontFamily: "monospace",
                  fontSize: "0.85rem",
                  resize: "vertical",
                  background: "var(--bg-secondary)",
                  color: "var(--text-primary)"
                }}
              />
            </div>
            
            <div style={{ padding: "20px", borderTop: "1px solid var(--card-border)", display: "flex", justifyContent: "flex-end", gap: "10px" }}>
              <button className="btn-secondary" onClick={() => setEditingChallenge(null)}>Cancel</button>
              <button 
                className="btn-primary" 
                onClick={async () => {
                  try {
                    const parsedContent = JSON.parse(challengeEditContent);
                    const allChallenges = storage.getDailyChallenges();
                    const updated = allChallenges.map(c => 
                      c.id === editingChallenge.id ? { ...c, content: parsedContent } : c
                    );
                    
                    // Optimistic update locally
                    storage.setDailyChallenges(updated);
                    setChallenges(updated);
                    showToast("Challenge updated successfully", "success");
                    
                    // Also sync to server database via API 
                    await fetch("/api/cron/publish-daily", { method: "POST" });
                    
                    setEditingChallenge(null);
                  } catch (e) {
                    showToast("Invalid JSON formatting", "error");
                  }
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========== PARTNER PORTAL SHARE MODAL ========== */}
      {partnerModalEvent && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background: "rgba(15, 23, 42, 0.7)",
          backdropFilter: "blur(4px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999,
          padding: "20px"
        }}>
          <div className="corp-card animate-fade-in" style={{ maxWidth: "550px", width: "100%", padding: "30px", borderRadius: "20px", background: "#ffffff", boxShadow: "0 20px 50px rgba(0,0,0,0.2)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3b5ceb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "#0f172a", margin: 0 }}>
                  Partner Transparency Link
                </h3>
              </div>
              <button 
                onClick={() => setPartnerModalEvent(null)}
                style={{ background: "none", border: "none", fontSize: "1.2rem", cursor: "pointer", color: "#64748b" }}
              >
                ✕
              </button>
            </div>

            <p style={{ fontSize: "0.88rem", color: "#64748b", lineHeight: 1.5, marginBottom: "20px" }}>
              Share this live transparency dashboard link with external partners, sponsors, or collaborators for <strong>{partnerModalEvent.title}</strong>. They will be able to view live ticket sales, revenue metrics, tier breakdowns, and attendee lists.
            </p>

            <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "20px" }}>
              <label style={{ display: "block", fontSize: "0.75rem", fontWeight: 700, color: "#64748b", textTransform: "uppercase", marginBottom: "6px" }}>
                Shareable Partner URL
              </label>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <input 
                  type="text" 
                  readOnly
                  value={`${typeof window !== "undefined" ? window.location.origin : ""}/events/partner/${partnerModalEvent.id}`}
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    fontSize: "0.85rem",
                    fontFamily: "monospace",
                    background: "#ffffff",
                    color: "#0f172a"
                  }}
                />
                <button
                  className="btn-primary"
                  style={{ padding: "10px 16px", fontSize: "0.85rem", fontWeight: 700, whiteSpace: "nowrap" }}
                  onClick={() => {
                    const url = `${window.location.origin}/events/partner/${partnerModalEvent.id}`;
                    navigator.clipboard.writeText(url);
                    showToast("Partner Link copied to clipboard! 📋", "success");
                  }}
                >
                  Copy Link
                </button>
              </div>
            </div>

            <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <a
                href={`/events/partner/${partnerModalEvent.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
                style={{ textDecoration: "none", fontSize: "0.85rem", padding: "10px 16px", fontWeight: 700, color: "#3b5ceb" }}
              >
                Preview Partner View ↗
              </a>
              <button 
                className="btn-secondary"
                style={{ fontSize: "0.85rem", padding: "10px 16px" }}
                onClick={() => setPartnerModalEvent(null)}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
