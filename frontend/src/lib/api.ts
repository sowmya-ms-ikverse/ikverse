export const BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function request(path: string, { method = "GET", body, token, isFormData }: { method?: string; body?: any; token?: string; isFormData?: boolean } = {}) {
  const headers: Record<string, string> = {};
  
  // Don't set Content-Type for FormData, let browser set it with boundary
  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: isFormData ? body : (body ? JSON.stringify(body) : undefined),
    cache: "no-store",
  });

  const text = await res.text();
  let data: any = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch (err) {
    data = {};
  }

  // Handle authentication errors.
  // 401 means session/token is invalid and should force logout.
  // 403 is authorization/business denial and should NOT force logout.
  if (res.status === 401) {
    // Clear tokens and user data on auth error
    Token.clear();
    localStorage.removeItem("ik_user");
    
    // If we're not already on the home page, redirect to home
    if (window.location.pathname !== "/" && !window.location.pathname.startsWith("/login") && !window.location.pathname.startsWith("/signup")) {
      window.location.href = "/";
    }
    
    throw new Error(
      data?.message ||
        data?.error ||
        (Array.isArray(data?.errors) ? data.errors[0]?.msg : null) ||
        "Invalid credentials or session expired. Please login again."
    );
  }

  if (!res.ok) {
    throw new Error(
      data?.message ||
        data?.detail ||
        data?.error ||
        (Array.isArray(data?.errors) ? data.errors[0]?.msg : null) ||
        `HTTP ${res.status}`
    );
  }

  return data;
}

export const AuthAPI = {
  signup(payload: {
    email: string;
    password: string;
    role: string;
    first_name: string;
    last_name: string;
    mobile: string;
    city: string;
    otp_verification_id: string;
  }) {
    return request("/api/auth/signup", { method: "POST", body: payload });
  },
  login(payload: any) {
    // Note: Use Auth0 SDK for login.
    console.warn("AuthAPI.login called: Login should be handled by Auth0 SDK.");
    return Promise.reject(new Error("Use Auth0 SDK for login"));
  },
  logout() {
    Token.clear();
    return Promise.resolve({ message: "Logged out locally" });
  },
  me(token: string) {
    return request("/api/auth/me", { token });
  },
  registerRole(payload: { role: string }, token: string) {
    return request("/api/auth/register-role", { method: "POST", body: payload, token });
  },
  registerProfile(payload: { first_name: string; last_name: string; email?: string; mobile: string; city: string }, token: string) {
    return request("/api/auth/register-profile", { method: "POST", body: payload, token });
  },
  sendOTP(payload: any) {
    return request("/api/auth/send-otp", { method: "POST", body: payload });
  },
  verifyOTP(payload: any) {
    return request("/api/auth/verify-otp", { method: "POST", body: payload });
  },
  sendEmailOTP(payload: { email: string }) {
    return request("/api/auth/send-email-otp", { method: "POST", body: payload });
  },
  verifyEmailOTP(payload: { email: string; otp: string }) {
    return request("/api/auth/verify-email-otp", { method: "POST", body: payload });
  },
  checkEmail(payload: { email: string }) {
    return request("/api/auth/check-email", { method: "POST", body: payload });
  },
  checkPhone(payload: { phone: string }) {
    return request("/api/auth/check-phone", { method: "POST", body: payload });
  },
  changePassword(payload: { currentPassword: string; newPassword: string }, token: string) {
    return request("/api/auth/change-password", { method: "POST", body: payload, token });
  },
  initiateGoogleAuth() {
    return request("/api/auth/google/initiate", { method: "GET" });
  },
  verifyGoogleSession(payload: { sessionId: string }) {
    return request("/api/auth/google/verify-session", { method: "POST", body: payload });
  },
  loginDirect(payload: { email: string; password: string }) {
    return request("/api/auth/login-direct", { method: "POST", body: payload });
  },
  sendMobileOTP(payload: { mobile: string }) {
    return request("/api/auth/otp/send", { method: "POST", body: payload });
  },
  verifyMobileOTP(payload: { verification_id: string; otp: string; mobile: string }) {
    return request("/api/auth/otp/verify", { method: "POST", body: payload });
  },
};

export const UserAPI = {
  updateMe(payload: any, token: string) {
    return request("/api/user/me", { method: "PUT", body: payload, token });
  },
  getPreferences(token: string) {
    return request("/api/user/preferences", { token });
  },
  savePreferences(payload: { selectedStyles: string[] }, token: string) {
    return request("/api/user/preferences", { method: "POST", body: payload, token });
  },
  analyzePreferences(payload: { selectedImageIds: number[] }, token: string) {
    return request("/api/user/preferences/analyze", { method: "POST", body: payload, token });
  },
  getNotificationPreferences(token: string) {
    return request("/api/user/notification-preferences", { token });
  },
  saveNotificationPreferences(payload: {
    email?: boolean;
    push?: boolean;
    sms?: boolean;
    marketing?: boolean;
    bookingReminders?: boolean;
    orderUpdates?: boolean;
  }, token: string) {
    return request("/api/user/notification-preferences", { method: "POST", body: payload, token });
  },
  uploadAvatar(file: File, token: string) {
    const formData = new FormData();
    formData.append("avatar", file);
    return request("/api/user/avatar", { 
      method: "POST", 
      body: formData, 
      token,
      isFormData: true 
    });
  },
  getHomeownersWithProperties(token: string) {
    return request("/api/user/homeowners-with-properties", { token });
  },
  deleteAccount(payload: { confirmationText: string }, token: string) {
    return request("/api/user/delete-account", { method: "POST", body: payload, token });
  },
};

export const BillingAPI = {
  get(token: string) {
    return request("/api/billing-address", { token });
  },
  save(payload: {
    door?: string;
    address: string;
    city: string;
    state?: string;
    pincode?: string;
  }, token: string) {
    return request("/api/billing-address", { method: "PUT", body: payload, token });
  },
  remove(token: string) {
    return request("/api/billing-address", { method: "DELETE", token });
  },
};

export const ProjectAPI = {
  getAll(token: string, params?: { status?: string; limit?: number; offset?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString() : '';
    return request(`/api/projects${query ? `?${query}` : ''}`, { token });
  },
  getById(id: string, token: string) {
    return request(`/api/projects/${id}`, { token });
  },
  create(payload: { homeownerId: number; propertyId: number; name: string; configuration: string; propertyName: string; city: string; startDate: string; eta?: string; status?: string; progress?: number; thumbnail?: string }, token: string) {
    return request("/api/projects", { method: "POST", body: payload, token });
  },
  update(id: string, payload: any, token: string) {
    return request(`/api/projects/${id}`, { method: "PUT", body: payload, token });
  },
  delete(id: string, token: string) {
    return request(`/api/projects/${id}`, { method: "DELETE", token });
  },
  // Project Document APIs
  getDocuments(projectId: string, token: string, documentType?: string) {
    const query = documentType ? `?documentType=${documentType}` : '';
    return request(`/api/projects/${projectId}/documents${query}`, { token });
  },
  getDocumentVersions(projectId: string, documentType: string, token: string) {
    return request(`/api/projects/${projectId}/documents/${documentType}/versions`, { token });
  },
  uploadDocument(projectId: string, file: File, documentType: string, name: string, token: string) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("documentType", documentType);
    formData.append("name", name);
    return request(`/api/projects/${projectId}/documents`, { 
      method: "POST", 
      body: formData, 
      token,
      isFormData: true 
    });
  },
  approveDocument(projectId: string, documentId: string, token: string) {
    return request(`/api/projects/${projectId}/documents/${documentId}/approve`, { 
      method: "POST", 
      token 
    });
  },
  rejectDocument(projectId: string, documentId: string, rejectionReason: string, token: string) {
    return request(`/api/projects/${projectId}/documents/${documentId}/reject`, { 
      method: "POST", 
      body: { rejectionReason },
      token 
    });
  },
  // Site Validation APIs
  scheduleSiteValidation(projectId: string, validationType: string, scheduledAt: string, token: string, notes?: string) {
    return request(`/api/projects/${projectId}/schedule`, {
      method: "POST",
      body: { validationType, scheduledAt, notes },
      token
    });
  },
  updateSiteValidationStatus(projectId: string, validationType: string, status: string, token: string, completedAt?: string, notes?: string) {
    return request(`/api/projects/${projectId}/${validationType}/status`, {
      method: "PUT",
      body: { status, completedAt, notes },
      token
    });
  },
  getSiteValidation(projectId: string, validationType: string, token: string) {
    return request(`/api/projects/${projectId}/${validationType}`, { token });
  },
  // Project Roadmap APIs
  getProjectRoadmap(projectId: string, token: string) {
    return request(`/api/projects/${projectId}/roadmap`, { token });
  },
  updateRoadmap(projectId: string, roadmap: any, token: string) {
    return request(`/api/projects/${projectId}/roadmap`, {
      method: "PUT",
      body: { roadmap },
      token
    });
  },
  updateRoadmapSubStage(projectId: string, stageId: string, subStageId: string, status: string, token: string) {
    return request(`/api/projects/${projectId}/roadmap/${stageId}/${subStageId}`, {
      method: "PUT",
      body: { status },
      token
    });
  },
  // Payment Milestone APIs
  uploadInvoice(projectId: string, milestoneId: string, file: File, token: string) {
    const formData = new FormData();
    formData.append("file", file);
    return request(`/api/projects/${projectId}/${milestoneId}/invoice`, {
      method: "POST",
      body: formData,
      token,
      isFormData: true
    });
  },
  getInvoice(projectId: string, milestoneId: string, token: string) {
    return request(`/api/projects/${projectId}/${milestoneId}/invoice`, { token });
  },
  updateMilestoneStatus(projectId: string, milestoneId: string, status: string, token: string, paidAt?: string) {
    return request(`/api/projects/${projectId}/${milestoneId}/status`, {
      method: "PUT",
      body: { status, paidAt },
      token
    });
  },
  // Contract APIs
  uploadContract(projectId: string, file: File, token: string, payload?: {
    contractValue?: number;
    bookingAmount?: number;
    milestones?: Array<{ key?: string; name?: string; percentage?: number; amount?: number }>;
  }) {
    const formData = new FormData();
    formData.append("file", file);
    if (payload?.contractValue !== undefined) {
      formData.append("contractValue", String(payload.contractValue));
    }
    if (payload?.bookingAmount !== undefined) {
      formData.append("bookingAmount", String(payload.bookingAmount));
    }
    if (payload?.milestones) {
      formData.append("milestones", JSON.stringify(payload.milestones));
    }
    return request(`/api/projects/${projectId}/contract/upload`, {
      method: "POST",
      body: formData,
      token,
      isFormData: true
    });
  },
  signContract(projectId: string, token: string) {
    return request(`/api/projects/${projectId}/contract/sign`, {
      method: "POST",
      token
    });
  },
  getContract(projectId: string, token: string) {
    return request(`/api/projects/${projectId}/contract`, { token });
  },
};

export const PropertyAPI = {
  getAll(token: string) {
    return request("/api/properties", { token });
  },
  getById(id: string, token: string) {
    return request(`/api/properties/${id}`, { token });
  },
  create(payload: any, token: string) {
    return request("/api/properties", { method: "POST", body: payload, token });
  },
  update(id: string, payload: any, token: string) {
    return request(`/api/properties/${id}`, { method: "PUT", body: payload, token });
  },
  delete(id: string, token: string) {
    return request(`/api/properties/${id}`, { method: "DELETE", token });
  },
  uploadFloorPlan(file: File, token: string) {
    const formData = new FormData();
    formData.append("floorplan", file);
    return request("/api/properties/upload-floorplan", { 
      method: "POST", 
      body: formData, 
      token,
      isFormData: true 
    });
  },
};

export const DashboardAPI = {
  getStats(token: string) {
    return request("/api/dashboard/stats", { token });
  },
};

export const DesignerAPI = {
  getStats(token: string) {
    return request("/api/designer/stats", { token });
  },
  getLeads(token: string) {
    return request("/api/designer/leads", { token });
  },
  getExpertise(token: string) {
    return request("/api/designer/expertise", { token });
  },
  updateExpertise(selectedStyles: string[], token: string) {
    return request("/api/designer/expertise", { 
      method: "POST", 
      body: { selectedStyles }, 
      token 
    });
  },
  getReviews(token: string) {
    return request("/api/designer/reviews", { token });
  },
  getOffers(token: string) {
    return request("/api/designer/offers", { token });
  },
  getServiceCities(token: string) {
    return request("/api/designer/service-cities", { token });
  },
  updateServiceCities(cities: string[], token: string) {
    return request("/api/designer/service-cities", {
      method: "PUT",
      body: { cities },
      token,
    });
  },
  search(params: { state?: string; city?: string; pincode?: string; designStyle?: string; designStyles?: string[]; limit?: number; offset?: number }, token: string) {
    const queryParams: [string, string][] = [];
    
    // Handle regular params
    Object.entries(params).forEach(([k, v]) => {
      if (k === 'designStyles' && Array.isArray(v) && v.length > 0) {
        // Handle array of design styles - send as comma-separated or multiple query params
        queryParams.push(['designStyles', v.join(',')]);
      } else if (k !== 'designStyles' && v !== undefined && v !== '') {
        queryParams.push([k, String(v)]);
      }
    });
    
    const query = new URLSearchParams(queryParams).toString();
    return request(`/api/designer/search${query ? `?${query}` : ''}`, { token });
  },
  getProfile(designerId: string, token: string) {
    return request(`/api/designer/${designerId}/profile`, { token });
  },
  getProjects(designerId: string, token: string) {
    return request(`/api/designer/${designerId}/projects`, { token });
  },
  getRenders(designerId: string, token: string) {
    return request(`/api/designer/${designerId}/renders`, { token });
  },
  getDesignerReviews(designerId: string, token: string) {
    return request(`/api/designer/${designerId}/reviews`, { token });
  },
  submitReview(designerId: string, data: { rating: number; review: string; projectId?: string; projectName?: string }, token: string) {
    return request(`/api/designer/${designerId}/reviews`, {
      method: "POST",
      body: data,
      token
    });
  },
};

export const HomeownerAPI = {
  search(params: { state?: string; city?: string; pincode?: string; designStyles?: string[]; limit?: number; offset?: number }, token: string) {
    const queryParams: [string, string][] = [];
    Object.entries(params || {}).forEach(([k, v]) => {
      if (k === 'designStyles' && Array.isArray(v) && v.length > 0) {
        queryParams.push(['designStyles', v.join(',')]);
      } else if (v !== undefined && v !== '') {
        queryParams.push([k, String(v)]);
      }
    });
    const query = new URLSearchParams(queryParams).toString();
    return request(`/api/homeowner/search${query ? `?${query}` : ''}`, { token });
  },
  getOffers(token: string) {
    return request('/api/homeowner/offers', { token });
  },
};

export const AdsAPI = {
  getAds(token: string) {
    return request('/api/ads', { token });
  },
};

export const MessagesAPI = {
  getConversations(tab: string, token: string) {
    const query = tab ? `?tab=${tab}` : '';
    return request(`/api/messages/conversations${query}`, { token });
  },
  startConversation(otherUserId: string | number, token: string) {
    const raw = String(otherUserId).trim();
    const normalizedOtherUserId =
      typeof otherUserId === 'number'
        ? otherUserId
        : raw.includes('|')
          ? raw
          : Number(raw);
    return request(`/api/messages/conversations/start`, {
      method: "POST",
      body: { otherUserId: normalizedOtherUserId, type: "CHAT" },
      token,
    });
  },
  getMessages(conversationId: string, token: string) {
    return request(`/api/messages/conversations/${conversationId}/messages`, { token });
  },
  sendMessage(conversationId: string, body: string, token: string) {
    return request(`/api/messages/conversations/${conversationId}/messages`, {
      method: "POST",
      body: { body },
      token,
    });
  },
  markRead(conversationId: string, token: string) {
    return request(`/api/messages/conversations/${conversationId}/read`, { method: "POST", token });
  },
  closeConversation(conversationId: string, token: string) {
    return request(`/api/superadmin/conversations/${conversationId}/close`, { method: "POST", token });
  },
};

export const BookingAPI = {
  getCalcomLaunchUrl(token: string, expertId?: string | number) {
    const query = expertId !== undefined && expertId !== null ? `?expert_id=${expertId}` : "";
    return request(`/api/bookings/calcom/launch-url${query}`, { token });
  },
  getMyCalcomBookings(token: string) {
    return request("/api/bookings/my", { token });
  },
  getCalcomWebhookHealth() {
    return request("/api/webhooks/calcom/health");
  },
  manualSyncFromCalcom(token: string) {
    return request("/api/bookings/sync/manual", { method: "POST", token });
  },
  // Homeowner booking endpoints
  getAll(token: string, params?: { status?: string; limit?: number; offset?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString() : '';
    return request(`/api/bookings${query ? `?${query}` : ''}`, { token });
  },
  getUpcoming(token: string) {
    return request("/api/bookings/upcoming", { token });
  },
  getAvailableSlots(token: string, designerId: string, date: string) {
    return request(`/api/bookings/available-slots?designerId=${designerId}&date=${date}`, { token });
  },
  getAvailableSlotsByBooking(token: string, bookingUid: string, date: string) {
    return request(`/api/bookings/available-slots-by-booking?bookingUid=${encodeURIComponent(bookingUid)}&date=${date}`, { token });
  },
  create(payload: {
    designerId: number;
    consultationType: 'design' | 'vastu';
    packageId: number;
    date: string;
    time: string;
    notes?: string;
    meetingType?: 'online' | 'in-person';
  }, token: string) {
    return request("/api/bookings", { method: "POST", body: payload, token });
  },
  update(id: string, payload: {
    date?: string;
    time?: string;
    status?: string;
    notes?: string;
    designerNotes?: string;
  }, token: string) {
    return request(`/api/bookings/${id}`, { method: "PUT", body: payload, token });
  },
  reschedule(bookingUid: string, payload: {
    date: string;
    time: string;
    reason?: string;
  }, token: string) {
    return request(`/api/bookings/${bookingUid}/reschedule`, { method: "POST", body: payload, token });
  },
  cancel(id: string, token: string, reason = 'User requested cancellation') {
    return request(`/api/bookings/${id}/cancel`, { method: "PATCH", body: { reason }, token });
  },
  delete(id: string, token: string) {
    return request(`/api/bookings/${id}`, { method: "DELETE", token });
  },
  // Designer booking endpoints
  getDesignerBookings(token: string, params?: { status?: string; limit?: number; offset?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString() : '';
    return request(`/api/bookings/designer${query ? `?${query}` : ''}`, { token });
  },
  getDesignerUpcoming(token: string) {
    return request("/api/bookings/designer/upcoming", { token });
  },
};

export const BookingExpertsAPI = {
  list(token: string, params?: { expert_type?: "designer" | "vastu_consultant"; available?: boolean }) {
    const query = params
      ? new URLSearchParams(
          Object.entries(params)
            .filter(([_, v]) => v !== undefined)
            .map(([k, v]) => [k, String(v)]) as [string, string][]
        ).toString()
      : "";
    return request(`/api/booking-experts${query ? `?${query}` : ""}`, { token });
  },
  getById(id: string | number, token: string) {
    return request(`/api/booking-experts/${id}`, { token });
  },
  getSummary(token: string) {
    return request("/api/booking-experts/summary/types", { token });
  },
};

export const ConsultationPackageAPI = {
  getAll(params?: { type?: 'design' | 'vastu' }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString() : '';
    return request(`/api/consultation-packages${query ? `?${query}` : ''}`);
  },
  getById(id: string) {
    return request(`/api/consultation-packages/${id}`);
  },
};

export const DesignerAvailabilityAPI = {
  getAll(token: string, params?: { date?: string; dayOfWeek?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/designer/availability${query ? `?${query}` : ''}`, { token });
  },
  create(payload: {
    date?: string;
    dayOfWeek?: number;
    startTime: string;
    endTime: string;
    isRecurring?: boolean;
  }, token: string) {
    return request("/api/designer/availability", { method: "POST", body: payload, token });
  },
  update(id: string, payload: {
    date?: string | null;
    dayOfWeek?: number | null;
    startTime?: string;
    endTime?: string;
    isRecurring?: boolean;
    isActive?: boolean;
  }, token: string) {
    return request(`/api/designer/availability/${id}`, { method: "PUT", body: payload, token });
  },
  delete(id: string, token: string) {
    return request(`/api/designer/availability/${id}`, { method: "DELETE", token });
  },
};

export const DocumentAPI = {
  getAll(token: string, params?: { type?: string }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString() : '';
    return request(`/api/documents${query ? `?${query}` : ''}`, { token });
  },
  getById(id: string, token: string) {
    return request(`/api/documents/${id}`, { token });
  },
  upload(file: File, name: string, type: string, token: string) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("name", name);
    formData.append("type", type);
    return request("/api/documents", { 
      method: "POST", 
      body: formData, 
      token,
      isFormData: true 
    });
  },
  update(id: string, payload: { name?: string; type?: string }, token: string) {
    return request(`/api/documents/${id}`, { method: "PUT", body: payload, token });
  },
  delete(id: string, token: string) {
    return request(`/api/documents/${id}`, { method: "DELETE", token });
  },
};

export const TicketAPI = {
  getAll(token: string, params?: { status?: string; limit?: number; offset?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString() : '';
    return request(`/api/tickets${query ? `?${query}` : ''}`, { token });
  },
  getById(id: string, token: string) {
    return request(`/api/tickets/${id}`, { token });
  },
  create(payload: { title: string; description?: string; priority?: 'low' | 'medium' | 'high' }, token: string) {
    return request("/api/tickets", { method: "POST", body: payload, token });
  },
  update(id: string, payload: { status?: string; priority?: string; title?: string; description?: string }, token: string) {
    return request(`/api/tickets/${id}`, { method: "PUT", body: payload, token });
  },
};

export const LibraryAPI = {
  getAll(token: string, params?: { type?: 'render' | 'moodboard' | 'favorite'; limit?: number; offset?: number; albumId?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/library${query ? `?${query}` : ''}`, { token });
  },
  getById(id: string, token: string) {
    return request(`/api/library/${id}`, { token });
  },
  upload(file: File, title: string, type: 'render' | 'moodboard' | 'favorite', token: string, albumId?: number) {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("title", title);
    formData.append("type", type);
    if (albumId !== undefined) {
      formData.append("albumId", String(albumId));
    }
    return request("/api/library", { 
      method: "POST", 
      body: formData, 
      token,
      isFormData: true 
    });
  },
  update(id: string, payload: { title?: string; type?: 'render' | 'moodboard' | 'favorite' }, token: string) {
    return request(`/api/library/${id}`, { method: "PUT", body: payload, token });
  },
  delete(id: string, token: string) {
    return request(`/api/library/${id}`, { method: "DELETE", token });
  },
};

export const AlbumAPI = {
  getAll(token: string, params?: { type?: 'render' | 'moodboard' | 'favorite' }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString() : '';
    return request(`/api/albums${query ? `?${query}` : ''}`, { token });
  },
  getById(id: string, token: string) {
    return request(`/api/albums/${id}`, { token });
  },
  create(payload: { name: string; type: 'render' | 'moodboard' | 'favorite' }, token: string) {
    return request("/api/albums", { method: "POST", body: payload, token });
  },
  update(id: string, payload: { name?: string; type?: 'render' | 'moodboard' | 'favorite' }, token: string) {
    return request(`/api/albums/${id}`, { method: "PUT", body: payload, token });
  },
  delete(id: string, token: string) {
    return request(`/api/albums/${id}`, { method: "DELETE", token });
  },
  addItem(albumId: string, itemId: string, token: string) {
    return request(`/api/albums/${albumId}/items`, { method: "POST", body: { itemId: parseInt(itemId, 10) }, token });
  },
  removeItem(albumId: string, itemId: string, token: string) {
    return request(`/api/albums/${albumId}/items`, { method: "DELETE", body: { itemId: parseInt(itemId, 10) }, token });
  },
};

export const DPDataAPI = {
  getImages(params?: { limit?: number; offset?: number; albumId?: number | string }, token?: string) {
    const query = params ? new URLSearchParams(
      Object.entries(params)
        .filter(([_, v]) => v !== undefined)
        .map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/dp-data/images${query ? `?${query}` : ''}`, { token });
  },
};

export const FactoryAPI = {
  getStats(token: string) {
    return request("/api/factory/stats", { token });
  },
  getOrders(token: string) {
    return request("/api/factory/orders", { token });
  },
  getProjects(token: string) {
    return request("/api/factory/projects", { token });
  },
  getMachinery(token: string) {
    return request("/api/machinery", { token });
  },
  updateMachinery(machinery: Array<{ type: string; available: boolean; quantity?: number }>, token: string) {
    return request("/api/machinery", { 
      method: "PUT", 
      body: { machinery }, 
      token 
    });
  },
  getSiteCapabilities(token: string) {
    return request("/api/factory/site-capabilities", { token });
  },
  updateSiteCapabilities(capabilities: { hasSiteValidationTeam: boolean; hasInstallationTeam: boolean }, token: string) {
    return request("/api/factory/site-capabilities", { 
      method: "PUT", 
      body: capabilities, 
      token 
    });
  },
};

export const OrdersAPI = {
  getAll(token: string) {
    return request("/api/orders", { token });
  },
  getById(orderId: string, token: string) {
    return request(`/api/orders/${orderId}`, { token });
  },
  getInvoice(orderId: string, token: string) {
    return request(`/api/orders/${orderId}/invoice`, { token });
  },
};

// Backwards-compatible helpers for components that expect these names.
export function loginWithEmailPassword(payload: any) {
  return AuthAPI.login(payload);
}

export function signupWithEmailPassword(payload: any) {
  return AuthAPI.signup(payload);
}

export function getCurrentUser(token: string) {
  return AuthAPI.me(token);
}

export const Token = {
  save(t: string) {
    try {
      localStorage.setItem("ik_token", t);
    } catch { /* ignore */ }
  },
  get() {
    try {
      return localStorage.getItem("ik_token");
    } catch {
      return null;
    }
  },
  clear() {
    try {
      localStorage.removeItem("ik_token");
      localStorage.removeItem("ik_user");
    } catch { /* ignore */ }
  },
};


export const PaymentAPI = {
  createBookingPayment(bookingId: number, token: string) {
    return request("/api/payments/booking", {
      method: "POST",
      body: { bookingId },
      token,
    });
  },
  createCreditPayment(packageId: number, token: string) {
    return request("/api/payments/credits", {
      method: "POST",
      body: { packageId },
      token,
    });
  },
  createInvoicePayment(milestoneId: number, token: string) {
    return request("/api/payments/invoice", {
      method: "POST",
      body: { milestoneId },
      token,
    });
  },
  verifyPayment(payload: {
    orderId: string;
    paymentId: string;
    signature: string;
  }, token: string) {
    return request("/api/payments/verify", {
      method: "POST",
      body: payload,
      token,
    });
  },
  getPaymentStatus(paymentId: string, token: string) {
    return request(`/api/payments/${paymentId}`, { token });
  },
  getPaymentHistory(token: string, params?: { limit?: number; offset?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/payments/history${query ? `?${query}` : ''}`, { token });
  },
};

export const CreditAPI = {
  getPackages() {
    return request("/api/credits/packages");
  },
  getUserCredits(token: string) {
    return request("/api/credits/credits", { token });
  },
  deductCredits(payload: { credits: number; description?: string }, token: string) {
    return request("/api/credits/deduct", {
      method: "POST",
      body: payload,
      token,
    });
  },
  getCreditHistory(token: string, params?: { limit?: number; offset?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/credits/history${query ? `?${query}` : ''}`, { token });
  },
};
export const FloorPlanAPI = {
  analyze(file: File) {
    const formData = new FormData();
    formData.append("file", file);
    return request("/api/floor-plan/analyze", {
      method: "POST",
      body: formData,
      isFormData: true,
    });
  },
};
export const VastuAPI = {
  detectRooms(payload: {
    imageBase64: string;
    canvasWidth: number;
    canvasHeight: number;
    imageBounds: {
      left: number;
      top: number;
      width: number;
      height: number;
      scale?: number;
    };
  }, token: string) {
    return request("/api/vastu/detect-rooms", {
      method: "POST",
      body: payload,
      token,
    });
  },
  analyze(payload: {
    rooms: Array<{
      roomId?: string;
      roomType: string;
      detectedDirection?: string;
      zone?: string;
      points?: Array<{ x: number; y: number }>;
    }>;
    centerStatus?: string;
  }, token: string) {
    return request("/api/vastu/analyze", {
      method: "POST",
      body: payload,
      token,
    });
  },
};

export const AIRenderAPI = {
  generatePrompt(payload: {
    roomType: string;
    designStyle: string;
    dimensions: {
      width: number;
      length: number;
      ceilingHeight: number;
    };
    units?: string[];
  }, token: string) {
    return request("/api/ai-renders/generate-prompt", {
      method: "POST",
      body: payload,
      token,
    });
  },
  generate(payload: {
    roomType: string;
    designStyle: string;
    dimensions: {
      width: number;
      length: number;
      ceilingHeight: number;
    };
    units?: string[];
    prompt: string;
  }, token: string) {
    return request("/api/ai-renders/generate", {
      method: "POST",
      body: payload,
      token,
    });
  },
  list(token: string, params?: { limit?: number; offset?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/ai-renders${query ? `?${query}` : ''}`, { token });
  },
  getById(renderId: string, token: string) {
    return request(`/api/ai-renders/${renderId}`, { token });
  },
  delete(renderId: string, token: string) {
    return request(`/api/ai-renders/${renderId}`, {
      method: "DELETE",
      token,
    });
  },
};

// Super Admin APIs
export const SuperAdminCompanyAPI = {
  listCompanies(token: string, params?: { page?: number; per_page?: number; search?: string }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/superadmin/companies${query ? `?${query}` : ''}`, { token });
  },
  getCompanyDetails(id: number, token: string) {
    return request(`/api/superadmin/companies/${id}`, { token });
  },
  createCompany(payload: { name: string; saas_tier: string }, token: string) {
    return request('/api/superadmin/companies', {
      method: 'POST',
      body: payload,
      token,
    });
  },
  updateCompany(id: number, payload: { name?: string; contact_email?: string }, token: string) {
    return request(`/api/superadmin/companies/${id}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },
  deactivateCompany(id: number, token: string) {
    return request(`/api/superadmin/companies/${id}/deactivate`, {
      method: 'POST',
      token,
    });
  },
  activateCompany(id: number, token: string) {
    return request(`/api/superadmin/companies/${id}/activate`, {
      method: 'POST',
      token,
    });
  },
  deleteCompany(id: number, token: string) {
    return request(`/api/superadmin/companies/${id}?confirm=true`, {
      method: 'DELETE',
      token,
    });
  },
};

export const SuperAdminUserAPI = {
  listUsers(token: string, params?: { page?: number; per_page?: number; search?: string; role?: string }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/superadmin/users${query ? `?${query}` : ''}`, { token });
  },
  getUserDetails(auth0_id: string, token: string) {
    return request(`/api/superadmin/users/${auth0_id}`, { token });
  },
  updateUser(auth0_id: string, payload: { role?: string; active_company_id?: number; account_branch?: string }, token: string) {
    return request(`/api/superadmin/users/${auth0_id}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },
  deactivateUser(auth0_id: string, token: string) {
    return request(`/api/superadmin/users/${auth0_id}/deactivate`, {
      method: 'POST',
      token,
    });
  },
  reactivateUser(auth0_id: string, token: string) {
    return request(`/api/superadmin/users/${auth0_id}/reactivate`, {
      method: 'POST',
      token,
    });
  },
  deleteUser(auth0_id: string, token: string) {
    return request(`/api/superadmin/users/${auth0_id}?confirm=true`, {
      method: 'DELETE',
      token,
    });
  },
};

export const SuperAdminInvitationAPI = {
  sendInvite(company_id: number, payload: { email: string; role: string }, token: string) {
    return request(`/api/superadmin/companies/${company_id}/invite`, {
      method: 'POST',
      body: payload,
      token,
    });
  },
  listInvites(token: string) {
    return request('/api/superadmin/invites', { token });
  },
  resendInvite(token_id: string, token: string) {
    return request(`/api/superadmin/invites/${token_id}/resend`, {
      method: 'POST',
      token,
    });
  },
  revokeInvite(token_id: string, token: string) {
    return request(`/api/superadmin/invites/${token_id}/revoke`, {
      method: 'POST',
      token,
    });
  },
  validateInviteToken(token_id: string) {
    return request(`/api/invite/${token_id}`);
  },
  acceptInvite(token_id: string, payload: { password: string; first_name: string; last_name: string }) {
    return request(`/api/invite/${token_id}/accept`, {
      method: 'POST',
      body: payload,
    });
  },
};

export const SuperAdminAnalyticsAPI = {
  getOverviewStats(token: string) {
    return request('/api/superadmin/analytics/overview', { token });
  },
  getUsersByRole(token: string) {
    return request('/api/superadmin/analytics/users-by-role', { token });
  },
  getCompaniesByTier(token: string) {
    return request('/api/superadmin/analytics/companies-by-tier', { token });
  },
  getRecentSignups(token: string, params?: { days?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/superadmin/analytics/recent-signups${query ? `?${query}` : ''}`, { token });
  },
};

export const AnnouncementsAPI = {
  createAnnouncement(payload: { title: string; body: string; target_role: string; is_active: boolean; expires_at?: string }, token: string) {
    return request('/api/announcements/admin', {
      method: 'POST',
      body: payload,
      token,
    });
  },
  listAnnouncements(token: string, params?: { page?: number; per_page?: number }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/announcements/admin${query ? `?${query}` : ''}`, { token });
  },
  updateAnnouncement(id: number, payload: { title?: string; is_active?: boolean }, token: string) {
    return request(`/api/announcements/admin/${id}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },
  deleteAnnouncement(id: number, token: string) {
    return request(`/api/announcements/admin/${id}`, {
      method: 'DELETE',
      token,
    });
  },
  getActiveAnnouncements(token: string) {
    return request('/api/announcements/active', { token });
  },
};

export const SuperAdminTicketAPI = {
  createTicket(payload: { title: string; description: string; category: string }, token: string) {
    return request('/api/tickets', {
      method: 'POST',
      body: payload,
      token,
    });
  },
  listMyTickets(token: string) {
    return request('/api/tickets', { token });
  },
  getTicketDetail(ticket_code: string, token: string) {
    return request(`/api/tickets/${ticket_code}`, { token });
  },
  replyToTicket(ticket_code: string, payload: { content: string }, token: string) {
    return request(`/api/tickets/${ticket_code}/comments`, {
      method: 'POST',
      body: payload,
      token,
    });
  },
  listPlatformTickets(token: string, params?: { page?: number; per_page?: number; status?: string }) {
    const query = params ? new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined).map(([k, v]) => [k, String(v)]) as [string, string][]
    ).toString() : '';
    return request(`/api/tickets/admin/list${query ? `?${query}` : ''}`, { token });
  },
  getAdminTicketDetail(ticket_code: string, token: string) {
    return request(`/api/tickets/admin/${ticket_code}`, { token });
  },
  staffReplyToTicket(ticket_code: string, payload: { content: string }, token: string) {
    return request(`/api/tickets/admin/${ticket_code}/comments`, {
      method: 'POST',
      body: payload,
      token,
    });
  },
  updateTicketAttributes(ticket_code: string, payload: { status?: string; assigned_to_user_id?: string }, token: string) {
    return request(`/api/tickets/admin/${ticket_code}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },
  deleteTicket(ticket_code: string, token: string) {
    return request(`/api/tickets/admin/${ticket_code}`, {
      method: 'DELETE',
      token,
    });
  },
};
