import React, { useEffect, useState } from 'react';
import { CitizenSidebar, CitizenTab } from './CitizenSidebar';
import { CitizenHeader } from './CitizenHeader';
import { CitizenDashboard } from '../pages/CitizenDashboard';
import { ReportCrimePage } from '../pages/ReportCrimePage';
import { MyComplaintsPage } from '../pages/MyComplaintsPage';
import { ComplaintDetailsPage } from '../pages/ComplaintDetailsPage';
import { NotificationsPage } from '../pages/NotificationsPage';
import { ProfilePage } from '../pages/ProfilePage';
import {
  CitizenComplaint,
  CitizenNotification,
  CitizenStats,
  CitizenUser,
} from '../types/citizen';
import { citizenApi } from '../services/citizenApi';

interface CitizenLayoutProps {
  currentUser: CitizenUser;
  onLogout: () => void;
  onUpdateCurrentUser: (user: CitizenUser) => void;
}

export const CitizenLayout: React.FC<CitizenLayoutProps> = ({
  currentUser,
  onLogout,
  onUpdateCurrentUser,
}) => {
  const [currentTab, setCurrentTab] = useState<CitizenTab>('dashboard');
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);

  const [complaints, setComplaints] = useState<CitizenComplaint[]>([]);
  const [notifications, setNotifications] = useState<CitizenNotification[]>([]);
  const [stats, setStats] = useState<CitizenStats>({
    total: 0,
    underReview: 0,
    underInvestigation: 0,
    resolved: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [compList, notifList, statData] = await Promise.all([
        citizenApi.getComplaints(),
        citizenApi.getNotifications(),
        citizenApi.getStats(),
      ]);
      setComplaints(compList);
      setNotifications(notifList);
      setStats(statData);
    } catch (err) {
      console.warn('Citizen API initial fetch fallback:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [currentUser.id]);

  const handleNavigate = (tab: CitizenTab, complaintId?: string) => {
    if (complaintId) {
      setSelectedComplaintId(complaintId);
      setCurrentTab('complaint_details');
    } else {
      setCurrentTab(tab);
    }
  };

  const handleMarkNotificationRead = async (id: string) => {
    await citizenApi.markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleComplaintSubmitted = (newComplaint: CitizenComplaint) => {
    setComplaints((prev) => [newComplaint, ...prev]);
    citizenApi.getStats().then(setStats);
    citizenApi.getNotifications().then(setNotifications);
  };

  const activeComplaint =
    complaints.find((c) => c.id === selectedComplaintId) || complaints[0];

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 transition-colors duration-300">
      {/* Citizen Sidebar */}
      <CitizenSidebar
        currentTab={currentTab}
        onSelectTab={handleNavigate}
        notifications={notifications}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Citizen Header */}
        <CitizenHeader
          currentTab={currentTab}
          currentUser={currentUser}
          notifications={notifications}
          onSelectTab={handleNavigate}
          onLogout={onLogout}
        />

        {/* Citizen Main Page View */}
        <main className="flex-1 overflow-y-auto bg-slate-50/70 dark:bg-[#060a12] transition-colors duration-300">
          {currentTab === 'dashboard' && (
            <CitizenDashboard
              user={currentUser}
              stats={stats}
              complaints={complaints}
              notifications={notifications}
              onNavigate={handleNavigate}
            />
          )}

          {currentTab === 'report' && (
            <ReportCrimePage
              user={currentUser}
              onNavigate={handleNavigate}
              onComplaintSubmitted={handleComplaintSubmitted}
            />
          )}

          {currentTab === 'complaints' && (
            <MyComplaintsPage
              complaints={complaints}
              onNavigate={handleNavigate}
            />
          )}

          {currentTab === 'complaint_details' && activeComplaint && (
            <ComplaintDetailsPage
              complaint={activeComplaint}
              onNavigate={handleNavigate}
            />
          )}

          {currentTab === 'notifications' && (
            <NotificationsPage
              notifications={notifications}
              onMarkRead={handleMarkNotificationRead}
              onNavigate={handleNavigate}
            />
          )}

          {currentTab === 'profile' && (
            <ProfilePage
              user={currentUser}
              onUpdateUser={onUpdateCurrentUser}
              onLogout={onLogout}
            />
          )}
        </main>
      </div>
    </div>
  );
};
