import { axiosClient } from "../../api/axiosClient";

const pitchApi = {
  getAllPitches: async () => {
    return await axiosClient.get("/pitches");
  },
  getPitch: async (id, date) => {
    const url = date ? `/pitch/${id}?date=${date}` : `/pitch/${id}`;
    return await axiosClient.get(url);
  },
  bookPitch: async (bookingData, paymentDetails) => {
    try {
      // Generate a random 8-digit match code
      const generateMatchCode = () =>
        Math.floor(10000000 + Math.random() * 90000000);

      let matchCode = generateMatchCode();
      let attempts = 0;
      const maxAttempts = 3;

      // Validate inputs
      if (
        !bookingData.selectedTimeSlot ||
        bookingData.selectedTimeSlot === "Invalid Date"
      ) {
        throw new Error("Invalid start time. Please select a valid time slot.");
      }
      if (!bookingData.endTime) {
        throw new Error(
          "Invalid end time. Please ensure a valid time slot and duration."
        );
      }
      const durationNum = parseInt(bookingData.duration, 10);
      if (isNaN(durationNum) || durationNum <= 0) {
        throw new Error("Invalid duration. Please select a valid duration.");
      }

      // Normalize time to HH:mm format
      const normalizeTime = (time, fieldName) => {
        try {
          if (!time || time === "Invalid Date") {
            throw new Error(`Invalid ${fieldName}: ${time}`);
          }
          const date = new Date(`1970-01-01T${time}`);
          const formatted = date.toLocaleTimeString("en-US", {
            hour12: false,
            hour: "2-digit",
            minute: "2-digit",
          });
          if (!/^\d{2}:\d{2}$/.test(formatted)) {
            throw new Error(`Invalid ${fieldName} format: ${formatted}`);
          }
          return formatted;
        } catch (error) {
          console.error(`Error normalizing ${fieldName}:`, time, error);
          throw error;
        }
      };

      // Normalize times
      console.log("Raw booking data:", bookingData);
      const startTime = normalizeTime(
        bookingData.selectedTimeSlot,
        "start_time"
      );
      const endTime = normalizeTime(bookingData.endTime, "end_time");

      // Validate end_time is after start_time
      const startDate = new Date(`1970-01-01T${startTime}:00`);
      const endDate = new Date(`1970-01-01T${endTime}:00`);
      if (endDate <= startDate) {
        throw new Error("End time must be after start time.");
      }

      // Validate against pitch availability
      const date = new Date(bookingData.selectedDate)
        .toISOString()
        .split("T")[0];
      const dayOfWeek = new Date(bookingData.selectedDate)
        .toLocaleString("en-US", { weekday: "long" })
        .toLowerCase();

      // Retry generating match_code if uniqueness fails
      while (attempts < maxAttempts) {
        try {
          // Format the booking data for the backend
          const payload = {
            pitch_id: bookingData.pitchId,
            host_id: bookingData.userId,
            match_date: date,
            start_time: startTime,
            end_time: endTime,
            duration_hours: durationNum,
            total_price: parseFloat(bookingData.totalAmount),
            payment_status: "paid",
            match_status: "scheduled",
            match_code: matchCode,
            payment: {
              payment_id: paymentDetails.id,
              amount: parseFloat(bookingData.totalAmount),
              payment_method: "paypal",
              status: paymentDetails.status.toLowerCase(),
              transaction_id: paymentDetails.id,
              payment_details: JSON.stringify(paymentDetails),
              paid_at: new Date().toISOString(),
            },
          };

          console.log("Booking payload:", payload);

          const response = await axiosClient.post("/matches/book", payload);
          return response;
        } catch (error) {
          if (
            error.response?.data?.errors?.match_code?.includes(
              "The match code has already been taken"
            ) &&
            attempts < maxAttempts - 1
          ) {
            matchCode = generateMatchCode();
            attempts++;
            continue;
          }
          console.error("Error booking pitch:", error.response?.data || error);
          throw error;
        }
      }

      throw new Error(
        "Failed to generate a unique match code after multiple attempts"
      );
    } catch (error) {
      console.error("Error booking pitch:", error);
      throw error;
    }
  },
  verifyPayment: async (data) => {
    return await axiosClient.post("/payments/verify", data);
  },
};

const calculateEndTime = (startTime, duration) => {
  const [hours, minutes] = startTime.split(":").map(Number);
  const endHours = hours + parseInt(duration, 10);
  return `${endHours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}`;
};

export default pitchApi;
