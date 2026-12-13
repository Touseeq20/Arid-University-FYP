import React, { createContext, useState, useContext } from 'react';
import { DUMMY_COMPLAINTS } from '../utils/dummyData';

const ComplaintContext = createContext();

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState(DUMMY_COMPLAINTS);

  const addComplaint = (newComplaint) => {
    const complaint = {
      ...newComplaint,
      id: (complaints.length + 1).toString(),
      createdAt: new Date().toISOString(),
      status: 'Pending',
      replies: [],
    };
    setComplaints([complaint, ...complaints]);
  };

  const updateComplaintStatus = (id, status) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, status } : c));
  };

  const addReply = (complaintId, message) => {
    const newReply = {
      id: Math.random().toString(36).substr(2, 9),
      sender: 'Admin',
      message,
      createdAt: new Date().toISOString(),
    };
    setComplaints(prev => prev.map(c => 
      c.id === complaintId 
        ? { ...c, replies: [...c.replies, newReply] } 
        : c
    ));
  };

  return (
    <ComplaintContext.Provider value={{ complaints, addComplaint, updateComplaintStatus, addReply }}>
      {children}
    </ComplaintContext.Provider>
  );
};

export const useComplaints = () => useContext(ComplaintContext);
