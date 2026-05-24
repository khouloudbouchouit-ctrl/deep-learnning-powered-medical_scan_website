import { getAuthHeader } from "./auth";

const API_BASE_URL = "http://localhost:8000";

// User profile APIs
export const fetchMyProfile = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/my_profile/`, {
      method: "GET",
      headers: {
        ...getAuthHeader(),
      },
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const changeProfilePicture = async (picture: File) => {
  try {
    const formData = new FormData();
    formData.append("picture", picture);

    const response = await fetch(
      `${API_BASE_URL}/api/change_profile_picture/`,
      {
        method: "POST",
        headers: {
          ...getAuthHeader(),
        },
        body: formData,
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const fetchOtherProfile = async (userId: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/others_profile/${userId}/`,
      {
        method: "GET",
        headers: {
          ...getAuthHeader(),
        },
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const getProfilePictureUrl = (userId: string) => {
  return `${API_BASE_URL}/api/profile_picture/${userId}/`;
};

// Notifications APIs
export const fetchNotifications = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/notifications/`, {
      method: "GET",
      headers: {
        ...getAuthHeader(),
      },
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteNotification = async (notificationId: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/notifications/`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify({ id: notificationId }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

// Authentication APIs
export const loginUser = async (email: string, password: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/login/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const signupUser = async (userData: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/signup/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const verifySignup = async (email: string, code: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/verify_signup/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, code }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const resendVerificationCode = async (email: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/resend_code/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

// Support APIs
export const askSupportQuestion = async (questionData: {
  title: string;
  content: string;
  is_private: boolean;
  email: string;
}) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ask_support/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify(questionData),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteQuestion = async (id: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ask_support/`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify({ id }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const getSupportMessages = async (includePrivate = false) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/get_support_messages/`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const answerSupportMessage = async (messageData: {
  message: string;
  content: string;
}) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/answer_support_messages/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify(messageData),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteAnswer = async (id: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/answer_support_messages/`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify({ id }),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAnswersForMessage = async (messageId: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/get_answer_support_messages/${messageId}/`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

// Appointment APIs
export interface Appointment {
  id: string;
  type: string;
  state: string;
  creation_date: string;
  attendance_date: string | null;
  appointment_date: string;
  is_walk_in: boolean;
  email: string;
  user: {
    id: string;
    name: string;
  };
  message?: string;
}

export interface AvailableTimeSlot {
  state: string;
  creation_date: string;
  appointment_date: string;
}

// Patient appointment APIs
export const createAppointment = async (appointmentData: {
  type: string;
  appointment_date: string;
}) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/patients_appointments/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify(appointmentData),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const deleteAppointment = async (id: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/patients_appointments/`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify({ id }),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const getPatientAppointments = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/patients_appointments/`,
      {
        method: "GET",
        headers: {
          ...getAuthHeader(),
        },
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data as Appointment[];
  } catch (error) {
    throw error;
  }
};

export const cancelAppointment = async (id: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/cancel_appointments/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify({ id }),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAvailableTimeSlots = async (params: {
  start_date: string;
  end_date: string;
  type: string;
}) => {
  try {
    const queryParams = new URLSearchParams({
      start_date: params.start_date,
      end_date: params.end_date,
      type: params.type,
    });

    const response = await fetch(
      `${API_BASE_URL}/api/filterd_appointments/?${queryParams}`,
      {
        method: "GET",
        headers: {
          ...getAuthHeader(),
        },
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data as AvailableTimeSlot[];
  } catch (error) {
    throw error;
  }
};

// Admin appointment APIs
export const createWalkInAppointment = async (appointmentData: {
  type: string;
  appointment_date: string;
  email: string;
}) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/walkin_appointments/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify(appointmentData),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const acceptAppointment = async (id: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/manage_appointment_demands/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify({ id }),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const rejectAppointment = async (id: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/manage_appointment_demands/`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify({ id }),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const getAdminAppointments = async (params: {
  start_date: string;
  end_date: string;
  type?: string;
}) => {
  try {
    const queryParams = new URLSearchParams({
      start_date: params.start_date,
      end_date: params.end_date,
    });

    if (params.type) {
      queryParams.append("type", params.type);
    }

    const response = await fetch(
      `${API_BASE_URL}/api/manage_appointment_demands/?${queryParams}`,
      {
        method: "GET",
        headers: {
          ...getAuthHeader(),
        },
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data as Appointment[];
  } catch (error) {
    throw error;
  }
};

export const finishAppointment = async (id: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/finish_appointment/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify({ id }),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

export const markAppointmentAsMissed = async (id: string) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/miss_appointments/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeader(),
        },
        body: JSON.stringify({ id }),
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};

// Medical Folder APIs
export interface MedicalRecord {
  id: string;
  type: string;
  image: string;
  date: string; // Added the 'date' property
  description: string;
  creation_date: string;
  appointment: string;
  message?: string;
  results?: string; // Add the 'results' property
  ai_analysis?: string[]; ///////added this column
}

export interface AIScan {
  id: string;
  model: string;
  result: boolean;
  description: string;
  creation_date: string;
  medical_record: string;
  message?: string;
  predicted_class: string;      // ✅ NEW
  confidence_score: number;  //new
  suggestion?: {
    id: number;
    name: string;
    specialty: string;
    phone: string;
    address: string;
    email: string;
  };
}

// Admin can upload a medical record to a finished appointment
export const createMedicalRecord = async (recordData: {
  type: string;
  image: File;
  appointment: string;
  description: string;
}) => {
  try {
    const formData = new FormData();
    formData.append("type", recordData.type);
    formData.append("image", recordData.image);
    formData.append("appointment", recordData.appointment);
    formData.append("description", recordData.description);

    const response = await fetch(
      `${API_BASE_URL}/api/create_record/`,
      {
        method: "POST",
        headers: {
          ...getAuthHeader(),
        },
        body: formData,
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data as MedicalRecord;
  } catch (error) {
    throw error;
  }
};

// Get medical record image URL
export const getMedicalRecordImageUrl = (recordId: string) => {
  return `${API_BASE_URL}/api/get_record_image/${recordId}/`;
};

// Patient can list all their medical records
export const getMedicalRecords = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/get_records/`,
      {
        method: "GET",
        headers: {
          ...getAuthHeader(),
        },
      }
    );

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data as MedicalRecord[];
  } catch (error) {
    throw error;
  }
};

// Admin can perform AI scan on medical records
// export const performAIScan = async (scanData: {
//   model: string;
//   medical_record: string;
// }) => {
//   try {
//     const response = await fetch(`${API_BASE_URL}/api/ai_scan/`, {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         ...getAuthHeader(),
//       },
//       body: JSON.stringify(scanData),
//     });

//     const data = await response.json();
//     if (data.error) {
//       throw new Error(data.error);
//     }
//     return data as AIScan;
//   } catch (error) {
//     throw error;
//   }
// };


export const performAIScan = async (scanData: { medical_record: string }) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ai_scan/`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify(scanData),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data as AIScan;
  } catch (error) {
    throw error;
  }
};

// Admin can get all AI scans
export const getAIScans = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ai_scan/`, {
      method: "GET",
      headers: {
        ...getAuthHeader(),
      },
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data as AIScan[];
  } catch (error) {
    throw error;
  }
};

// Admin can delete an AI scan
export const deleteAIScan = async (id: string) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/ai_scan/`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        ...getAuthHeader(),
      },
      body: JSON.stringify({ id }),
    });

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error);
    }
    return data;
  } catch (error) {
    throw error;
  }
};
