import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
  useMemo,
} from 'react';
import {
  getComplaints,
  createComplaint,
  updateComplaint,
  addReply as addReplyToDb,
  getNotifications,
  markNotificationsRead,
  markComplaintNotificationsRead,
} from '../db/database';
import { useAuth } from './AuthContext';

const ComplaintContext = createContext();

export const ComplaintProvider = ({ children }) => {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const refreshNotifications = useCallback(async () => {
    if (!user?.id) {
      setNotifications([]);
      return;
    }
    try {
      const list = await getNotifications(user.id);
      setNotifications(list);
    } catch (e) {
      // Notifications are optional; keep the app responsive.
    }
  }, [user?.id]);

  const refresh = useCallback(async () => {
    try {
      const list = await getComplaints();
      setComplaints(list);
      await refreshNotifications();
    } catch (e) {
      // Leave the current list in place if loading fails.
    } finally {
      setLoading(false);
    }
  }, [refreshNotifications]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addComplaint = useCallback(
    async (payload) => {
      const id = await createComplaint(payload);
      await refresh();
      return id;
    },
    [refresh]
  );

  const updateComplaintStatus = useCallback(
    async (id, status, changedBy) => {
      await updateComplaint(id, { status }, changedBy);
      await refresh();
    },
    [refresh]
  );

  const updateComplaintPriority = useCallback(
    async (id, priority) => {
      await updateComplaint(id, { priority });
      await refresh();
    },
    [refresh]
  );

  const updateComplaintCategory = useCallback(
    async (id, category) => {
      await updateComplaint(id, { category });
      await refresh();
    },
    [refresh]
  );

  const assignDepartment = useCallback(
    async (id, assignedDepartment) => {
      await updateComplaint(id, { assignedDepartment });
      await refresh();
    },
    [refresh]
  );

  const addReply = useCallback(
    async ({ complaintId, senderId, senderName, senderRole, message }) => {
      await addReplyToDb({ complaintId, senderId, senderName, senderRole, message });
      await refresh();
    },
    [refresh]
  );

  const markAllRead = useCallback(async () => {
    if (!user?.id) return;
    await markNotificationsRead(user.id);
    await refreshNotifications();
  }, [user?.id, refreshNotifications]);

  const markComplaintRead = useCallback(
    async (complaintId) => {
      if (!user?.id) return;
      await markComplaintNotificationsRead(user.id, complaintId);
      await refreshNotifications();
    },
    [user?.id, refreshNotifications]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  return (
    <ComplaintContext.Provider
      value={{
        complaints,
        notifications,
        unreadCount,
        loading,
        refresh,
        refreshNotifications,
        addComplaint,
        updateComplaintStatus,
        updateComplaintPriority,
        updateComplaintCategory,
        assignDepartment,
        addReply,
        markAllRead,
        markComplaintRead,
      }}
    >
      {children}
    </ComplaintContext.Provider>
  );
};

export const useComplaints = () => useContext(ComplaintContext);
