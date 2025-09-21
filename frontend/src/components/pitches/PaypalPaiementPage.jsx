import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { MapPin, Calendar, DollarSign, CheckCircle, Clock } from "lucide-react";
import pitchApi from "../../services/pitches/pitchApi";
import { useAuth } from "../../context/AuthContext"; // Import useAuth

const PayPalCheckout = () => {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const bookingData = state?.bookingData || null;

  const [orderStatus, setOrderStatus] = useState("");
  const [orderDetails, setOrderDetails] = useState(null);
  const [sdkReady, setSdkReady] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Log raw state for debugging
  useEffect(() => {
    console.log("Raw state from useLocation:", state);
    console.log("Booking data:", bookingData);
  }, [state, bookingData]);

  // Enhanced PayPal options
  const initialOptions = {
    "client-id":
      "ASuU1b826-9swXZCcx5NtQVSbhtSwx5Nn30EeeogQK8goL1tLY1mendRCJSjRsSQrXbPpb3hk8F0FAlW",
    currency: "USD",
    intent: "capture",
    "disable-funding": "credit,card",
    "data-csp-nonce": undefined,
    "data-page-type": "checkout-page",
  };

  // Reset SDK state on component mount
  useEffect(() => {
    setSdkReady(false);
    const timer = setTimeout(() => {
      setSdkReady(true);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Parse time slot (e.g., "9:00 AM - 10:00 AM") to extract start time
  // Fixed parseTimeSlot function for PayPalCheckout.js
  const parseTimeSlot = (timeSlot, fieldName) => {
    try {
      if (!timeSlot || timeSlot === "Invalid Date") {
        throw new Error(`Invalid ${fieldName}: ${timeSlot}`);
      }

      // Handle different time formats
      let startTime;

      if (timeSlot.includes(" - ")) {
        // Format: "9:00 AM - 10:00 AM" or "09:00 - 10:00"
        const [start] = timeSlot.split(" - ").map((t) => t.trim());
        startTime = start;
      } else {
        // Direct time format
        startTime = timeSlot.trim();
      }

      // Convert 12-hour format to 24-hour format if needed
      if (startTime.includes("AM") || startTime.includes("PM")) {
        const [time, period] = startTime.split(" ");
        let [hours, minutes] = time.split(":").map(Number);

        if (period === "PM" && hours !== 12) {
          hours += 12;
        } else if (period === "AM" && hours === 12) {
          hours = 0;
        }

        return `${hours.toString().padStart(2, "0")}:${minutes
          .toString()
          .padStart(2, "0")}`;
      }

      // Already in 24-hour format, just ensure proper formatting
      const [hours, minutes] = startTime.split(":").map(Number);
      return `${hours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}`;
    } catch (error) {
      console.error(`Error parsing ${fieldName}:`, timeSlot, error);
      throw new Error(`Failed to parse ${fieldName}: ${timeSlot}`);
    }
  };

  // Calculate end time based on start time and duration
  const calculateEndTime = (startTime, duration) => {
    try {
      const durationNum = parseInt(duration, 10);
      if (isNaN(durationNum) || durationNum <= 0) {
        throw new Error(`Invalid duration: ${duration}`);
      }
      const [hours, minutes] = startTime.split(":").map(Number);
      const endHours = hours + durationNum;
      return `${endHours.toString().padStart(2, "0")}:${minutes
        .toString()
        .padStart(2, "0")}`;
    } catch (error) {
      console.error("Error calculating end time:", startTime, duration, error);
      throw error;
    }
  };

  const createOrder = async (data, actions) => {
    try {
      if (!bookingData || !user) {
        console.error("No booking data or user available");
        return null;
      }

      const totalAmount = Number(bookingData.totalAmount) || 0;

      if (totalAmount <= 0) {
        console.error("Invalid amount:", totalAmount);
        return null;
      }

      console.log("Creating order with amount:", totalAmount);

      const order = await actions.order.create({
        purchase_units: [
          {
            amount: {
              value: totalAmount.toFixed(2),
              currency_code: "USD",
            },
            description: `Pitch Reservation: ${
              bookingData.pitchName
            } - ${bookingData.selectedDate.toLocaleDateString("en-CA")}`,
            custom_id: `PITCH_${bookingData.pitchId}_${Date.now()}`,
            soft_descriptor: "PITCH BOOKING",
          },
        ],
        application_context: {
          shipping_preference: "NO_SHIPPING",
          user_action: "PAY_NOW",
        },
      });

      console.log("Order created successfully:", order);
      return order;
    } catch (error) {
      console.error("Error creating order:", error);
      setOrderStatus("error");
      setErrorMessage("Failed to create PayPal order. Please try again.");
      return null;
    }
  };

  const onApprove = async (data, actions) => {
    try {
      console.log("Approving payment for order:", data.orderID);

      const details = await actions.order.capture();
      console.log("Payment captured successfully:", details);

      // Validate bookingData
      if (
        !bookingData.selectedTimeSlot ||
        bookingData.selectedTimeSlot === "Invalid Date"
      ) {
        throw new Error("Invalid start time. Please select a valid time slot.");
      }
      if (!bookingData.duration || isNaN(parseInt(bookingData.duration, 10))) {
        throw new Error("Invalid duration. Please select a valid duration.");
      }

      // Parse selectedTimeSlot to get start time
      const normalizedStartTime = parseTimeSlot(
        bookingData.selectedTimeSlot,
        "start time"
      );
      const calculatedEndTime = calculateEndTime(
        normalizedStartTime,
        bookingData.duration
      );

      // Validate endTime is after startTime
      const startDate = new Date(`1970-01-01T${normalizedStartTime}:00`);
      const endDate = new Date(`1970-01-01T${calculatedEndTime}:00`);
      if (endDate <= startDate) {
        throw new Error("End time must be after start time.");
      }

      // Prepare booking data
      const enhancedBookingData = {
        ...bookingData,
        userId: user.id,
        selectedTimeSlot: normalizedStartTime,
        endTime: calculatedEndTime,
      };

      console.log("Enhanced booking data:", enhancedBookingData);

      // Save the reservation to the backend
      await pitchApi.bookPitch(enhancedBookingData, details);

      setOrderStatus("success");
      setOrderDetails(details);
    } catch (error) {
      console.error(
        "Payment capture or booking error:",
        error.response?.data || error
      );
      setErrorMessage(
        error.response?.data?.errors
          ? JSON.stringify(error.response.data.errors)
          : error.message || "An error occurred during booking."
      );
      setOrderStatus("error");
    }
  };

  const onError = (err) => {
    console.error("PayPal error:", err);
    console.error("Error message:", err.message);
    console.error("Error details:", err.details);
    setErrorMessage("PayPal payment failed. Please try again.");
    setOrderStatus("error");
  };

  const onCancel = (data) => {
    console.log("Payment cancelled:", data);
    setOrderStatus("cancelled");
  };

  const resetOrder = () => {
    setOrderStatus("");
    setOrderDetails(null);
    setSdkReady(false);
    setErrorMessage(null);
    setTimeout(() => setSdkReady(true), 100);
    navigate(`/pitches/${bookingData?.pitchId || 1}`);
  };

  if (!bookingData || !user) {
    return (
      <div className="max-w-lg mx-auto bg-white shadow-xl rounded-xl p-8 mt-8 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          {bookingData ? "User Not Authenticated" : "No Booking Data"}
        </h2>
        <p className="text-gray-600 mb-6">
          {bookingData
            ? "Please log in to proceed with payment."
            : "Please select a pitch and booking details to proceed with payment."}
        </p>
        <button
          onClick={() => navigate(bookingData ? "/login" : "/pitches/1")}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors"
        >
          {bookingData ? "Log In" : "Select a Pitch"}
        </button>
      </div>
    );
  }

  const pricePerHour = Number(bookingData.pricePerHour) || 0;
  const totalAmount = Number(bookingData.totalAmount) || 0;

  if (orderStatus === "success") {
    return (
      <div className="max-w-lg mx-auto bg-white shadow-xl rounded-xl p-8 mt-8">
        <div className="text-center">
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-gray-800 mb-3">
            Booking Confirmed!
          </h2>
          <p className="text-gray-600 mb-6">
            Your pitch reservation has been successfully booked.
          </p>

          <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6 text-left">
            <h3 className="font-bold text-lg text-green-800 mb-4">
              Reservation Details
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="font-medium">Pitch:</span>
                <span>{bookingData.pitchName}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Location:</span>
                <span>{bookingData.location}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Date:</span>
                <span>
                  {new Date(bookingData.selectedDate).toLocaleDateString(
                    "en-US",
                    {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    }
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Time:</span>
                <span>
                  {bookingData.selectedTimeSlot} ({bookingData.duration}{" "}
                  {bookingData.duration === "1" ? "hour" : "hours"})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Total Paid:</span>
                <span className="font-bold text-green-600">
                  ${totalAmount.toFixed(2)} USD
                </span>
              </div>
            </div>
          </div>

          {orderDetails && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
              <h3 className="font-semibold mb-3 text-gray-700">
                Payment Details:
              </h3>
              <div className="space-y-1 text-sm text-gray-600">
                <p>
                  <strong>Transaction ID:</strong> {orderDetails.id}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  <span className="text-green-600 font-medium">
                    {orderDetails.status}
                  </span>
                </p>
                <p>
                  <strong>Payment Method:</strong> PayPal
                </p>
              </div>
            </div>
          )}

          <button
            onClick={resetOrder}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors w-full"
          >
            Book Another Pitch
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto bg-white shadow-xl rounded-xl p-8 mt-8">
      <div className="text-center mb-8">
        <div className="bg-blue-100 rounded-full p-3 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
          <DollarSign className="h-8 w-8 text-blue-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-2">
          Complete Your Booking
        </h1>
        <p className="text-gray-600">Secure your pitch reservation</p>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 mb-8 border border-blue-100">
        <h2 className="text-xl font-bold text-gray-800 mb-6 text-center">
          Reservation Summary
        </h2>

        <div className="space-y-4">
          <div className="flex items-start space-x-4">
            <MapPin className="h-5 w-5 text-blue-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">
                {bookingData.pitchName}
              </h3>
              <p className="text-gray-600 text-sm">{bookingData.location}</p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <Calendar className="h-5 w-5 text-green-600 mt-1 flex-shrink-0" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800">
                {new Date(bookingData.selectedDate).toLocaleDateString(
                  "en-US",
                  {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  }
                )}
              </h3>
              <p className="text-gray-600 text-sm flex items-center">
                <Clock className="h-4 w-4 mr-1" />
                {bookingData.selectedTimeSlot} ({bookingData.duration}{" "}
                {bookingData.duration === "1" ? "hour" : "hours"})
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Rate per hour:</span>
                <span>${pricePerHour.toFixed(2)} USD</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Duration:</span>
                <span>
                  {bookingData.duration}{" "}
                  {bookingData.duration === "1" ? "hour" : "hours"}
                </span>
              </div>
              <hr className="my-2" />
              <div className="flex justify-between font-bold text-lg">
                <span>Total Amount:</span>
                <span className="text-blue-600">
                  ${totalAmount.toFixed(2)} USD
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {orderStatus === "error" && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <p className="text-red-800 text-sm font-medium">
            ⚠️ Payment failed: {errorMessage || "Please try again."}
          </p>
          <button
            onClick={() => navigate(`/pitches/${bookingData?.pitchId || 1}`)}
            className="mt-2 text-red-600 underline text-sm"
          >
            Go Back to Pitch Selection
          </button>
        </div>
      )}

      {orderStatus === "cancelled" && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <p className="text-yellow-800 text-sm font-medium">
            Payment was cancelled. Complete your payment to secure your booking.
          </p>
        </div>
      )}

      <div className="bg-gray-50 rounded-lg p-6">
        <h3 className="font-semibold text-gray-800 mb-4 text-center">
          Pay Securely with PayPal
        </h3>

        {sdkReady ? (
          <PayPalScriptProvider options={initialOptions} deferLoading={false}>
            <PayPalButtons
              style={{
                layout: "vertical",
                color: "blue",
                shape: "rect",
                label: "pay",
                height: 50,
              }}
              createOrder={createOrder}
              onApprove={onApprove}
              onError={onError}
              onCancel={onCancel}
              forceReRender={[totalAmount, bookingData?.pitchId]}
            />
          </PayPalScriptProvider>
        ) : (
          <div className="flex justify-center items-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading PayPal...</span>
          </div>
        )}

        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500 mb-2">
            🔒 Your payment information is secure and encrypted
          </p>
          <div className="flex items-center justify-center space-x-2 text-xs text-gray-400">
            <span>Powered by</span>
            <span className="font-semibold text-blue-600">PayPal</span>
          </div>
        </div>
      </div>

      <div className="mt-6 text-xs text-gray-400 text-center bg-yellow-50 border border-yellow-200 rounded-lg p-3">
        <p>⚠️ Sandbox Mode - Use PayPal test accounts</p>
        <p>Test with USD currency for better compatibility</p>
      </div>
    </div>
  );
};

export default PayPalCheckout;
